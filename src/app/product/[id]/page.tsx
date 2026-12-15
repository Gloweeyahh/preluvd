import { createServerSupabaseClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import AddToCartButton from "./add-to-cart-button";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const { data: listing } = await supabase.from("listings")
    .select("id,seller_id,title,description,price,listed_price,category,condition,size,status")
    .eq("id", id).eq("status", "live").maybeSingle();
  if (!listing) notFound();
  return <main className="min-h-screen bg-[#fff8f8] px-6 py-10"><div className="mx-auto max-w-6xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
    <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
      <div className="flex min-h-80 items-center justify-center rounded-[28px] bg-[#fce8e8] p-8 text-7xl">👗</div>
      <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c94b6b]">{listing.category}</p>
        <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">{listing.title}</h1>
        <p className="mt-3 text-sm text-[#6a5050]">{listing.description || "No description available."}</p>
        <p className="mt-6 text-4xl font-black text-[#1a1a1a]">₦{Number(listing.listed_price ?? listing.price).toLocaleString("en-NG")}</p>
        <dl className="mt-6 space-y-3 text-sm text-[#6a5050]">
          <div className="flex justify-between border-b border-[#f0d8d8] pb-2"><dt>Condition</dt><dd className="font-semibold text-[#1a1a1a]">{listing.condition}</dd></div>
          <div className="flex justify-between border-b border-[#f0d8d8] pb-2"><dt>Size</dt><dd className="font-semibold text-[#1a1a1a]">{listing.size}</dd></div>
        </dl>
        <div className="mt-8"><AddToCartButton listingId={listing.id} /></div>
      </div>
    </div>
  </div></main>;
}
