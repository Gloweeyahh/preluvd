import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { createNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
  const body = await request.json();
  const { orderId, trackingNumber, courier, buyerId } = body;

  if (!orderId || !trackingNumber || !courier || !buyerId) {
    return NextResponse.json({ error: "Missing shipping details." }, { status: 400 });
  }

  const supabase = createAdminSupabaseClient();

  const { error } = await supabase
    .from("orders")
    .update({
      status: "shipped",
      tracking_number: trackingNumber,
      courier,
    })
    .eq("id", orderId);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  await createNotification({
    userId: buyerId,
    type: "order_shipped",
    title: "Your order has shipped",
    body: `Tracking number: ${trackingNumber}`,
    data: { orderId, trackingNumber, courier },
  });

  return NextResponse.json({ ok: true, message: "Order marked as shipped." });
}
