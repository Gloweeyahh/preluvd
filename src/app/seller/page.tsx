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
  searchParams: Promise<{ submitted?: string }>;
}) {
  const { submitted } = await searchParams;
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");

  const { data, error } = await supabase
    .from("listings")
    .select("id,title,status,price,category,listing_photos(url,is_cover)")
    .eq("seller_id", user.id)
    .order("created_at", { ascending: false });

  const listings = (data ?? []) as unknown as SellerListing[];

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
        <section className="seller-listings">
          <div className="seller-listings-heading">
            <h2>All listings</h2>
            <span>{listings.length} {listings.length === 1 ? "item" : "items"}</span>
          </div>
          {error ? (
            <div className="seller-empty"><h2>We couldn’t load your listings.</h2><p>Please refresh and try again.</p></div>
          ) : listings.length ? (
            <div className="seller-list">
              {listings.map((listing) => {
                const image = listing.listing_photos?.find((photo) => photo.is_cover)?.url ?? listing.listing_photos?.[0]?.url;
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
                    <span className={`seller-status seller-status-${listing.status.toLowerCase()}`}>{listing.status}</span>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="seller-empty">
              <h2>Your selling story starts here.</h2>
              <p>List your first pre-loved piece and give it a new home.</p>
              <Link href="/sell" className="seller-add-button">Create a listing <span>→</span></Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
