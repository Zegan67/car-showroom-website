"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Calendar, Clock, Newspaper, Search, Tag } from "lucide-react";
import { NEWS_CATEGORIES, type NewsArticle } from "@/lib/news-data";

interface NewsClientProps {
  articles: NewsArticle[];
}

export default function NewsClient({ articles }: NewsClientProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [search, setSearch] = useState("");
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((item) => {
      const matchCat = selectedCategory === "All" || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q));
      return matchCat && matchSearch;
    });
  }, [articles, selectedCategory, search]);

  const leadArticle = filtered.find((a) => a.featured) ?? filtered[0] ?? null;
  const gridArticles = leadArticle ? filtered.filter((a) => a.id !== leadArticle.id) : filtered;

  return (
    <>
      <header className="site-header">
        <nav className="navbar container" aria-label="News navigation">
          <div className="brand-cluster">
            <Link href="/" className="brand">
              <span className="brand-mark" aria-hidden="true">
                A
              </span>
              <span>
                APEX <strong>INDIA</strong>
              </span>
            </Link>
          </div>

          <ul className="nav-links" style={{ display: "flex" }}>
            <li>
              <Link href="/">Showroom &amp; 3D</Link>
            </li>
            <li>
              <Link href="/#inventory">New &amp; Used Cars</Link>
            </li>
            <li>
              <Link href="/admin">Dealer Admin</Link>
            </li>
          </ul>
        </nav>
      </header>

      <main className="container section">
        <div className="section-header">
          <div>
            <Link href="/" className="btn btn-outline btn-sm" style={{ marginBottom: "0.9rem" }}>
              <ArrowLeft size={14} /> Back to 3D Showroom
            </Link>
            <span className="eyebrow">
              <Newspaper size={14} /> Automotive Journalism &amp; Reviews
            </span>
            <h1>Car News, Launches, EV Updates &amp; Buying Guides</h1>
            <p className="section-desc">
              Stay updated with Indian car launches, EV range tests, Bharat NCAP safety reports,
              expert road reviews, and used-car buying checklists.
            </p>
          </div>
        </div>

        <div className="inventory-controls">
          <div className="filter-tabs" role="tablist" aria-label="News categories">
            {NEWS_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={selectedCategory === cat}
                className={`filter-btn ${selectedCategory === cat ? "active" : ""}`}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat === "All" ? "All News" : cat}
              </button>
            ))}
          </div>

          <div className="search-sort-group">
            <div style={{ position: "relative", minWidth: "240px" }}>
              <Search
                size={15}
                style={{
                  position: "absolute",
                  left: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)"
                }}
              />
              <input
                type="search"
                aria-label="Search automotive news"
                className="input-control"
                style={{ paddingLeft: "2.2rem", width: "100%" }}
                placeholder="Search EV, Creta, ADAS, Hybrid..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {leadArticle && (
          <article className="news-hero-card">
            <div className="news-hero-image-wrap">
              <img src={leadArticle.imageUrl} alt={leadArticle.title} className="car-photo" />
              <span className="car-tag">{leadArticle.category}</span>
            </div>
            <div className="news-hero-body">
              <div className="news-meta">
                <span>
                  <Calendar size={13} /> {leadArticle.publishedAt}
                </span>
                <span>
                  <Clock size={13} /> {leadArticle.readTime}
                </span>
              </div>
              <h2>{leadArticle.title}</h2>
              <p style={{ color: "var(--text-muted)" }}>{leadArticle.summary}</p>
              <div className="highlights-row">
                {leadArticle.tags.map((tag) => (
                  <span key={tag} className="highlight-pill">
                    #{tag}
                  </span>
                ))}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setActiveArticle(leadArticle)}
              >
                Read Full Story
              </button>
            </div>
          </article>
        )}

        <div className="car-grid" style={{ marginTop: "1.75rem" }}>
          {gridArticles.map((article) => (
            <article className="car-card" key={article.id}>
              <div className="car-photo-wrap">
                <img
                  src={article.imageUrl}
                  alt={article.title}
                  className="car-photo"
                  loading="lazy"
                />
                <span className="car-tag">{article.category}</span>
              </div>
              <div className="car-card-body">
                <div className="news-meta">
                  <span>
                    <Calendar size={12} /> {article.publishedAt}
                  </span>
                  <span>
                    <Clock size={12} /> {article.readTime}
                  </span>
                </div>
                <h3 style={{ fontSize: "1.06rem", marginBottom: "0.5rem" }}>{article.title}</h3>
                <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", marginTop: 0 }}>
                  {article.summary}
                </p>

                <div className="highlights-row" style={{ marginTop: "auto" }}>
                  {article.tags.slice(0, 3).map((tag) => (
                    <span key={tag} className="highlight-pill">
                      <Tag size={10} style={{ display: "inline", marginRight: "0.2rem" }} />
                      {tag}
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn btn-outline btn-sm btn-full"
                  onClick={() => setActiveArticle(article)}
                >
                  Read Article
                </button>
              </div>
            </article>
          ))}

          {filtered.length === 0 && (
            <div className="card" style={{ gridColumn: "1 / -1", textAlign: "center" }}>
              <h3>No matching articles found</h3>
              <p style={{ color: "var(--text-muted)", marginBottom: "1rem" }}>
                Try another category or search term.
              </p>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => {
                  setSelectedCategory("All");
                  setSearch("");
                }}
              >
                Show All News
              </button>
            </div>
          )}
        </div>
      </main>

      {activeArticle && (
        <div
          className="modal-backdrop"
          onClick={(e) => {
            if (e.target === e.currentTarget) setActiveArticle(null);
          }}
        >
          <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="newsModalTitle">
            <button
              type="button"
              className="modal-close"
              aria-label="Close article"
              onClick={() => setActiveArticle(null)}
            >
              &times;
            </button>

            <span className="eyebrow">{activeArticle.category}</span>
            <h2 id="newsModalTitle">{activeArticle.title}</h2>
            <div className="news-meta" style={{ marginBottom: "1rem" }}>
              <span>{activeArticle.author}</span>
              <span>&bull; {activeArticle.publishedAt}</span>
              <span>&bull; {activeArticle.readTime}</span>
            </div>

            <div className="car-photo-wrap" style={{ borderRadius: "10px", marginBottom: "1.1rem" }}>
              <img src={activeArticle.imageUrl} alt={activeArticle.title} className="car-photo" />
            </div>

            <div style={{ display: "grid", gap: "0.9rem", color: "#dbe4f3" }}>
              {activeArticle.content.map((para, idx) => (
                <p key={idx} style={{ margin: 0 }}>
                  {para}
                </p>
              ))}
            </div>

            <div style={{ marginTop: "1.5rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              <Link href="/#inventory" className="btn btn-primary btn-sm">
                Explore Cars in Showroom
              </Link>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                onClick={() => setActiveArticle(null)}
              >
                Close Article
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
