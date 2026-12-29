import type { Metadata } from "next";
import { Figtree, Gabarito } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { SITE_NAME } from "@/lib/site";
import "./globals.css";

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
  weight: ["600", "800"],
});

export const metadata: Metadata = {
  title: SITE_NAME,
  description:
    "A friendly ping pong group for adults in Greenville, SC. Every skill level welcome. Come solo or bring a friend.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${figtree.variable} ${gabarito.variable}`} data-scroll-behavior="smooth">
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
