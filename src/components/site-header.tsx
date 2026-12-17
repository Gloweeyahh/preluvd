import Link from "next/link";
import { createServerSupabaseClient } from "@/lib/supabase-server";

function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Preluvd home">
      <span className="brand-icon" aria-hidden="true">
        <svg viewBox="0 0 34 38" fill="none">
          <path d="M7.5 13h19l1.7 21H5.8l1.7-21Z" fill="currentColor" />
          <path d="M11.5 14V10a5.5 5.5 0 0 1 11 0v4" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M17 27s-4.7-2.7-4.7-5.8a2.6 2.6 0 0 1 4.7-1.2 2.6 2.6 0 0 1 4.7 1.2C21.7 24.3 17 27 17 27Z" fill="#fffaf6" />
        </svg>
      </span>
      <span>Preluvd</span>
    </Link>
  );
}

function SearchIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.4"/><path d="m16 16 4.2 4.2"/></svg>;
}

function BagIcon() {
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 8h15l-1.2 12h-12L4.5 8Z"/><path d="M8.5 9V6.5a3.5 3.5 0 0 1 7 0V9"/></svg>;
}

export default async function SiteHeader() {
  let initial = "P";
  try {
    const supabase = await createServerSupabaseClient();
    const { data: { user } } = await supabase.auth.getUser();
    const name = user?.user_metadata?.full_name || user?.user_metadata?.name || user?.email || "Preluvd";
    initial = String(name).trim().charAt(0).toUpperCase() || "P";
  } catch {
    // Public browsing remains available when Supabase environment variables are not configured.
  }

  return (
    <>
      <div className="announcement">
        <span className="announcement-spark" aria-hidden="true">✦</span>
        <p><strong>Buy. Sell. Reimagine.</strong><span className="announcement-divider" />Quality pre-loved finds, ready for their next chapter.</p>
        <Link href="/sell">Sell with us <span aria-hidden="true">↗</span></Link>
      </div>
      <header className="site-header">
        <div className="header-inner">
          <Brand />
          <nav className="desktop-nav" aria-label="Main navigation">
            <Link href="/search">Marketplace</Link>
            <Link href="/sell">Sell on Preluvd</Link>
            <Link href="/#why-preluvd">Our story</Link>
            <Link href="/privacy">Help</Link>
          </nav>
          <form action="/search" className="header-search" role="search">
            <SearchIcon />
            <input name="q" placeholder="Search pieces, brands and more" aria-label="Search marketplace" />
          </form>
          <div className="header-actions">
            <Link href="/profile" className="header-icon" aria-label="Your profile and saved items">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 8.8c0 5.1-8.2 10.1-8.2 10.1S3.8 13.9 3.8 8.8a4.2 4.2 0 0 1 8.2-1.1 4.2 4.2 0 0 1 8.2 1.1Z"/></svg>
            </Link>
            <Link href="/cart" className="header-icon" aria-label="Shopping bag"><BagIcon /></Link>
            <Link href="/profile" className="avatar" aria-label="Your account">{initial}</Link>
          </div>
          <Link href="/search" className="mobile-search" aria-label="Search marketplace"><SearchIcon /></Link>
        </div>
      </header>
    </>
  );
}
