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
  profiles?: { username: string | null } | null;
};

const categories = [
  { name: "Fashion", icon: "fashion", slug: "fashion" },
  { name: "Tech", icon: "electronics", slug: "electronics" },
  { name: "Bags", icon: "bags", slug: "bags" },
  { name: "Shoes", icon: "shoes", slug: "shoes" },
  { name: "Home", icon: "home", slug: "home" },
  { name: "Beauty", icon: "beauty", slug: "beauty" },
  { name: "Sport", icon: "sports", slug: "sports" },
  { name: "More", icon: "other", slug: "others" },
] as const;

const fallbackImages = [
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
  "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=900&q=85",
  "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=900&q=85",
  "https://images.unsplash.com/photo-1544117519-31a4b719223d?w=900&q=85",
];

function money(value: number) {
  return new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 0 }).format(value);
}

function ProductCard({ item, index }: { item: ListingCard; index: number }) {
  const image = item.listing_photos?.find((photo) => photo.is_cover)?.url
    ?? item.listing_photos?.[0]?.url
    ?? fallbackImages[index % fallbackImages.length];
  return (
    <article className="product-card">
      <Link href={`/product/${item.id}`} className="product-image-link">
        <div className="product-image"><img src={image} alt={item.title} loading={index > 2 ? "lazy" : "eager"} /></div>
      </Link>
      <span className="product-condition">{item.condition || "Pre-loved"}</span>
      <div className="product-info">
        <p className="product-category">{item.category || "A good find"}</p>
        <Link href={`/product/${item.id}`} className="product-title">{item.title}</Link>
        <div className="product-meta"><strong>{money(Number(item.listed_price ?? item.price))}</strong><span>View piece ↗</span></div>
      </div>
    </article>
  );
}

export default async function MarketplaceHome() {
  let listings: ListingCard[] = [];
  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase.from("listings")
      .select("id,title,price,listed_price,category,condition,listing_photos(url,is_cover),profiles!listings_seller_id_fkey(username)")
      .eq("status", "live").order("created_at", { ascending: false }).limit(8);
    listings = (data ?? []) as unknown as ListingCard[];
  } catch {
    listings = [];
  }

  return (
    <main className="marketplace">
      <section className="hero hero-desktop">
        <div className="hero-copy">
          <p className="hero-kicker">A marketplace for the well-loved</p>
          <h1>Good things<br />deserve <em>another life.</em></h1>
          <p className="hero-description">Discover pre-loved pieces with more to give. Find something you love, or pass something on.</p>
          <div className="hero-actions">
            <Link href="/search" className="button button-primary">Explore the marketplace <span>↗</span></Link>
            <Link href="/sell" className="button button-text">Give an item a new home</Link>
          </div>
          <div className="hero-footnote"><span className="hero-footnote-line" /> Thoughtful finds. Better value. Less waste.</div>
        </div>
        <div className="hero-visual" aria-label="Editorial fashion portrait">
          <div className="hero-orbit hero-orbit-one" /><div className="hero-orbit hero-orbit-two" />
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1200&q=90" alt="Fashion portrait styled for the Preluvd editorial" />
          <div className="hero-side-note">Find your<br /><em>next favourite.</em></div>
          <div className="hero-edition"><span>PRELUVD EDITION 01</span><strong>Style is better<br />when it circulates.</strong></div>
        </div>
      </section>

      <section className="hero-mobile">
        <div className="mobile-hero-copy">
          <p className="hero-kicker">THE PRELUVD EDIT</p>
          <h1>Good things<br />deserve <em>another life.</em></h1>
          <p>Find pre-loved pieces worth falling for.</p>
          <Link href="/search" className="button button-primary">Explore pieces <span>↗</span></Link>
        </div>
        <div className="mobile-hero-image"><img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&q=85" alt="Preluvd fashion editorial" /></div>
      </section>

      <section className="category-section" aria-label="Shop by category">
        <div className="category-heading"><p className="section-kicker">A WORLD OF GOOD FINDS</p><h2>Explore the edit</h2></div>
        <div className="category-strip">
          {categories.map((category) => (
            <Link href={`/search?category=${category.slug}`} className="category-item" key={category.slug}>
              <span className="category-icon"><CategoryIcon name={category.icon} /></span>
              <span>{category.name}</span>
            </Link>
          ))}
        </div>
      </section>

      <section className="trending-section">
        <div className="section-heading">
          <div><p className="section-kicker">CURATED FOR YOU</p><h2>Worth a <em>closer look.</em></h2></div>
          <Link href="/search" className="text-link">Discover everything <span>↗</span></Link>
        </div>
        {listings.length > 0 ? (
          <div className="product-grid">
            {listings.slice(0, 8).map((item, index) => <ProductCard item={item} index={index} key={item.id} />)}
          </div>
        ) : (
          <div className="empty-market">
            <div><p className="section-kicker">THE FIRST FINDS ARE ON THEIR WAY</p><h3>Make room for<br /><em>something lovely.</em></h3><p>Be among the first to give a good piece its next chapter.</p><Link href="/sell" className="button button-primary">List your first piece <span>↗</span></Link></div>
            <img src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85" alt="A beautifully made pre-loved handbag" />
          </div>
        )}
      </section>

      <section className="sell-editorial">
        <div className="sell-editorial-image"><img src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=1100&q=90" alt="A thoughtfully styled handbag ready for its next owner" /></div>
        <div className="sell-editorial-copy"><p className="section-kicker">YOUR CLOSET HAS GOOD STORIES</p><h2>Ready to pass<br />something <em>on?</em></h2><p>Give the pieces you no longer reach for a chance to be someone else's new favourite.</p><Link href="/sell" className="button button-primary">Sell on Preluvd <span>↗</span></Link></div>
      </section>

      <section className="trust-strip" id="why-preluvd">
        <div><span className="trust-icon">01</span><p><strong>Shop with confidence</strong><small>Thoughtful, protected transactions</small></p></div>
        <div><span className="trust-icon">02</span><p><strong>Choose a better cycle</strong><small>Keep good things in use</small></p></div>
        <div><span className="trust-icon">03</span><p><strong>Find real value</strong><small>Pieces with more to give</small></p></div>
      </section>

      <footer className="site-footer"><Link href="/" className="footer-brand">Preluvd.</Link><p>Good things deserve another life.</p><div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/sell">Sell with us</Link></div><small>© {new Date().getFullYear()} Preluvd</small></footer>
    </main>
  );
}
