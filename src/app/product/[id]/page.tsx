import { createServerSupabaseClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();

  const { data: listing } = await supabase
    .from("listings")
    .select("*")
    .eq("id", id)
    .single();

  if (!listing) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-6xl rounded-[28px] border border-[#f0d8d8] bg-white p-8 shadow-[0_20px_60px_rgba(201,75,107,0.08)]">
        <div className="grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="rounded-[28px] bg-[#fce8e8] p-8 text-center text-7xl">👗</div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c94b6b]">
              {listing.category}
            </p>
            <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">{listing.title}</h1>
            <p className="mt-3 text-sm text-[#6a5050]">{listing.description || "No description available."}</p>

            <div className="mt-6 flex items-end gap-3">
              <span className="text-4xl font-black text-[#1a1a1a]">
                ₦{Number(listing.listed_price ?? listing.price).toLocaleString("en-NG")}
              </span>
              <span className="text-sm text-[#a07070] line-through">
                {listing.listed_price ? `₦${Number(listing.price).toLocaleString("en-NG")}` : null}
              </span>
            </div>

            <dl className="mt-6 space-y-3 text-sm text-[#6a5050]">
              <div className="flex justify-between gap-3 border-b border-[#f0d8d8] pb-2">
                <dt>Condition</dt>
                <dd className="font-semibold text-[#1a1a1a]">{listing.condition}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#f0d8d8] pb-2">
                <dt>Size</dt>
                <dd className="font-semibold text-[#1a1a1a]">{listing.size}</dd>
              </div>
              <div className="flex justify-between gap-3 border-b border-[#f0d8d8] pb-2">
                <dt>Status</dt>
                <dd className="font-semibold text-[#1a1a1a]">{listing.status}</dd>
              </div>
            </dl>

            <div className="mt-8 flex flex-wrap gap-3">
              <button className="rounded-full bg-[#c94b6b] px-5 py-3 text-sm font-semibold text-white">
                Add to cart
              </button>
              <button className="rounded-full border border-[#f0d8d8] bg-white px-5 py-3 text-sm font-semibold text-[#1a1a1a]">
                Save item
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
