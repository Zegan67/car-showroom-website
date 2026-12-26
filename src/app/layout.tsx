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
    default: "Apex Motors India | New Cars, On-Road Prices, 3D Showroom & Used Cars",
    template: "%s | Apex Motors India"
  },
  description:
    "Explore new and certified used cars in India with live city-wise on-road prices, 360° interactive 3D showroom, side-by-side car comparison, EMI calculator, instant used car valuation, and online test drive booking.",
  keywords: [
    "new cars India",
    "on road car price",
    "car showroom India",
    "3D car configurator",
    "Audi Q3 price",
    "BMW M2 Competition",
    "Mercedes AMG G 63",
    "Jeep Wrangler Rubicon",
    "Ferrari 458 Italia",
    "Xiaomi SU7 Max",
    "car EMI calculator",
    "Apex Motors"
  ],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Apex Motors India",
    title: "Apex Motors India | New Cars, On-Road Prices & 3D Showroom",
    description:
      "Compare new & certified used cars in India, check city-wise on-road prices, inspect in 3D, and book a test drive."
  },
  twitter: {
    card: "summary_large_image",
    title: "Apex Motors India | 3D Car Showroom & Marketplace",
    description:
      "New cars, certified used cars, on-road price calculator, instant sell-car valuation & 3D studio."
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
