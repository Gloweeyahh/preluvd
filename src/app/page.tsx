import Link from "next/link";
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
  { name: "Fashion & Apparel", icon: "♧", slug: "fashion" },
  { name: "Electronics & Gadgets", icon: "▯", slug: "electronics" },
  { name: "Bags & Accessories", icon: "▱", slug: "bags" },
  { name: "Shoes", icon: "⌁", slug: "shoes" },
  { name: "Home & Living", icon: "⌂", slug: "home" },
  { name: "Beauty & Skincare", icon: "♙", slug: "beauty" },
  { name: "Sports & Fitness", icon: "◎", slug: "sports" },
  { name: "Others", icon: "⠿", slug: "others" },
];

const fallbackImages = [
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
  "https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?w=900&q=85",
  "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=900&q=85",
  "https://images.unsplash.com/photo-1544117519-31a4b719223d?w=900&q=85",
  "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=85",
];

function money(value: number) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(value);
}

function BrandMark() {
  return (
    <Link href="/" className="brand" aria-label="Preluvd home">
      <span className="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 32 32" fill="none">
          <path d="M7 11.5h18l1.5 16H5.5L7 11.5Z" fill="currentColor" />
          <path d="M11 12V9a5 5 0 0 1 10 0v3" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M16 22.5s-4.2-2.5-4.2-5.2a2.3 2.3 0 0 1 4.2-1.1 2.3 2.3 0 0 1 4.2 1.1c0 2.7-4.2 5.2-4.2 5.2Z" fill="#fff" />
        </svg>
      </span>
      <span>Preluvd</span>
    </Link>
  );
}

function ProductCard({ item, index }: { item: ListingCard; index: number }) {
  const image = item.listing_photos?.find((photo) => photo.is_cover)?.url
    ?? item.listing_photos?.[0]?.url
    ?? fallbackImages[index % fallbackImages.length];

  const price = Number(item.listed_price ?? item.price);

  return (
    <article className="product-card">
      <Link href={`/product/${item.id}`} className="product-image-link">
        <div className="product-image">
          <img src={image} alt={item.title} loading={index > 3 ? "lazy" : "eager"} />
          {item.condition && <span className="condition-tag">{item.condition}</span>}
        </div>
      </Link>
      <button className="save-button" aria-label={`Save ${item.title}`} type="button">
        ♡
      </button>
      <div className="product-info">
        <p className="product-category">{item.category || "Pre-loved find"}</p>
        <Link href={`/product/${item.id}`} className="product-title">{item.title}</Link>
        <div className="product-meta">
          <strong>{money(price)}</strong>
          {item.profiles?.username && <span>@{item.profiles.username}</span>}
        </div>
      </div>
    </article>
  );
}

