import type { Metadata, Viewport } from "next";
import { Antic_Didone, Cormorant_Garamond, Pinyon_Script, Prata } from "next/font/google";
import { SITE_URL } from "@/lib/wedding";
import "./globals.css";

const display = Antic_Didone({ weight: "400", subsets: ["latin"], variable: "--font-display", display: "swap" });
const serif = Cormorant_Garamond({
  weight: ["400", "500"],
  style: ["normal", "italic"],
  subsets: ["latin"],
  variable: "--font-serif",
  display: "swap",
});
/** The couple's names — clear "y" (Antic Didone's looked like a "V") and a J with a full top bar. */
const names = Prata({ weight: "400", subsets: ["latin"], variable: "--font-names", display: "swap" });
const script = Pinyon_Script({ weight: "400", subsets: ["latin"], variable: "--font-script", display: "swap" });

const title = "Joshya & Annie — Wedding Invitation";
const description =
  "You are invited to the wedding of Joshya & Annie — Wednesday, 20 January 2027, 11:00 AM at Eden Convention Centre, Valakom, Muvattupuzha, Kerala.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // Link preview (WhatsApp, Facebook, iMessage) — og:image must resolve to a full https:// URL.
  openGraph: {
    type: "website",
    url: "/",
    title,
    description: "Wednesday, 20 January 2027 · 11:00 AM · Eden Convention Centre, Valakom, Muvattupuzha",
    images: [{ url: "/assets/og-image.jpg", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Joshya & Annie" },
  icons: {
    icon: "/icon.svg",
    apple: "/assets/og-image.jpg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#2C3620",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${script.variable} ${names.variable} is-locked`}>
      <body>{children}</body>
    </html>
  );
}
