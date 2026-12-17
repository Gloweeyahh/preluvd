import type { Metadata } from "next";
import SiteHeader from "@/components/site-header";
import MobileBottomNav from "@/components/mobile-bottom-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preluvd — Good finds, second lives",
  description: "Discover pre-loved fashion, technology and everyday pieces worth passing on.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        {children}
        <MobileBottomNav />
      </body>
    </html>
  );
}
