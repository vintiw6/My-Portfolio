import type { Metadata, Viewport } from "next";
import { Gabarito, Golos_Text } from "next/font/google";
import { profile } from "@/lib/data";
import "./globals.css";

const gabarito = Gabarito({ variable: "--font-gabarito", subsets: ["latin"], display: "swap" });
const golos = Golos_Text({ variable: "--font-golos", subsets: ["latin"], display: "swap" });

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
  themeColor: "#5fadee",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${gabarito.variable} ${golos.variable}`} suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
