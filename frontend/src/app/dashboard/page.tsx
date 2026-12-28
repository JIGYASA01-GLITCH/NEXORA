"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  SlidersHorizontal,
  ExternalLink,
  TrendingUp,
} from "lucide-react";
import { useBookmarks } from "@/context/BookmarkContext";
import { useUserPreferences } from "@/context/UserPreferencesContext";

type Article = {
  id: string;
  title: string;
  url: string;
  source_name: string | null;
  description: string | null;
  category: string | null;
  published_at: string | null;
  relevance_score?: number;
};

const API_URL = "https://nexora-lvnd.onrender.com/api/v1/news";

export default function DiscoverPage() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [category, setCategory] = useState("All Topics");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("relevance");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { savedIds, toggleSaved } = useBookmarks();

  const { preferredCategories, isPreferencesHydrated } =
    useUserPreferences();

  const fetchArticles = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?limit=100&sort=relevance`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(`API request failed (${response.status})`);
      }

      const payload = await response.json();

      const data: Article[] = Array.isArray(payload)
        ? payload
        : payload.items ?? payload.value ?? [];

      setArticles(data);
    } catch (err) {
      console.error("NEXORA news fetch error:", err);
      setError("Unable to load live news. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const categories = useMemo(() => {
    const available = Array.from(
      new Set(
        articles
          .map((article) => article.category)
          .filter((item): item is string => Boolean(item))
      )
    );

    return ["All Topics", ...available.sort()];
  }, [articles]);

  const filteredArticles = useMemo(() => {
    let result = articles.filter((article) => {
      const articleCategory = article.category || "Uncategorized";

      const matchesCategory =
        category === "All Topics" || articleCategory === category;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        (article.description || "").toLowerCase().includes(query) ||
        articleCategory.toLowerCase().includes(query) ||
        (article.source_name || "").toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    result = [...result].sort((a, b) => {
      if (sort === "relevance") {
        // Preferred topics get priority in relevance mode.
        if (
          isPreferencesHydrated &&
          preferredCategories.length > 0
        ) {
          const preferredA = preferredCategories.includes(
            (a.category || "").trim()
          );

          const preferredB = preferredCategories.includes(
            (b.category || "").trim()
          );

          if (preferredA !== preferredB) {
            return preferredA ? -1 : 1;
          }
        }

        // Preserve the existing relevance score and date ranking.
        return (
          (b.relevance_score ?? 0) -
            (a.relevance_score ?? 0) ||
          new Date(b.published_at || 0).getTime() -
            new Date(a.published_at || 0).getTime()
        );
      }

      const dateA = a.published_at
        ? new Date(a.published_at).getTime()
        : 0;

      const dateB = b.published_at
        ? new Date(b.published_at).getTime()
        : 0;

      // Latest and Oldest remain strictly chronological.
      return sort === "oldest" ? dateA - dateB : dateB - dateA;
    });

    return result;
  }, [
    articles,
    category,
    search,
    sort,
    preferredCategories,
    isPreferencesHydrated,
  ]);

  const formatDate = (date: string | null) => {
    if (!date) return "Date unavailable";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) {
      return "Date unavailable";
    }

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
            INTELLIGENCE DISCOVERY / 01
          </div>

          <h1>Discover Intelligence</h1>

          <p>
            Explore important developments across the global information
            landscape, ranked by NEXORA's relevance engine.
          </p>
        </div>

        <div className="discover-count">
          {loading
            ? "LOADING STORIES..."
            : `${filteredArticles.length} STORIES FOUND`}
        </div>
      </section>

      <section className="discover-toolbar">
        <div className="discover-search">
          <Search size={17} />

          <input
            type="text"
            placeholder="Search topics, stories or keywords..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <button
          className="discover-filter-button"
          onClick={() => {
            setCategory("All Topics");
            setSearch("");
            setSort("relevance");
          }}
        >
          <SlidersHorizontal
            size={14}
            style={{ marginRight: 7, verticalAlign: "middle" }}
          />
          Reset filters
        </button>
      </section>

      <section className="discover-categories">
        {categories.map((item) => (
          <button
            key={item}
            className={`discover-category ${
              category === item ? "active" : ""
            }`}
            onClick={() => setCategory(item)}
          >
            {item}
          </button>
        ))}
      </section>

      <section>
        <div className="discover-section-heading">
          <div>
            <div className="discover-section-label">
              LIVE NEWS INTELLIGENCE
            </div>

            <h2>Explore Stories</h2>
          </div>

          <select
            className="discover-sort"
            value={sort}
            onChange={(event) => setSort(event.target.value)}
            aria-label="Sort stories"
          >
            <option value="relevance">Most relevant</option>
            <option value="latest">Latest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>

        <div className="discover-grid">
          {loading ? (
            <div className="discover-empty">
              Loading live intelligence from NEXORA...
            </div>
          ) : error ? (
            <div className="discover-empty">
              {error}
              <br />

              <button
                className="discover-filter-button"
                onClick={fetchArticles}
                style={{ marginTop: 14 }}
              >
                Retry
              </button>
            </div>
          ) : filteredArticles.length > 0 ? (
            filteredArticles.map((article) => {
              const isSaved = savedIds.includes(article.id);
              const score = article.relevance_score;

              return (
                <article
                  className="discover-card"
                  key={article.id}
                >
                  <div className="discover-card-top">
                    <span className="discover-tag">
                      {article.category || "Uncategorized"}
                    </span>

                    <button
                      className={`discover-save ${
                        isSaved ? "saved" : ""
                      }`}
                      onClick={() =>
                        toggleSaved(article.id, article)
                      }
                      aria-label={
                        isSaved ? "Remove bookmark" : "Save story"
                      }
                      aria-pressed={isSaved}
                    >
                      {isSaved ? (
                        <BookmarkCheck size={16} />
                      ) : (
                        <Bookmark size={16} />
                      )}
                    </button>
                  </div>

                  <h3>{article.title}</h3>

                  <p className="discover-card-description">
                    {article.description ||
                      "No description available for this story."}
                  </p>

                  <div className="discover-card-footer">
                    <span className="discover-source">
                      {article.source_name || "Unknown source"}
                    </span>

                    <span>
                      {formatDate(article.published_at)}
                    </span>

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

                  {typeof score === "number" && (
                    <div className="discover-relevance">
                      <span>
                        <TrendingUp size={13} />
                        Relevance
                      </span>

                      <strong>{score}/100</strong>
                    </div>
                  )}
                </article>
              );
            })
          ) : (
            <div className="discover-empty">
              No stories match your search. Try another keyword or category.
            </div>
          )}
        </div>
      </section>

      <div className="discover-demo-note">
        NEXORA | LIVE RSS NEWS | DATABASE CONNECTED
      </div>
    </main>
  );
}