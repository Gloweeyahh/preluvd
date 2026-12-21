import Link from "next/link";
import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type SellerListing = {
  id: string;
  title: string;
  status: string;
  price: number;
  category: string | null;
  listing_photos: { url: string; is_cover: boolean | null }[] | null;
};

export default async function SellerDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ submitted?: string; status?: string }>;
}) {
  const { submitted, status } = await searchParams;
  const selectedView = status === "pending" ? "pending" : status === "approved" ? "approved" : "all";
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data, error } = await supabase
    .from("listings")
    .select("id,title,status,price,category,listing_photos(url,is_cover)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (data ?? []) as unknown as SellerListing[];
  const pendingCount = listings.filter((listing) => listing.status === "pending").length;
  const approvedCount = listings.filter((listing) => listing.status === "live" || listing.status === "sold").length;
  const visibleListings = listings.filter((listing) => {
    if (selectedView === "pending") return listing.status === "pending";
    if (selectedView === "approved") return listing.status === "live" || listing.status === "sold";
    return true;
  });
  const viewTitles = {
    all: "All submissions",
    pending: "Pending approval",
    approved: "Approved listings",
  };

  return (
    <main className="seller-page">
      <div className="seller-shell">
        <div className="seller-heading">
          <div>
            <p className="section-kicker">YOUR SELLING SPACE</p>
            <h1>Your listings</h1>
            <p>Keep an eye on every piece you’ve listed.</p>
          </div>
          <Link href="/sell" className="seller-add-button">Add new item <span>＋</span></Link>
        </div>
        {submitted === "1" && (
          <p className="seller-submission-success" role="status">
            Your listing was submitted for review. Its status will appear below.
          </p>
        )}
        {!error && (
          <nav className="seller-status-grid" aria-label="Filter your listings">
            <Link
              href="/seller?status=pending"
              className={`seller-status-card${selectedView === "pending" ? " is-active" : ""}`}
              aria-current={selectedView === "pending" ? "page" : undefined}
            >
              <span>Pending approval</span>
              <strong>{pendingCount}</strong>
              <small>Waiting for admin review</small>
            </Link>
            <Link
              href="/seller?status=approved"
              className={`seller-status-card${selectedView === "approved" ? " is-active" : ""}`}
              aria-current={selectedView === "approved" ? "page" : undefined}
            >
              <span>Approved listings</span>
              <strong>{approvedCount}</strong>
              <small>Live or sold items</small>
            </Link>
            <Link
              href="/seller"
              className={`seller-status-card${selectedView === "all" ? " is-active" : ""}`}
              aria-current={selectedView === "all" ? "page" : undefined}
            >
              <span>All submissions</span>
              <strong>{listings.length}</strong>
              <small>Includes pending and reviewed items</small>
            </Link>
          </nav>
        )}
        <section className="seller-listings">
          <div className="seller-listings-heading">
            <h2>{viewTitles[selectedView]}</h2>
            <span>{visibleListings.length} {visibleListings.length === 1 ? "item" : "items"}</span>
          </div>
          {error ? (
            <div className="seller-empty"><h2>We couldn’t load your listings.</h2><p>Please refresh and try again.</p></div>
          ) : visibleListings.length ? (
            <div className="seller-list">
              {visibleListings.map((listing) => {
                const image = listing.listing_photos?.find((photo) => photo.is_cover)?.url ?? listing.listing_photos?.[0]?.url;
                const statusLabel = listing.status === "live" ? "Approved" : listing.status;
                return (
                  <article className="seller-listing-row" key={listing.id}>
                    <div className="seller-listing-image">
                      {image ? <img src={image} alt="" /> : <span>Pre-loved</span>}
                    </div>
                    <div className="seller-listing-copy">
                      <p>{listing.category || "Pre-loved"}</p>
                      <h3>{listing.title}</h3>
                      <span>₦{Number(listing.price).toLocaleString("en-NG")}</span>
                    </div>
                    <span className={`seller-status seller-status-${listing.status.toLowerCase()}`}>{statusLabel}</span>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="seller-empty">
              <h2>
                {selectedView === "pending"
                  ? "No listings are waiting for approval."
                  : selectedView === "approved"
                    ? "You don’t have approved listings yet."
                    : "Your selling story starts here."}
              </h2>
              <p>
                {selectedView === "pending"
                  ? "New submissions will stay here until an admin reviews them."
                  : selectedView === "approved"
                    ? "Approved items will appear here and on the marketplace."
                    : "List your first pre-loved piece and give it a new home."}
              </p>
              {selectedView === "approved" && pendingCount > 0 ? (
                <Link href="/seller?status=pending">View pending submissions</Link>
              ) : null}
              {selectedView === "all" ? (
                <Link href="/sell" className="seller-add-button">Create a listing <span>→</span></Link>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
