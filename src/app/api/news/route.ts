import { NextRequest, NextResponse } from "next/server";
import { AUTOMOTIVE_NEWS } from "@/lib/news-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "All";
  const search = (searchParams.get("search") ?? "").trim().toLowerCase();

  const filtered = AUTOMOTIVE_NEWS.filter((article) => {
    const matchesCategory =
      category === "All" || article.category.toLowerCase() === category.toLowerCase();
    const matchesSearch =
      !search ||
      article.title.toLowerCase().includes(search) ||
      article.summary.toLowerCase().includes(search) ||
      article.tags.some((t) => t.toLowerCase().includes(search));

    return matchesCategory && matchesSearch;
  });

  return NextResponse.json({
    articles: filtered,
    total: filtered.length
  });
}
