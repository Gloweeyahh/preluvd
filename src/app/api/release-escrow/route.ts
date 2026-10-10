import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { createNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { orderId, sellerId, amount, buyerId, rating, note } = body;

  if (!orderId || !sellerId || !buyerId || !amount) {
    return NextResponse.json({ error: "Missing release details." }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();

  const transferResponse = await fetch("https://api.paystack.co/transfer", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      source: "balance",
      reason: "Preluvd seller payout",
      amount: Math.round(Number(amount) * 100),
      recipient: "recipient_code_here",
    }),
  });

  const transferResult = await transferResponse.json();

  if (!transferResult.status && transferResult.status !== undefined) {
    return NextResponse.json({ error: "Payout transfer failed." }, { status: 400 });
  }

  const { error: orderError } = await supabase
    .from("orders")
    .update({ status: "confirmed" })
    .eq("id", orderId);

  if (orderError) {
    return NextResponse.json({ error: orderError.message }, { status: 500 });
  }

  if (rating) {
    await supabase.from("ratings").insert({
      order_id: orderId,
      buyer_id: buyerId,
      seller_id: sellerId,
      score: Number(rating),
      note: note ?? "",
    });
  }

  await supabase.from("escrow").update({ status: "released", released_at: new Date().toISOString() }).eq("order_id", orderId);

  await createNotification({
    userId: sellerId,
    type: "payment_released",
    title: "Payment released",
    body: "Your payout has been released from escrow.",
    data: { orderId, amount },
  });

  return NextResponse.json({ ok: true, message: "Escrow released." });
}
