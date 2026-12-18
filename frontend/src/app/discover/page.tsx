
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Bookmark,
  BookmarkCheck,
  SlidersHorizontal,
} from "lucide-react";
import { useBookmarks } from "@/context/BookmarkContext";

const categories = [
  "All Topics",
  "AI & ML",
  "Technology",
  "Business",
  "Finance",
  "World",
];

const articles = [
  {
    id: 1,
    category: "AI & ML",
    title: "The next phase of AI is moving beyond chatbots",
    description:
      "AI research is increasingly focused on autonomous systems, reasoning capabilities and agents that can complete multi-step tasks.",
    source: "NEXORA DEMO",
    time: "2 hours ago",
    relevance: 96,
  },
  {
    id: 2,
    category: "Technology",
    title: "The global semiconductor race enters a new chapter",
    description:
      "Chip manufacturing, advanced computing infrastructure and supply-chain resilience remain central themes in technology.",
    source: "NEXORA DEMO",
    time: "4 hours ago",
    relevance: 91,
  },
  {
    id: 3,
    category: "Business",
    title: "How AI adoption is changing enterprise operations",
    description:
      "Organizations are exploring automation, intelligent workflows and new approaches to enterprise productivity.",
    source: "NEXORA DEMO",
    time: "5 hours ago",
    relevance: 88,
  },
  {
    id: 4,
    category: "Finance",
    title: "Global markets watch changing economic signals",
    description:
      "Investors continue to monitor inflation, interest-rate expectations and global economic indicators.",
    source: "NEXORA DEMO",
    time: "7 hours ago",
    relevance: 85,
  },
  {
    id: 5,
    category: "AI & ML",
    title: "Open-source models are expanding AI development",
    description:
      "Open model ecosystems are creating new opportunities for experimentation, deployment and research.",
    source: "NEXORA DEMO",
    time: "9 hours ago",
    relevance: 83,
  },
  {
    id: 6,
    category: "World",
    title: "Technology policy becomes a global priority",
    description:
      "Governments are examining digital infrastructure, data governance and the wider impact of emerging technologies.",
    source: "NEXORA DEMO",
    time: "12 hours ago",
    relevance: 79,
  },
];

export default function DiscoverPage() {
  const [category, setCategory] = useState("All Topics");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("relevance");

  const { savedIds, toggleSaved } = useBookmarks();

  const filteredArticles = useMemo(() => {
    let result = articles.filter((article) => {
      const matchesCategory =
        category === "All Topics" || article.category === category;

      const query = search.toLowerCase().trim();

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });

    if (sort === "relevance") {
      result = [...result].sort(
        (a, b) => b.relevance - a.relevance
      );
    }

    if (sort === "latest") {
      result = [...result].sort((a, b) => a.id - b.id);
    }

    return result;
  }, [category, search, sort]);

  return (
    <main className="discover-content">
      <section className="discover-heading">
        <div>
          <div className="discover-eyebrow">
            INTELLIGENCE DISCOVERY / 01
          </div>

          <h1>Discover Intelligence</h1>

          <p>
            Explore important developments across the global information landscape.
          </p>
        </div>

        <div className="discover-count">
          {filteredArticles.length} STORIES FOUND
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
              CURATED INTELLIGENCE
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
          </select>
        </div>

        <div className="discover-grid">
          {filteredArticles.length > 0 ? (
            filteredArticles.map((article) => {
              const isSaved = savedIds.includes(article.id);

              return (
                <article className="discover-card" key={article.id}>
                  <div className="discover-card-top">
                    <span className="discover-tag">
                      {article.category}
                    </span>

                    <button
                      className={`discover-save ${
                        isSaved ? "saved" : ""
                      }`}
                      onClick={() => toggleSaved(article.id)}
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
                    {article.description}
                  </p>

                  <div className="discover-card-footer">
                    <span className="discover-source">
                      {article.source}
                    </span>

                    <span>{article.time}</span>

                    <span className="discover-relevance">
                      {article.relevance}% match
                    </span>
                  </div>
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
        NEXORA PREVIEW · ILLUSTRATIVE DATA · NOT LIVE NEWS
      </div>
    </main>
  );
}
