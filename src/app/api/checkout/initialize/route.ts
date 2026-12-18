import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { getAuthenticatedContext } from "@/lib/authz";
import { calcPriceSplit } from "@/lib/pricing";
import { NextResponse } from "next/server";
import { z } from "zod";
import { randomUUID } from "node:crypto";

const checkoutSchema = z.object({
  listingId: z.string().uuid(),
  deliveryAddress: z.string().trim().min(10).max(500),
});

export async function POST(request: Request) {
  const { user } = await getAuthenticatedContext();
  if (!user) return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid request body." }, { status: 400 }); }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "A valid listing and delivery address are required." }, { status: 400 });

  const secret = process.env.PAYSTACK_SECRET_KEY;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!secret || !siteUrl) {
    return NextResponse.json({ error: "Payments are not configured yet." }, { status: 503 });
  }

  const admin = createAdminSupabaseClient();
  const { data: listing, error: listingError } = await admin
    .from("listings").select("id,seller_id,title,price,listed_price,status")
    .eq("id", parsed.data.listingId).maybeSingle();

  if (listingError) return NextResponse.json({ error: "Unable to load listing." }, { status: 500 });
  if (!listing || listing.status !== "live") return NextResponse.json({ error: "This item is no longer available." }, { status: 409 });
  if (listing.seller_id === user.id) return NextResponse.json({ error: "You cannot purchase your own listing." }, { status: 400 });

  const { data: seller, error: sellerError } = await admin.from("profiles")
    .select("seller_approved").eq("id", listing.seller_id).maybeSingle();
  if (sellerError || seller?.seller_approved !== true) {
    return NextResponse.json({ error: "This seller is not currently approved to receive orders." }, { status: 409 });
  }

  const amount = Number(listing.listed_price ?? listing.price);
  if (!Number.isSafeInteger(amount) || amount <= 0) {
    return NextResponse.json({ error: "This listing has an invalid price. Please contact support." }, { status: 409 });
  }
  const amountKobo = amount * 100;
  if (!Number.isSafeInteger(amountKobo)) return NextResponse.json({ error: "Price is outside the supported range." }, { status: 400 });

  const { sellerPayout, platformFee } = calcPriceSplit(amount);
  const reference = "preluvd_" + randomUUID().replaceAll("-", "");
  const { error: intentError } = await admin.from("payment_intents").insert({
    buyer_id: user.id, listing_id: listing.id, paystack_ref: reference,
    amount_kobo: amountKobo, amount, seller_payout: sellerPayout, platform_fee: platformFee,
    delivery_address: parsed.data.deliveryAddress, currency: "NGN", status: "pending",
  });
  if (intentError) return NextResponse.json({ error: "Unable to start checkout. Please try again." }, { status: 500 });

  let providerResponse: Response;
  try {
    providerResponse = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: "Bearer " + secret, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: user.email, amount: amountKobo, currency: "NGN", reference,
        callback_url: new URL("/checkout/verify", siteUrl).toString(),
        metadata: { buyer_id: user.id, listing_id: listing.id, payment_reference: reference },
      }),
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    await admin.from("payment_intents").update({ status: "failed" }).eq("paystack_ref", reference).eq("status", "pending");
    return NextResponse.json({ error: "Paystack could not be reached. Please try again." }, { status: 502 });
  }

  const payload = await providerResponse.json().catch(() => null);
  if (!providerResponse.ok || payload?.status !== true || !payload?.data?.authorization_url) {
    await admin.from("payment_intents").update({ status: "failed" }).eq("paystack_ref", reference).eq("status", "pending");
    return NextResponse.json({ error: "Paystack could not initialize this payment." }, { status: 502 });
  }
  return NextResponse.json({ authorizationUrl: payload.data.authorization_url, reference });
}
