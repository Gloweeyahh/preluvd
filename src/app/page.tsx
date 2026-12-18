import Link from "next/link";
import CategoryIcon from "@/components/category-icon";
import { createServerSupabaseClient } from "@/lib/supabase-server";

type ListingCard = {
  id: string;
  title: string;
  price: number;
  listed_price: number | null;
  category: string | null;
  condition: string | null;
  listing_photos?: { url: string; is_cover: boolean | null }[] | null;
};

const categories = [
  { name: "Fashion & Apparel", short: "Fashion", icon: "fashion", slug: "fashion" },
  { name: "Electronics & Gadgets", short: "Gadgets", icon: "electronics", slug: "electronics" },
  { name: "Bags & Accessories", short: "Bags", icon: "bags", slug: "bags" },
  { name: "Shoes", short: "Shoes", icon: "shoes", slug: "shoes" },
  { name: "Beauty & Personal Care", short: "Beauty", icon: "beauty", slug: "beauty" },
  { name: "Home & Living", short: "Home", icon: "home", slug: "home" },
  { name: "Sports & Fitness", short: "Sports", icon: "sports", slug: "sports" },
  { name: "All Categories", short: "All", icon: "other", slug: "others" },
] as const;

const fallbackImages = [
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
  "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=900&q=85",
  "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=900&q=85",
  "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=85",
];

function money(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function ProductCard({ item, index }: { item: ListingCard; index: number }) {
  const image = item.listing_photos?.find((photo) => photo.is_cover)?.url
    ?? item.listing_photos?.[0]?.url
    ?? fallbackImages[index % fallbackImages.length];
  return (
    <article className="pl-product-card">
      <Link href={`/product/${item.id}`} className="pl-product-image">
        <img src={image} alt={item.title} loading={index > 3 ? "lazy" : "eager"} />
        <span className="pl-save-heart" aria-hidden="true">♡</span>
      </Link>
      <div className="pl-product-copy">
        <p>{item.title}</p>
        <strong>{money(Number(item.listed_price ?? item.price))}</strong>
      </div>
    </article>
  );
}

export default async function MarketplaceHome() {
  let listings: ListingCard[] = [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.from("listings")
      .select("id,title,price,listed_price,category,condition,listing_photos(url,is_cover)")
      .eq("status", "live").order("created_at", { ascending: false }).limit(10);
    listings = (data ?? []) as unknown as ListingCard[];
  } catch {
    listings = [];
  }

  return (
    <main className="pl-home">
      <section className="pl-hero">
        <div className="pl-hero-primary">
          <div className="pl-hero-copy">
            <span className="pl-pill">PRE-LOVED MARKETPLACE</span>
            <h1>Fashion finds<br />that feel new</h1>
            <p>Buy and sell quality pre-loved fashion, beauty, gadgets and more.</p>
            <Link href="/search" className="pl-cta">Shop Now <span>→</span></Link>
          </div>
          <div className="pl-hero-model">
            <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1100&q=90" alt="Fashion portrait" />
          </div>
        </div>
        <aside className="pl-sell-panel">
          <div>
            <h2>Sell your<br />pre-loved items</h2>
            <p>Give your items a new home and earn from them.</p>
            <Link href="/sell">Start Selling <span>→</span></Link>
          </div>
          <img src="https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=700&q=85" alt="" />
        </aside>
      </section>

      <nav className="pl-category-strip" aria-label="Shop by category">
        {categories.map((category) => (
          <Link href={`/search?category=${category.slug}`} className="pl-category-item" key={category.slug}>
            <span className="pl-category-icon"><CategoryIcon name={category.icon} /></span>
            <span className="pl-category-name"><span className="pl-category-desktop">{category.name}</span><span className="pl-category-mobile">{category.short}</span></span>
          </Link>
        ))}
      </nav>

      <section className="pl-trending">
        <div className="pl-section-heading"><h2>Trending on Preluvd <span>🔥</span></h2><Link href="/search">See All <span>→</span></Link></div>
        {listings.length ? (
          <div className="pl-product-grid">
            {listings.slice(0, 5).map((item, index) => <ProductCard item={item} index={index} key={item.id} />)}
          </div>
        ) : (
          <div className="pl-empty-market">
            <h3>Be first to discover the good stuff.</h3>
            <p>New pre-loved pieces will appear here as sellers list them.</p>
            <Link href="/sell">List your first item →</Link>
          </div>
        )}
      </section>

      <section className="pl-promo-grid" aria-label="Explore the marketplace">
        <Link href="/search?maxPrice=10000" className="pl-promo-card pl-promo-budget"><span><strong>Under ₦10,000</strong><small>Great finds, smaller prices.</small></span><img src="https://images.unsplash.com/photo-1521369909029-2afed882baee?w=600&q=85" alt="" /></Link>
        <Link href="/search?sort=newest" className="pl-promo-card pl-promo-new"><span><strong>New Listings Daily</strong><small>Fresh pre-loved items, always.</small></span><img src="https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=600&q=85" alt="" /></Link>
        <Link href="/search" className="pl-promo-card pl-promo-brands"><span><strong>Top Brands</strong><small>Pre-loved pieces from brands you love.</small></span><img src="https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=85" alt="" /></Link>
      </section>
      <section className="pl-trust" id="how-it-works"><span>Buy with confidence</span><span>Give good things another life</span><span>Find value in every piece</span></section>
      <footer className="pl-footer"><Link href="/">Preluvd♡</Link><span>Pre-loved. Style-forward.</span><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/sell">Sell with us</Link></div></footer>
    </main>
  );
}
