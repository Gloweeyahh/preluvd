import Link from "next/link";
import BrandLogo from "@/components/brand-logo";

export default function SiteFooter() {
  return (
    <footer className="pl-footer">
      <BrandLogo variant="full" className="pl-footer-logo" label="Preluvd home" />
      <span>Pre-loved. Style-forward.</span>
      <nav aria-label="Footer navigation">
        <Link href="/privacy">Privacy</Link>
        <Link href="/terms">Terms</Link>
        <Link href="/sell">Sell with us</Link>
      </nav>
    </footer>
  );
}
