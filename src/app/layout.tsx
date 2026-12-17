import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Preluvd | Buy, Sell & Reimagine",
  description: "Discover quality pre-loved fashion, electronics and more. Buy and sell better with Preluvd.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
