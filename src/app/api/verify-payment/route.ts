import { calcPriceSplit } from "@/lib/pricing";
import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { createNotification } from "@/lib/notifications";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const reference = body.reference;
  const listingId = body.listingId;
  const buyerId = body.buyerId;
  const sellerId = body.sellerId;
  const amount = Number(body.amount ?? 0);

  if (!reference || !listingId || !buyerId || !sellerId || !amount) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  try {
    const response = await fetch(`https://api.paystack.co/transaction/verify/${reference}`, {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    });

    const result = await response.json();

    if (!result.status || result.data?.status !== "success") {
      return NextResponse.json({ error: "Payment verification failed." }, { status: 400 });
    }

    const { sellerPayout, platformFee } = calcPriceSplit(amount);
    const supabase = createAdminSupabaseClient();

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .insert({
        listing_id: listingId,
        buyer_id: buyerId,
        seller_id: sellerId,
        amount,
        seller_payout: sellerPayout,
        platform_fee: platformFee,
        status: "placed",
        paystack_ref: reference,
      })
      .select()
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: orderError?.message ?? "Unable to create order." }, { status: 500 });
    }

    const { error: escrowError } = await supabase.from("escrow").insert({
      order_id: order.id,
      amount,
      seller_payout: sellerPayout,
      platform_fee: platformFee,
      status: "held",
    });

    if (escrowError) {
      return NextResponse.json({ error: escrowError.message }, { status: 500 });
    }

    await supabase.from("listings").update({ status: "sold" }).eq("id", listingId);

    await createNotification({
      userId: sellerId,
      type: "order_placed",
      title: "New order received",
      body: "A buyer has placed an order on your listing.",
      data: { orderId: order.id, amount },
    });

    return NextResponse.json({ ok: true, orderId: order.id, amount, sellerPayout, platformFee });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Verification failed." },
      { status: 500 },
    );
  }
}
