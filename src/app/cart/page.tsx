import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import { removeFromCart } from "./actions";
import CheckoutButton from "./checkout-button";

export default async function CartPage() {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/auth");

  const [{ data: cartItems }, { data: profile }] = await Promise.all([
    supabase
      .from("cart_items")
      .select(
        "id,listing_id,created_at,listings(id,title,price,listed_price,status,seller_id,category,condition,listing_photos(url,is_cover))"
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("delivery_address")
      .eq("id", user.id)
      .maybeSingle(),
  ]);

  // Supabase may infer this relationship as an array. Normalise it
  // so the cart page consistently works with one listing per cart item.
  const items = (cartItems ?? [])
    .map((item) => {
      const listing = Array.isArray(item.listings)
        ? item.listings[0]
        : item.listings;

      return { ...item, listing };
    })
    .filter((item) => item.listing?.status === "live");

  const subtotal = items.reduce(
    (sum, item) =>
      sum +
      Number(item.listing?.listed_price ?? item.listing?.price ?? 0),
    0
  );

  return (
    <main className="cart-page">
      <div className="cart-shell">
        <div className="cart-heading">
          <div>
            <p className="section-kicker">YOUR PRELUVD</p>
            <h1>Your bag</h1>
            <p>Good finds, all in one place.</p>
          </div>
          <span>{items.length} {items.length === 1 ? "item" : "items"}</span>
        </div>

        {items.length === 0 ? (
          <div className="cart-empty">
            <span aria-hidden="true">♡</span>
            <h2>Your bag is waiting for something lovely.</h2>
            <p>Browse the marketplace and find a pre-loved piece to make your own.</p>
            <Link href="/search" className="cart-continue-button">Explore items <span>→</span></Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {items.map((item) => {
                const listing = item.listing!;
                const price = Number(listing.listed_price ?? listing.price ?? 0);
                const photos = listing.listing_photos as { url: string; is_cover: boolean | null }[] | null;
                const image = photos?.find((photo) => photo.is_cover)?.url ?? photos?.[0]?.url;

                return (
                  <section key={item.id} className="cart-row">
                    <Link href={`/product/${listing.id}`} className="cart-item-image" aria-label={`View ${listing.title}`}>
                      {image ? <img src={image} alt="" /> : <span>Pre-loved</span>}
                    </Link>
                    <div className="cart-item-copy">
                      <p>{listing.category || "Pre-loved find"}</p>
                      <Link href={`/product/${listing.id}`}><h2>{listing.title}</h2></Link>
                      <span>{listing.condition || "Gently loved"}</span>
                      <strong>₦{price.toLocaleString("en-NG")}</strong>
                    </div>
                    <div className="cart-item-actions">
                      <CheckoutButton
                        listingId={listing.id}
                        defaultDeliveryAddress={profile?.delivery_address ?? ""}
                      />
                      <form action={removeFromCart}>
                        <input type="hidden" name="cartItemId" value={item.id} />
                        <button className="cart-remove-button">Remove</button>
                      </form>
                    </div>
                  </section>
                );
              })}
            </div>
            <aside className="cart-summary">
              <h2>Order summary</h2>
              <div><span>Subtotal</span><strong>₦{subtotal.toLocaleString("en-NG")}</strong></div>
              <div className="cart-summary-total"><span>Total</span><strong>₦{subtotal.toLocaleString("en-NG")}</strong></div>
              <p>Checkout is completed one item at a time so every payment is matched to its listing and escrow record.</p>
              <Link href="/search" className="cart-continue-link">Continue shopping</Link>
            </aside>
          </div>
        )}
      </div>
    </main>
  );
}
