import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type SearchPageProps = {
  searchParams: Promise<{ q?: string; category?: string }>;
};

const fallbackImage = "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85";

function formatPrice(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category?.trim() ?? "";
  const supabase = await createServerSupabaseClient();

  let request = supabase.from("listings")
    .select("id,title,price,listed_price,category,condition,listing_photos(url,is_cover)")
    .eq("status", "live")
    .order("created_at", { ascending: false });

  if (query) request = request.ilike("title", `%${query.replace(/[%_]/g, "")}%`);
  if (category) {
    const categoryTerms: Record<string, string[]> = {
      fashion: ["fashion", "clothes", "clothing", "apparel"],
      electronics: ["electronics", "gadgets", "tech"],
      bags: ["bags", "accessories"],
      shoes: ["shoes", "footwear"],
      beauty: ["beauty", "personal care"],
      home: ["home", "living"],
      sports: ["sports", "fitness"],
    };
    const terms = categoryTerms[category.toLowerCase()] ?? [category];
    request = request.or(terms.map((term) => `category.ilike.%${term}%`).join(","));
  }

  const { data: listings, error } = await request.limit(60);
  const items = listings ?? [];

  return (
    <main className="catalog-page">
      <div className="catalog-shell">
        <div className="catalog-heading">
          <p className="section-kicker">THE PRELUVD MARKETPLACE</p>
          <h1>{category || query ? "Find your next favourite." : "Discover good finds."}</h1>
          <p>{category ? `Browsing ${category} on Preluvd` : query ? `Results for “${query}”` : "One-of-a-kind pieces, ready for their next chapter."}</p>
        </div>
        <div className="catalog-toolbar">
          <span>{items.length} {items.length === 1 ? "piece" : "pieces"}</span>
          {category && <Link href="/search">Clear category</Link>}
        </div>
        {error ? (
          <div className="catalog-empty"><h2>We couldn’t load the marketplace.</h2><p>Please refresh and try again.</p></div>
        ) : items.length ? (
          <div className="catalog-grid">
            {items.map((item, index) => {
              const photos = item.listing_photos as { url: string; is_cover: boolean | null }[] | null;
              const image = photos?.find((photo) => photo.is_cover)?.url ?? photos?.[0]?.url ?? fallbackImage;
              return (
                <article className="catalog-card" key={item.id}>
                  <Link href={`/product/${item.id}`} className="catalog-image"><img src={image} alt={item.title} loading={index > 3 ? "lazy" : "eager"} /></Link>
                  <div className="catalog-card-info">
                    <span>{item.category || "Pre-loved"} · {item.condition || "Good condition"}</span>
                    <Link href={`/product/${item.id}`}>{item.title}</Link>
                    <strong>{formatPrice(Number(item.listed_price ?? item.price))}</strong>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="catalog-empty"><h2>No pieces found just yet.</h2><p>Try another search or explore a different category.</p><Link href="/categories" className="button button-primary">Browse categories</Link></div>
        )}
      </div>
    </main>
  );
}
