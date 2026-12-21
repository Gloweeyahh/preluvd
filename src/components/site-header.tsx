import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";
import BrandLogo from "@/components/brand-logo";

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4" /><path d="m16 16 4.2 4.2" /></svg>;
}
function HeartIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 8.8c0 5.1-8.2 10.1-8.2 10.1S3.8 13.9 3.8 8.8a4.2 4.2 0 0 1 8.2-1.1 4.2 4.2 0 0 1 8.2 1.1Z" /></svg>;
}
function BagIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8h15l-1.2 12h-12L4.5 8Z" /><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9" /></svg>;
}
function BellIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></svg>;
}

export default async function SiteHeader() {
  let initial = "P";
  let cartCount = 0;
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "Preluvd";
    initial = String(name).trim().charAt(0).toUpperCase() || "P";
    if (user) {
      const { count } = await supabase.from("cart_items").select("id", { count: "exact", head: true }).eq("user_id", user.id);
      cartCount = count ?? 0;
    }
  } catch {
    // Public browsing remains available when Supabase is not configured.
  }

  return (
    <>
      <div className="pl-announcement">
        <span className="pl-announcement-arrow" aria-hidden="true">‹</span>
        <p><span aria-hidden="true">♧</span> Pre-loved. Style-forward. Now in Abuja <i /> Buy &amp; Sell Gently Used Fashion, Beauty, Tech &amp; More</p>
        <span className="pl-announcement-arrow" aria-hidden="true">›</span>
      </div>
      <header className="pl-header">
        <div className="pl-header-main">
          <BrandLogo variant="mark" className="pl-header-brand" />
          <nav className="pl-desktop-nav" aria-label="Main navigation">
            <Link href="/categories">Shop</Link>
            <Link href="/sell">Sell</Link>
            <Link href="/seller">My listings</Link>
            <Link href="/#how-it-works">How It Works</Link>
          </nav>
          <form action="/search" className="pl-search" role="search">
            <input name="q" placeholder="Search for items, brands and more" aria-label="Search for items, brands and more" />
            <button type="submit" aria-label="Search"><SearchIcon /></button>
          </form>
          <div className="pl-header-actions">
            <Link href="/profile" aria-label="Saved items"><HeartIcon /></Link>
            <Link href="/cart" aria-label="Shopping bag" className="pl-bag-link"><BagIcon />{cartCount > 0 && <span>{cartCount > 9 ? "9+" : cartCount}</span>}</Link>
            <Link href="/profile" aria-label="Your profile" className="pl-profile-link"><span>{initial}</span></Link>
          </div>
        </div>
        <div className="pl-mobile-search-wrap">
          <form action="/search" className="pl-search pl-search-mobile" role="search">
            <SearchIcon />
            <input name="q" placeholder="Search for items, brands and more" aria-label="Search for items, brands and more" />
            <button type="submit" aria-label="Search"><SearchIcon /></button>
          </form>
        </div>
        <div className="pl-mobile-actions">
          <Link href="/profile" aria-label="Saved items"><HeartIcon /></Link>
          <Link href="/cart" aria-label="Shopping bag" className="pl-bag-link"><BagIcon />{cartCount > 0 && <span>{cartCount > 9 ? "9+" : cartCount}</span>}</Link>
          <Link href="/notifications" aria-label="Notifications"><BellIcon /></Link>
        </div>
      </header>
    </>
  );
}
