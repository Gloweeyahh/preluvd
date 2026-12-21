"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "Home", icon: "home" },
  { href: "/categories", label: "Categories", icon: "categories" },
  { href: "/seller", label: "Sell", icon: "plus" },
  { href: "/orders", label: "Orders", icon: "orders" },
  { href: "/profile", label: "Profile", icon: "profile" },
] as const;

function Icon({ name }: { name: (typeof items)[number]["icon"] }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  switch (name) {
    case "home": return <svg viewBox="0 0 24 24" {...common}><path d="m3 10 9-7 9 7" /><path d="M5.5 9v11h13V9M9.5 20v-6h5v6" /></svg>;
    case "categories": return <svg viewBox="0 0 24 24" {...common}><rect x="3.5" y="3.5" width="7" height="7" rx="1" /><rect x="13.5" y="3.5" width="7" height="7" rx="1" /><rect x="3.5" y="13.5" width="7" height="7" rx="1" /><rect x="13.5" y="13.5" width="7" height="7" rx="1" /></svg>;
    case "plus": return <svg viewBox="0 0 24 24" {...common}><path d="M12 5v14M5 12h14" /></svg>;
    case "orders": return <svg viewBox="0 0 24 24" {...common}><path d="M5 7.5h14v13H5zM8 7.5V5a4 4 0 0 1 8 0v2.5" /><path d="M9 12h6" /></svg>;
    case "profile": return <svg viewBox="0 0 24 24" {...common}><circle cx="12" cy="8" r="3.4" /><path d="M4.8 20a7.2 7.2 0 0 1 14.4 0" /></svg>;
  }
}

export default function MobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav className="mobile-bottom-nav" aria-label="Primary mobile navigation">
      {items.map((item) => {
        const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link key={item.href} href={item.href} className={`mobile-nav-item${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}>
            <span className={item.icon === "plus" ? "mobile-nav-icon mobile-nav-sell" : "mobile-nav-icon"}><Icon name={item.icon} /></span>
            <span className="mobile-nav-label">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
