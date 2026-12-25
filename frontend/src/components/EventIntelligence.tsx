
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Layers3,
  Search,
  RefreshCw,
  ExternalLink,
  Clock3,
  Globe2,
  AlertTriangle,
  Newspaper,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  "https://nexora-lvnd.onrender.com/api/v1/news/events";

type EventArticle = {
  id: string;
  title: string;
  url: string;
  source_name: string;
  category: string | null;
  description: string | null;
  published_at: string | null;
};

type EventCluster = {
  id: string;
  title: string;
  category: string;
  article_count: number;
  source_count: number;
  sources: string[];
  first_reported_at: string | null;
  last_updated_at: string | null;
  articles: EventArticle[];
};

type EventResponse = {
  total_clusters: number;
  days: number;
  clusters: EventCluster[];
};

function formatDate(value: string | null) {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function EventIntelligence() {
  const [data, setData] = useState<EventResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedId, setSelectedId] = useState("");
  const [days, setDays] = useState("30");

  async function loadEvents() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}?days=${days}&limit=100`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(`API request failed (${response.status})`);
      }

      const result: EventResponse = await response.json();

      setData(result);
      setSelectedId((current) => {
        const exists = result.clusters.some(
          (cluster) => cluster.id === current
        );

        return exists
          ? current
          : result.clusters[0]?.id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load event intelligence."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, [days]);

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        (data?.clusters ?? []).map((cluster) => cluster.category)
      ),
    ];
  }, [data]);

  const filteredEvents = useMemo(() => {
    return (data?.clusters ?? []).filter((event) => {
      const searchText = [
        event.title,
        event.category,
        ...event.sources,
        ...event.articles.map((article) => article.title),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(query.toLowerCase());
      const matchesCategory =
        category === "All" || event.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [data, query, category]);

  const selectedEvent =
    filteredEvents.find((event) => event.id === selectedId) ??
    filteredEvents[0] ??
    null;

  const totalArticles = (data?.clusters ?? []).reduce(
    (sum, event) => sum + event.article_count,
    0
  );

  const independentSources = new Set(
    (data?.clusters ?? []).flatMap((event) => event.sources)
  ).size;

  return (
    <div className="intelligence-page">
      <div className="intelligence-heading">
        <div>
          <div className="intelligence-eyebrow">
            EVENT INTELLIGENCE
          </div>
          <h1>Event Intelligence</h1>
          <p>
            Discover developing stories through independently reported
            coverage, source diversity and publication timelines.
          </p>
        </div>

        <button
          className="event-refresh-button"
          onClick={loadEvents}
          disabled={loading}
        >
          <RefreshCw
            size={15}
            className={loading ? "event-spin" : ""}
          />
          Refresh
        </button>
      </div>

      <div className="intelligence-metrics">
        <Metric
          icon={<Layers3 />}
          label="Detected events"
          value={loading ? "—" : String(data?.total_clusters ?? 0)}
          detail="Cross-source clusters"
        />
        <Metric
          icon={<Newspaper />}
          label="Clustered articles"
          value={loading ? "—" : String(totalArticles)}
          detail="Articles across detected events"
        />
        <Metric
          icon={<Globe2 />}
          label="Independent sources"
          value={loading ? "—" : String(independentSources)}
          detail="Across detected events"
        />
        <Metric
          icon={<Activity />}
          label="Analysis window"
          value={`${days}D`}
          detail="Publication date range"
        />
      </div>

      <div className="intelligence-toolbar">
        <div className="intelligence-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search events, articles or sources..."
          />
        </div>

        <select
          className="intelligence-select"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          className="intelligence-select"
          value={days}
          onChange={(e) => setDays(e.target.value)}
        >
          <option value="7">Last 7 days</option>
          <option value="30">Last 30 days</option>
          <option value="90">Last 90 days</option>
        </select>
      </div>

      {error && (
        <div className="event-error">
          <AlertTriangle size={18} />
          <div>
            <strong>Unable to load event intelligence</strong>
            <p>{error}</p>
            <button onClick={loadEvents}>Try again</button>
          </div>
        </div>
      )}

      {loading && !data && (
        <div className="event-status">
          <RefreshCw size={22} className="event-spin" />
          <p>Loading event intelligence from NEXORA...</p>
        </div>
      )}

      {!loading && !error && (
        <div className="events-workspace">
          <div className="intelligence-panel event-cluster-list">
            <div className="intelligence-panel-heading">
              <div>
                <h2>Detected events</h2>
                <p>
                  {filteredEvents.length} matching cross-source clusters
                </p>
              </div>
              <Layers3 size={18} />
            </div>

            {filteredEvents.map((event) => (
              <button
                className={`event-cluster ${
                  selectedEvent?.id === event.id ? "selected" : ""
                }`}
                key={event.id}
                onClick={() => setSelectedId(event.id)}
              >
                <span className="event-cluster-category">
                  {event.category}
                </span>

                <strong>{event.title}</strong>

                <span className="event-cluster-meta">
                  {event.source_count} sources
                  {" · "}
                  {event.article_count} articles
                </span>

                <span className="event-source-preview">
                  {event.sources.join(" · ")}
                </span>
              </button>
            ))}

            {filteredEvents.length === 0 && (
              <div className="intelligence-empty">
                <Search size={20} />
                <p>No matching event clusters found.</p>
              </div>
            )}
          </div>

          <div className="intelligence-panel event-detail">
            {selectedEvent ? (
              <>
                <div className="intelligence-panel-heading">
                  <div>
                    <span className="event-cluster-category">
                      {selectedEvent.category} EVENT
                    </span>
                    <h2>{selectedEvent.title}</h2>
                  </div>
                  <span className="event-detail-icon">
                    <Layers3 />
                  </span>
                </div>

                <div className="event-detail-stats">
                  <div>
                    <strong>{selectedEvent.source_count}</strong>
                    <span>Independent sources</span>
                  </div>
                  <div>
                    <strong>{selectedEvent.article_count}</strong>
                    <span>Related articles</span>
                  </div>
                </div>

                <div className="event-date-range">
                  <div>
                    <Clock3 size={15} />
                    <span>
                      First reported:{" "}
                      {formatDate(selectedEvent.first_reported_at)}
                    </span>
                  </div>
                  <div>
                    <Activity size={15} />
                    <span>
                      Last updated:{" "}
                      {formatDate(selectedEvent.last_updated_at)}
                    </span>
                  </div>
                </div>

                <h3 className="timeline-heading">
                  Coverage timeline
                </h3>

                <div className="event-timeline">
                  {selectedEvent.articles.map((article) => (
                    <div className="timeline-item" key={article.id}>
                      <span className="timeline-dot" />
                      <div className="event-article-item">
                        <span className="event-article-source">
                          {article.source_name}
                          {" · "}
                          {formatDate(article.published_at)}
                        </span>

                        <strong>{article.title}</strong>

                        {article.description && (
                          <p>{article.description}</p>
                        )}

                        <a
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Read original report
                          <ExternalLink size={13} />
                        </a>
                      </div>
                    </div>
                  ))}
                </div>

                <h3 className="timeline-heading">
                  Reporting sources
                </h3>

                <div className="entity-chips">
                  {selectedEvent.sources.map((source) => (
                    <span key={source}>{source}</span>
                  ))}
                </div>
              </>
            ) : (
              <div className="intelligence-empty">
                <Layers3 size={22} />
                <p>Select an event to inspect its coverage.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="intelligence-footer">
        <span>NEXORA INTELLIGENCE PLATFORM</span>
        <span>LIVE DATABASE · CROSS-SOURCE EVENT CLUSTERING</span>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  detail,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  detail: string;
}) {
  return (
    <div className="intelligence-metric">
      <span className="metric-icon">{icon}</span>
      <span className="metric-label">{label}</span>
      <strong>{value}</strong>
      <small>{detail}</small>
    </div>
  );
}
