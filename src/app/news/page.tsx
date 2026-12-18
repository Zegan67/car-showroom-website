import type { Metadata } from "next";
import NewsClient from "@/components/NewsClient";
import { AUTOMOTIVE_NEWS } from "@/lib/news-data";

export const metadata: Metadata = {
  title: "Car News, Reviews, EV Updates & Launches",
  description:
    "Latest automotive news in India: new car launches, electric vehicle range tests, expert road reviews, Bharat NCAP safety updates, and used-car buying guides."
};

export default function NewsPage() {
  return <NewsClient articles={AUTOMOTIVE_NEWS} />;
}