export default async function MarketplaceHome() {
  let listings: ListingCard[] = [];

  try {
    const supabase = await createServerSupabaseClient();
    const { data } = await supabase
      .from("listings")
      .select("id,title,price,listed_price,category,condition,listing_photos(url,is_cover),profiles!listings_seller_id_fkey(username)")
      .eq("status", "live")
      .order("created_at", { ascending: false })
      .limit(5);

    listings = (data ?? []) as unknown as ListingCard[];
  } catch {
    listings = [];
  }

  return (
    <main className="marketplace">
      <div className="announcement">
        <span className="announcement-spark">✦</span>
        <span><strong>Buy. Sell. Reimagine.</strong><i />Quality pre-loved items, better for you and the planet.</span>
        <Link href="/sell">Learn more <span aria-hidden="true">→</span></Link>
      </div>

      <header className="site-header">
        <div className="header-inner">
          <BrandMark />
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/search">Marketplace <span>⌄</span></Link>
            <Link href="/sell">Sell on Preluvd</Link>
            <a href="#why-preluvd">About</a>
            <Link href="/privacy">Help <span>⌄</span></Link>
          </nav>
          <form action="/search" className="header-search">
            <span aria-hidden="true">⌕</span>
            <input name="q" placeholder="Search for fashion, electronics..." aria-label="Search marketplace" />
            <kbd>⌘ K</kbd>
          </form>
          <div className="header-actions">
            <Link href="/profile" className="icon-link" aria-label="Wishlist">♡</Link>
            <Link href="/cart" className="icon-link cart-link" aria-label="Shopping bag">
              <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 8h16l-1.3 13H5.3L4 8Z" stroke="currentColor" strokeWidth="1.7"/><path d="M8 9V6a4 4 0 0 1 8 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg>
            </Link>
            <Link href="/profile" className="avatar" aria-label="Your profile">P</Link>
          </div>
          <Link href="/search" className="mobile-search" aria-label="Search marketplace">⌕</Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <p className="eyebrow"><span /> THE CONSIDERED WAY TO SHOP</p>
          <h1>Give Pre-Loved<br />Items a <em>New Life.</em></h1>
          <p className="hero-description">Shop quality pre-owned fashion, electronics and more at prices that make sense.</p>
          <div className="hero-actions">
            <Link href="/search" className="button button-primary">Shop the marketplace <span>→</span></Link>
            <Link href="/sell" className="button button-outline">Start selling</Link>
          </div>
          <div className="hero-proof"><span className="proof-stars">★★★★★</span><span>A better way to find your next favourite thing.</span></div>
        </div>
        <div className="hero-art">
          <div className="hero-blob" />
          <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=1100&q=90" alt="Fashion portrait in warm editorial light" />
          <div className="hero-note">Shop smart.<br /><em>Live better.</em><span /></div>
          <div className="hero-sticker"><span>GOOD FINDS</span><strong>Great stories<br />deserve a second life.</strong></div>
        </div>
      </section>

      <section className="category-strip" aria-label="Shop by category">
        {categories.map((category) => (
          <Link href={`/search?category=${category.slug}`} className="category-item" key={category.slug}>
            <span className="category-icon" aria-hidden="true">{category.icon}</span>
            <span>{category.name}</span>
          </Link>
        ))}
      </section>

      <section className="trending-section">
        <div className="section-heading">
          <div><p className="eyebrow">THE GOOD STUFF</p><h2>Trending <em>finds</em></h2></div>
          <Link href="/search" className="text-link">View all products <span>→</span></Link>
        </div>

        {listings.length > 0 ? (
          <div className="product-grid">
            {listings.map((item, index) => <ProductCard item={item} index={index} key={item.id} />)}
            <Link href="/sell" className="sell-promo">
              <div className="sell-promo-copy"><span>MAKE ROOM FOR MORE</span><h3>Your next<br />find starts<br /><em>with a sell.</em></h3><b>Start selling <span>→</span></b></div>
              <img src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=700&q=85" alt="A carefully styled handbag" loading="lazy" />
            </Link>
          </div>
        ) : (
          <div className="empty-market">
            <div className="empty-market-copy"><span>THE NEXT GREAT FIND IS OUT THERE</span><h3>A fresh start<br /><em>for good things.</em></h3><p>New pieces are on their way. Explore the marketplace or be the first to list something lovely.</p><Link href="/sell" className="button button-primary">List your first item <span>→</span></Link></div>
            <div className="empty-market-images"><img src={fallbackImages[0]} alt="A curated pre-loved handbag" /><img src={fallbackImages[2]} alt="Classic sneakers" /><img src={fallbackImages[3]} alt="Minimal watch" /></div>
          </div>
        )}
      </section>

      <section className="trust-strip" id="why-preluvd">
        <div><span className="trust-icon">♢</span><p><strong>Secure & trusted</strong><small>Protected transactions</small></p></div>
        <div><span className="trust-icon">⌁</span><p><strong>A more sustainable</strong><small>Marketplace</small></p></div>
        <div><span className="trust-icon">↗</span><p><strong>Fast & reliable</strong><small>Delivery experience</small></p></div>
        <div><span className="trust-icon">♡</span><p><strong>Here when you need us</strong><small>Dedicated support</small></p></div>
      </section>

      <footer className="site-footer">
        <BrandMark />
        <p>Good things deserve another go-round.</p>
        <div><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link><Link href="/sell">Become a seller</Link></div>
        <small>© {new Date().getFullYear()} Preluvd. A little more thoughtful, every day.</small>
      </footer>

      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        <Link href="/" className="active"><span>⌂</span><small>Home</small></Link>
        <Link href="/search"><span>⌕</span><small>Search</small></Link>
        <Link href="/sell" className="mobile-sell"><span>＋</span><small>Sell</small></Link>
        <Link href="/orders"><span>▤</span><small>Orders</small></Link>
        <Link href="/profile"><span>◯</span><small>Profile</small></Link>
      </nav>
    </main>
  );
}
