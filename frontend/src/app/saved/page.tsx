
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  BookmarkCheck,
  BookmarkX,
  ExternalLink,
} from "lucide-react";
import { useBookmarks } from "@/context/BookmarkContext";

type Article = {
  id: string;
  title: string;
  url: string;
  source_name: string | null;
  description: string | null;
  category: string | null;
  published_at: string | null;
};

const API_URL = "https://nexora-lvnd.onrender.com/api/v1/news";

export default function SavedPage() {
  const [search, setSearch] = useState("");
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { savedIds, toggleSaved } = useBookmarks();

  useEffect(() => {
    const fetchArticles = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL, { cache: "no-store" });

        if (!response.ok) {
          throw new Error(`API request failed (${response.status})`);
        }

        const payload = await response.json();

        const data = Array.isArray(payload)
          ? payload
          : payload.items ?? payload.value ?? [];

        setArticles(data);
      } catch (err) {
        console.error("Saved articles fetch error:", err);
        setError("Unable to load your saved stories. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, []);

  const savedArticles = useMemo(() => {
    const query = search.toLowerCase().trim();

    return articles.filter((article) => {
      const isSaved = savedIds.includes(article.id);

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        (article.description || "").toLowerCase().includes(query) ||
        (article.category || "").toLowerCase().includes(query) ||
        (article.source_name || "").toLowerCase().includes(query);

      return isSaved && matchesSearch;
    });
  }, [articles, savedIds, search]);

  const formatDate = (date: string | null) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return "Date unavailable";

    return parsed.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <main className="discover-content">
      <section className="discover-heading">
        <div>
          <div className="discover-eyebrow">
            PERSONAL LIBRARY / 06
          </div>

          <h1>Saved Intelligence</h1>

          <p>
            Your collection of important stories, ready for further
            exploration and research.
          </p>
        </div>

        <div className="discover-count">
          {savedIds.length} SAVED STORIES
        </div>
      </section>

      <section className="discover-toolbar">
        <div className="discover-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search your saved stories..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          className="discover-filter-button"
          onClick={() => setSearch("")}
        >
          Clear search
        </button>
      </section>

      <section>
        <div className="discover-section-heading">
          <div>
            <div className="discover-section-label">
              YOUR COLLECTION
            </div>

            <h2>Bookmarked Stories</h2>
          </div>
        </div>

        {loading ? (
          <div className="discover-empty">
            Loading your saved intelligence...
          </div>
        ) : error ? (
          <div className="discover-empty">
            {error}
          </div>
        ) : savedArticles.length > 0 ? (
          <div className="discover-grid">
            {savedArticles.map((article) => (
              <article className="discover-card" key={article.id}>
                <div className="discover-card-top">
                  <span className="discover-tag">
                    {article.category || "Uncategorized"}
                  </span>

                  <button
                    className="discover-save saved"
                    onClick={() => toggleSaved(article.id)}
                    aria-label="Remove from saved stories"
                    title="Remove bookmark"
                  >
                    <BookmarkX size={16} />
                  </button>
                </div>

                <h3>{article.title}</h3>

                <p className="discover-card-description">
                  {article.description || "No description available for this story."}
                </p>

                <div className="discover-card-footer">
                  <span className="discover-source">
                    {article.source_name || "Unknown source"}
                  </span>

                  <span>{formatDate(article.published_at)}</span>

                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Read original article"
                    title="Read original article"
                  >
                    <ExternalLink size={15} />
                  </a>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="discover-empty">
            <BookmarkCheck size={28} />

            <h3>
              {savedIds.length === 0
                ? "Your library is empty"
                : "No matching saved stories"}
            </h3>

            <p>
              {savedIds.length === 0
                ? "Visit Discover and bookmark stories to build your personal intelligence library."
                : "Try another search keyword or check whether the saved story is still available in the news feed."}
            </p>
          </div>
        )}
      </section>

      <div className="discover-demo-note">
        NEXORA · PERSONAL NEWS LIBRARY
      </div>
    </main>
  );
}
