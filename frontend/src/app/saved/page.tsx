
"use client";

import { useMemo, useState } from "react";
import { Search, BookmarkCheck, BookmarkX } from "lucide-react";
import { useBookmarks } from "@/context/BookmarkContext";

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

export default function SavedPage() {
  const [search, setSearch] = useState("");
  const { savedIds, toggleSaved } = useBookmarks();

  const savedArticles = useMemo(() => {
    const query = search.toLowerCase().trim();

    return articles.filter((article) => {
      const isSaved = savedIds.includes(article.id);

      const matchesSearch =
        !query ||
        article.title.toLowerCase().includes(query) ||
        article.description.toLowerCase().includes(query) ||
        article.category.toLowerCase().includes(query);

      return isSaved && matchesSearch;
    });
  }, [savedIds, search]);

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

        {savedArticles.length > 0 ? (
          <div className="discover-grid">
            {savedArticles.map((article) => (
              <article className="discover-card" key={article.id}>
                <div className="discover-card-top">
                  <span className="discover-tag">
                    {article.category}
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
                : "Try another search keyword to find a saved story."}
            </p>
          </div>
        )}
      </section>

      <div className="discover-demo-note">
        NEXORA PREVIEW · ILLUSTRATIVE DATA · NOT LIVE NEWS
      </div>
    </main>
  );
}
