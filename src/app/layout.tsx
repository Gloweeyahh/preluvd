import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import SiteFooter from "@/components/site-footer";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preluvd — Pre-loved. Style-forward.",
  description: "Buy and sell gently used fashion, beauty, tech and more on Preluvd.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <SiteFooter />
        <MobileBottomNav />
      </body>
    </html>
  );
}
