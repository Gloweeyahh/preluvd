import { createServerSupabaseClient } from "@/lib/supabase-server";

export default async function SearchPage() {
  const supabase = await createServerSupabaseClient();
  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "live")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-6 rounded-[24px] border border-[#f0d8d8] bg-white p-5 shadow-sm">
          <input
            className="w-full border-0 bg-transparent text-lg text-[#1a1a1a] outline-none placeholder:text-[#a07070]"
            placeholder="Search items, labels, styles..."
          />
        </div>

        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {(listings ?? []).map((listing) => (
            <article key={listing.id} className="overflow-hidden rounded-[24px] border border-[#f0d8d8] bg-white shadow-sm">
              <div className="flex h-52 items-center justify-center bg-[#fce8e8] text-3xl">👗</div>
              <div className="space-y-3 p-5">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#a07070]">
                  <span>{listing.category}</span>
                  <span>{listing.condition}</span>
                </div>
                <h2 className="text-xl font-bold text-[#1a1a1a]">{listing.title}</h2>
                <div className="flex items-center justify-between">
                  <span className="text-lg font-black text-[#1a1a1a]">
                    ₦{Number(listing.listed_price ?? listing.price).toLocaleString("en-NG")}
                  </span>
                  <a href={`/product/${listing.id}`} className="rounded-full border border-[#f0d8d8] px-3 py-1.5 text-sm font-semibold text-[#1a1a1a]">
                    View
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </main>
  );
}
