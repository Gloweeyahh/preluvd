import { requireAdmin } from "@/lib/authz";
import { approveListing, rejectListing } from "./actions";

export default async function AdminPage() {
  const { supabase } = await requireAdmin();
  const { data: listings, error: listingsError } = await supabase
    .from("listings")
    .select("id,title,category,description,price,listing_photos(url,is_cover)")
    .eq("status", "pending")
    .order("created_at", { ascending: false });
  const pendingListings = (listings ?? []).map((listing) => {
    const photos = listing.listing_photos as { url: string; is_cover: boolean | null }[] | null;
    return {
      ...listing,
      photos: (photos ?? []).sort((first, second) => Number(second.is_cover) - Number(first.is_cover)),
    };
  });

  return (
    <main className="admin-page">
      <div className="admin-shell">
        <div className="admin-heading">
          <div>
            <p className="section-kicker">PRELUVD ADMIN</p>
            <h1>Pending approvals</h1>
            <p>Review new listings before they reach the marketplace.</p>
          </div>
          <span>{pendingListings.length} waiting</span>
        </div>

        {listingsError ? (
          <div className="admin-empty">We couldn’t load pending listings. Please refresh and try again.</div>
        ) : pendingListings.length === 0 ? (
          <div className="admin-empty">
            No listings are waiting for approval.
          </div>
        ) : (
          <div className="admin-list">
            {pendingListings.map((listing) => (
              <article key={listing.id} className="admin-listing-card">
                <div className="admin-listing-photos" aria-label={`Photos for ${listing.title}`}>
                  {listing.photos.length ? (
                    listing.photos.map((photo, index) => (
                      <img
                        key={`${photo.url}-${index}`}
                        className="admin-listing-image"
                        src={photo.url}
                        alt={`${listing.title} photo ${index + 1}`}
                      />
                    ))
                  ) : (
                    <div className="admin-listing-image admin-image-placeholder">No photos</div>
                  )}
                </div>
                <div className="admin-listing-content">
                  <div>
                    <p className="admin-category">
                      {listing.category}
                    </p>
                    <h2>{listing.title}</h2>
                    <p className="admin-description">
                      {listing.description || "No description provided."}
                    </p>
                  </div>

                  <div className="admin-price">
                    <span>Seller price</span>
                    <strong>₦{Number(listing.price).toLocaleString("en-NG")}</strong>
                  </div>

                  <div className="admin-actions">
                    <form action={approveListing}>
                      <input type="hidden" name="listingId" value={listing.id} />
                      <button className="admin-approve-button">Approve</button>
                    </form>
                    <form action={rejectListing}>
                      <input type="hidden" name="listingId" value={listing.id} />
                      <button className="admin-reject-button">Reject</button>
                    </form>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
