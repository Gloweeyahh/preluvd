import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { getAuthenticatedContext } from "@/lib/authz";
import { NextResponse } from "next/server";
import { z } from "zod";

const schema = z.object({ reference: z.string().trim().min(10).max(100) });

export async function POST(request: Request) {
  const { user } = await getAuthenticatedContext();
  if (!user) return NextResponse.json({ error: "Please sign in to verify this payment." }, { status: 401 });
  let body: unknown;
  try { body = await request.json(); } catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }
  const parsed = schema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid payment reference." }, { status: 400 });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });

  const admin = createAdminSupabaseClient();
  const { data: intent, error: intentError } = await admin.from("payment_intents")
    .select("buyer_id,listing_id,amount_kobo,currency,status,expires_at")
    .eq("paystack_ref", parsed.data.reference).maybeSingle();
  if (intentError) return NextResponse.json({ error: "Unable to check payment." }, { status: 500 });
  if (!intent || intent.buyer_id !== user.id) return NextResponse.json({ error: "Payment reference not found." }, { status: 404 });

  if (intent.status === "paid") {
    const { data: order } = await admin.from("orders").select("id").eq("paystack_ref", parsed.data.reference).maybeSingle();
    return NextResponse.json({ ok: true, alreadyPaid: true, orderId: order?.id ?? null });
  }
  if (intent.status !== "pending") return NextResponse.json({ error: "This payment cannot be verified again. Contact support if you were charged." }, { status: 409 });

  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://api.paystack.co/transaction/verify/" + encodeURIComponent(parsed.data.reference), {
      headers: { Authorization: "Bearer " + secret }, signal: AbortSignal.timeout(15000), cache: "no-store",
    });
  } catch { return NextResponse.json({ error: "Unable to reach Paystack. Please retry verification." }, { status: 502 }); }

  const payload = await providerResponse.json().catch(() => null);
  const payment = payload?.data;
  if (!providerResponse.ok || payload?.status !== true || payment?.status !== "success") {
    return NextResponse.json({ error: "Paystack has not confirmed a successful payment." }, { status: 402 });
  }
  if (payment.reference !== parsed.data.reference || Number(payment.amount) !== Number(intent.amount_kobo) ||
      payment.currency !== intent.currency || payment.metadata?.buyer_id !== user.id ||
      payment.metadata?.listing_id !== intent.listing_id || payment.metadata?.payment_reference !== parsed.data.reference) {
    return NextResponse.json({ error: "Payment details did not match this checkout. Contact support before retrying." }, { status: 409 });
  }

  const { data: result, error: finalizeError } = await admin.rpc("finalize_preluvd_payment", {
    p_reference: parsed.data.reference,
    p_transaction_id: String(payment.id),
    p_provider_response: { status: payment.status, reference: payment.reference, amount: payment.amount, currency: payment.currency, transaction_id: payment.id },
  });
  if (finalizeError) return NextResponse.json({ error: "Payment was verified but order finalisation needs support. Keep your payment reference." }, { status: 500 });

  const row = Array.isArray(result) ? result[0] : result;
  if (row?.outcome === "refund_required") return NextResponse.json({
    error: "Payment received, but the item is no longer available. Your payment has been flagged for refund processing.",
    refundRequired: true, reference: parsed.data.reference,
  }, { status: 409 });
  return NextResponse.json({ ok: true, orderId: row?.created_order_id ?? null, alreadyPaid: row?.outcome === "already_paid" });
}
