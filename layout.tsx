import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap"
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://apex-motors-showroom.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Apex Motors | 3D Interactive Luxury & Electric Car Showroom",
    template: "%s | Apex Motors"
  },
  description:
    "Explore the 2026 Apex Motors collection in an interactive 3D WebGL showroom. Compare electric vehicles, SUVs, sedans, and sports coupes, calculate monthly EMI, and book a test drive online.",
  keywords: [
    "car showroom",
    "3D car configurator",
    "luxury cars",
    "electric SUV",
    "sports coupe",
    "test drive booking",
    "car financing calculator",
    "Apex Motors"
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "Apex Motors Showroom",
    title: "Apex Motors | 3D Interactive Car Showroom",
    description:
      "Inspect 2026 electric, SUV, sedan, and sports models in real-time 3D and reserve your test drive online."
  },
  twitter: {
    card: "summary_large_image",
    title: "Apex Motors | 3D Car Showroom",
    description:
      "Interactive 3D vehicle studio, instant EMI financing calculator, and online test drive booking."
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1
    }
  },
  alternates: {
    canonical: "/"
  },
  verification: {
    google: "-nvXXzu_nQddeMJpDl7CEghnsroGchoQk_XjIzrMCAA"
  }
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#070a10"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <body>{children}</body>
    </html>
  );
}
