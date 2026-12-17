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
        "id,listing_id,created_at,listings(id,title,price,listed_price,status,seller_id,category,condition)"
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
    <main className="min-h-screen bg-[#fff8f8] px-6 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#c94b6b]">
            Cart
          </p>
          <h1 className="mt-3 text-4xl font-black text-[#1a1a1a]">
            Your bag
          </h1>
        </div>

        {items.length === 0 ? (
          <div className="rounded-[24px] border border-[#f0d8d8] bg-white p-8 text-[#6a5050]">
            Your cart is empty. Browse the marketplace to find something you
            love.
            <a
              href="/home"
              className="mt-5 inline-flex rounded-full bg-[#c94b6b] px-5 py-3 text-sm font-semibold text-white"
            >
              Explore items
            </a>
          </div>
        ) : (
          <div className="space-y-5">
            {items.map((item) => {
              const listing = item.listing!;
              const price = Number(
                listing.listed_price ?? listing.price ?? 0
              );

              return (
                <section
                  key={item.id}
                  className="rounded-[24px] border border-[#f0d8d8] bg-white p-6 shadow-sm"
                >
                  <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#c94b6b]">
                        {listing.category}
                      </p>
                      <h2 className="mt-2 text-xl font-bold text-[#1a1a1a]">
                        {listing.title}
                      </h2>
                      <p className="mt-1 text-sm text-[#6a5050]">
                        {listing.condition}
                      </p>
                      <p className="mt-3 text-2xl font-black text-[#1a1a1a]">
                        ₦{price.toLocaleString("en-NG")}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:w-72">
                      <CheckoutButton
                        listingId={listing.id}
                        defaultDeliveryAddress={profile?.delivery_address ?? ""}
                      />
                      <form action={removeFromCart}>
                        <input
                          type="hidden"
                          name="cartItemId"
                          value={item.id}
                        />
                        <button className="w-full rounded-full border border-[#f0d8d8] px-4 py-2.5 text-sm font-semibold text-[#6a5050]">
                          Remove
                        </button>
                      </form>
                    </div>
                  </div>
                </section>
              );
            })}
            <p className="text-right text-sm text-[#6a5050]">
              Cart subtotal:{" "}
              <strong className="text-[#1a1a1a]">
                ₦{subtotal.toLocaleString("en-NG")}
              </strong>
            </p>
            <p className="text-xs leading-5 text-[#a07070]">
              Checkout is processed one item at a time so each payment is
              matched to one listing and one escrow record.
            </p>
          </div>
        )}
      </div>
    </main>
  );
}
