import { createAdminSupabaseClient } from "@/lib/supabase-admin";
import { getAuthenticatedContext } from "@/lib/authz";
import { createNotification } from "@/lib/notifications";
import { NextResponse } from "next/server";
import { z } from "zod";

const shippingSchema = z.object({
  orderId: z.string().uuid(),
  trackingNumber: z.string().trim().min(3).max(100),
  courier: z.string().trim().min(2).max(80),
});

export async function POST(request: Request) {
  const { user } = await getAuthenticatedContext();
  if (!user) return NextResponse.json({ error: "Authentication required." }, { status: 401 });

  let body: unknown;
  try { body = await request.json(); }
  catch { return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 }); }

  const parsed = shippingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: "Invalid shipping details." }, { status: 400 });

  const { orderId, trackingNumber, courier } = parsed.data;
  const admin = createAdminSupabaseClient();

  const { data: order, error: lookupError } = await admin
    .from("orders")
    .select("id,buyer_id,seller_id,status")
    .eq("id", orderId)
    .maybeSingle();

  if (lookupError) return NextResponse.json({ error: "Unable to load order." }, { status: 500 });
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (order.seller_id !== user.id) return NextResponse.json({ error: "Only the seller can mark this order as shipped." }, { status: 403 });
  if (order.status !== "placed") return NextResponse.json({ error: "This order cannot be marked as shipped in its current state." }, { status: 409 });

  const { data: updated, error } = await admin
    .from("orders")
    .update({ status: "shipped", tracking_number: trackingNumber, courier })
    .eq("id", orderId)
    .eq("seller_id", user.id)
    .eq("status", "placed")
    .select("id")
    .maybeSingle();

  if (error) return NextResponse.json({ error: "Unable to update shipping status." }, { status: 500 });
  if (!updated) return NextResponse.json({ error: "Order status changed. Refresh and try again." }, { status: 409 });

  try {
    await createNotification({
      userId: order.buyer_id,
      type: "order_shipped",
      title: "Your order has shipped",
      body: `Tracking number: ${trackingNumber}`,
      data: { orderId, trackingNumber, courier },
    });
  } catch {
    // Shipping is committed; notification delivery can be retried separately.
  }

  return NextResponse.json({ ok: true, message: "Order marked as shipped." });
}
