import { createServerSupabaseClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: order } = await supabase.from("orders").select("*").eq("id", id).single();

  if (!order) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-4xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
          Order detail
        </p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">{order.id}</h1>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-[20px] bg-[#fce8e8] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Amount</p>
            <p className="mt-3 text-3xl font-black text-[#1a1a1a]">₦{Number(order.amount).toLocaleString("en-NG")}</p>
          </div>
          <div className="rounded-[20px] bg-[#fce8e8] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Status</p>
            <p className="mt-3 text-3xl font-black text-[#1a1a1a]">{order.status}</p>
          </div>
        </div>

        <div className="mt-8 rounded-[24px] border border-[#f0d8d8] p-5 text-sm text-[#6a5050]">
          <p className="font-semibold text-[#1a1a1a]">Shipping</p>
          <p className="mt-3">Courier: {order.courier || "Pending"}</p>
          <p className="mt-1">Tracking: {order.tracking_number || "Pending"}</p>
        </div>
      </div>
    </main>
  );
}
