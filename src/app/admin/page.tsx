import { createServerSupabaseClient } from "@/lib/supabase-server";
import { approveListing, rejectListing } from "./actions";

export default async function AdminPage() {
  const supabase = await createServerSupabaseClient();
  const { data: listings } = await supabase
    .from("listings")
    .select("*")
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return (
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Admin dashboard
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">Pending approvals</h1>
        </div>

        {(!listings || listings.length === 0) ? (
          <div className="rounded-[24px] border border-[#f0d8d8] bg-white p-8 text-[#6a5050] shadow-sm">
            No listings are waiting for approval.
          </div>
        ) : (
          <div className="space-y-5">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className="rounded-[24px] border border-[#f0d8d8] bg-white p-6 shadow-sm"
              >
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#a07070]">
                      {listing.category}
                    </p>
                    <h2 className="mt-2 text-2xl font-black text-[#1a1a1a]">{listing.title}</h2>
                    <p className="mt-2 max-w-2xl text-sm text-[#6a5050]">
                      {listing.description || "No description provided."}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#fce8e8] px-4 py-3 text-right">
                    <p className="text-xs uppercase tracking-[0.18em] text-[#a07070]">Seller price</p>
                    <p className="mt-1 text-2xl font-black text-[#1a1a1a]">₦{Number(listing.price).toLocaleString("en-NG")}</p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <form action={approveListing}>
                    <input type="hidden" name="listingId" value={listing.id} />
                    <button className="rounded-full bg-[#4a9a6a] px-5 py-2.5 text-sm font-semibold text-white">
                      Approve
                    </button>
                  </form>

                  <form action={rejectListing}>
                    <input type="hidden" name="listingId" value={listing.id} />
                    <button className="rounded-full border border-[#f0d8d8] bg-white px-5 py-2.5 text-sm font-semibold text-[#1a1a1a]">
                      Reject
                    </button>
                  </form>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
