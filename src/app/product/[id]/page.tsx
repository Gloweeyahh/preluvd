import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { notFound } from "next/navigation";
import AddToCartButton from "./add-to-cart-button";

type ListingPhoto = {
  url: string;
  is_cover: boolean | null;
};

function money(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  const [{ data: { user } }, { data: listing }] = await Promise.all([
    supabase.auth.getUser(),
    supabase.from("listings")
      .select("id,seller_id,title,description,price,listed_price,category,condition,size,status,listing_photos(url,is_cover)")
      .eq("id", id).eq("status", "live").maybeSingle(),
  ]);

  if (!listing) notFound();

  const photos = listing.listing_photos as ListingPhoto[] | null;
  const cover = photos?.find((photo) => photo.is_cover)?.url ?? photos?.[0]?.url;
  const price = Number(listing.listed_price ?? listing.price);

  return (
    <main className="product-page">
      <div className="product-shell">
        <nav className="product-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span>/</span>
          <Link href="/search">Shop</Link><span>/</span>
          <span>{listing.category || "Pre-loved"}</span>
        </nav>
        <div className="product-layout">
          <section className="product-gallery" aria-label="Product photos">
            <div className="product-image-main">
              {cover
                ? <img src={cover} alt={listing.title} />
                : <div className="product-image-empty">Photo coming soon</div>}
            </div>
            {photos && photos.length > 1 && (
              <div className="product-thumbnails">
                {photos.slice(0, 4).map((photo, index) => (
                  <img key={`${photo.url}-${index}`} src={photo.url} alt={`${listing.title} view ${index + 1}`} />
                ))}
              </div>
            )}
          </section>
          <section className="product-details">
            <p className="product-category-label">{listing.category || "Pre-loved find"}</p>
            <h1>{listing.title}</h1>
            <p className="product-condition">{listing.condition || "Gently loved"}</p>
            <p className="product-price">{money(price)}</p>
            <p className="product-description">
              {listing.description || "A lovely pre-loved find, ready for its next chapter."}
            </p>
            <dl className="product-facts">
              <div><dt>Condition</dt><dd>{listing.condition || "Not specified"}</dd></div>
              <div><dt>Size</dt><dd>{listing.size || "One size"}</dd></div>
              <div><dt>Delivery</dt><dd>Delivery options at checkout</dd></div>
            </dl>
            <div className="product-actions">
              <AddToCartButton listingId={listing.id} isAuthenticated={Boolean(user)} />
              {user && <Link href="/cart" className="product-buy-link">View your bag</Link>}
            </div>
            <p className="product-assurance">Secure payments · Buyer protection · Abuja, Nigeria</p>
          </section>
        </div>
      </div>
    </main>
  );
}
