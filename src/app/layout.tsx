import type { Metadata, Viewport } from "next";
import { Golos_Text, Jersey_15, VT323 } from "next/font/google";
import "./globals.css";

const vt323 = VT323({
  variable: "--font-vt323",
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

const jersey = Jersey_15({ variable: "--font-jersey", weight: "400", subsets: ["latin"], display: "swap" });
const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin"], display: "swap" });

const title = "System 26 — Vinayak Tiwari";
const description =
  "Vinayak Tiwari's portfolio, built as a small pixel-art desktop. ML Engineer and Data Scientist.";

// The preview image comes from opengraph-image.tsx.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: "System 26" },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#15123b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${vt323.variable} ${jersey.variable} ${golos.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
