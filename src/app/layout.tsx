import type { Metadata, Viewport } from "next";
import { Host_Grotesk, VT323 } from "next/font/google";
import { profile } from "@/lib/data";
import "./globals.css";

const host = Host_Grotesk({ variable: "--font-host", subsets: ["latin"], display: "swap" });
const vt323 = VT323({ variable: "--font-vt323", weight: "400", subsets: ["latin"], display: "swap" });

const title = `${profile.name}, ${profile.role}`;
const description = profile.tagline;

// The preview image comes from opengraph-image.tsx.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "website", siteName: profile.name },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = {
  themeColor: "#050403",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${host.variable} ${vt323.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
