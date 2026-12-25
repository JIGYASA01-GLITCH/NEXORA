
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  ExternalLink,
  Globe2,
  Layers3,
  Newspaper,
  RefreshCw,
  Search,
  TrendingUp,
  Zap,
} from "lucide-react";

const API_URL =
  process.env.NEXT_PUBLIC_SIGNALS_API_URL ??
  "http://127.0.0.1:8000/api/v1/news/signals";

type SignalArticle = {
  title: string;
  url: string;
  source_name: string;
  published_at: string;
};

type Signal = {
  id: string;
  title: string;
  category: string;
  score: number;
  level: "High" | "Medium" | "Low";
  article_count: number;
  source_count: number;
  sources: string[];
  current_mentions: number;
  previous_mentions: number;
  momentum: number | null;
  momentum_label: string;
  description: string;
  articles: SignalArticle[];
};

type SignalsResponse = {
  total_signals: number;
  analysis_window_hours: number;
  comparison_window_hours: number;
  signals: Signal[];
};

function formatDate(value: string) {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getLevelClass(level: string) {
  return level.toLowerCase();
}

export default function SignalIntelligence() {
  const [data, setData] = useState<SignalsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [intensity, setIntensity] = useState("All");
  const [selectedId, setSelectedId] = useState("");

  async function loadSignals() {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}?limit=100`, {
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(`API request failed (${response.status})`);
      }

      const result: SignalsResponse = await response.json();

      setData(result);

      setSelectedId((current) => {
        const exists = result.signals.some(
          (signal) => signal.id === current
        );

        return exists ? current : result.signals[0]?.id ?? "";
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load signal intelligence."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSignals();
  }, []);

  const signals = data?.signals ?? [];

  const categories = useMemo(
    () => ["All", ...new Set(signals.map((signal) => signal.category))],
    [signals]
  );

  const filteredSignals = useMemo(() => {
    return signals.filter((signal) => {
      const searchText = [
        signal.title,
        signal.category,
        signal.description,
        ...signal.sources,
        ...signal.articles.map((article) => article.title),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchText.includes(query.toLowerCase());
      const matchesCategory =
        category === "All" || signal.category === category;
      const matchesIntensity =
        intensity === "All" || signal.level === intensity;

      return matchesSearch && matchesCategory && matchesIntensity;
    });
  }, [signals, query, category, intensity]);

  const selectedSignal =
    filteredSignals.find((signal) => signal.id === selectedId) ??
    filteredSignals[0] ??
    null;

  const highSignals = signals.filter(
    (signal) => signal.level === "High"
  ).length;

  const totalArticles = signals.reduce(
    (sum, signal) => sum + signal.article_count,
    0
  );

  const totalSources = new Set(
    signals.flatMap((signal) => signal.sources)
  ).size;

  return (
    <div className="intelligence-page">
      <div className="intelligence-heading">
        <div>
          <div className="intelligence-eyebrow">
            SIGNAL INTELLIGENCE
          </div>
          <h1>Emerging Signals</h1>
          <p>
            Detect emerging topics through cross-source coverage,
            publication momentum and independent reporting patterns.
          </p>
        </div>

        <button
          className="event-refresh-button"
          onClick={loadSignals}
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
          icon={<Zap />}
          label="Active signals"
          value={loading ? "—" : String(data?.total_signals ?? 0)}
          detail="Detected topics"
        />

        <Metric
          icon={<Activity />}
          label="High intensity"
          value={loading ? "—" : String(highSignals)}
          detail="High scoring signals"
        />

        <Metric
          icon={<Newspaper />}
          label="Tracked articles"
          value={loading ? "—" : String(totalArticles)}
          detail="Supporting evidence"
        />

        <Metric
          icon={<Globe2 />}
          label="Independent sources"
          value={loading ? "—" : String(totalSources)}
          detail="Across all signals"
        />
      </div>

      <div className="intelligence-toolbar">
        <div className="intelligence-search">
          <Search size={17} />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search signals, topics or sources..."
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
          value={intensity}
          onChange={(e) => setIntensity(e.target.value)}
        >
          <option value="All">All intensities</option>
          <option value="High">High intensity</option>
          <option value="Medium">Medium intensity</option>
          <option value="Low">Low intensity</option>
        </select>
      </div>

      {error && (
        <div className="event-error">
          <AlertTriangle size={18} />
          <div>
            <strong>Unable to load signal intelligence</strong>
            <p>{error}</p>
            <button onClick={loadSignals}>Try again</button>
          </div>
        </div>
      )}

      {loading && !data && (
        <div className="event-status">
          <RefreshCw size={22} className="event-spin" />
          <p>Analyzing emerging signals...</p>
        </div>
      )}

      {!loading && !error && (
        <div className="events-workspace signal-workspace">
          <div className="intelligence-panel signal-list">
            <div className="intelligence-panel-heading">
              <div>
                <h2>Detected signals</h2>
                <p>
                  {filteredSignals.length} matching intelligence signals
                </p>
              </div>
              <TrendingUp size={18} />
            </div>

            {filteredSignals.map((signal) => (
              <button
                className={`signal-card ${
                  selectedSignal?.id === signal.id ? "selected" : ""
                }`}
                key={signal.id}
                onClick={() => setSelectedId(signal.id)}
              >
                <div className="signal-card-top">
                  <span className="event-cluster-category">
                    {signal.category}
                  </span>

                  <span
                    className={`signal-level ${getLevelClass(signal.level)}`}
                  >
                    {signal.level}
                  </span>
                </div>

                <strong>{signal.title}</strong>

                <div className="signal-score-row">
                  <span>Signal score</span>
                  <strong>{signal.score}/100</strong>
                </div>

                <div className="signal-score-track">
                  <span style={{ width: `${signal.score}%` }} />
                </div>

                <div className="signal-card-meta">
                  <span>{signal.source_count} sources</span>
                  <span>{signal.article_count} articles</span>
                </div>

                <span className="event-source-preview">
                  {signal.sources.join(" · ")}
                </span>
              </button>
            ))}

            {filteredSignals.length === 0 && (
              <div className="intelligence-empty">
                <Search size={20} />
                <p>No matching signals found.</p>
              </div>
            )}
          </div>

          <div className="intelligence-panel signal-detail">
            {selectedSignal ? (
              <>
                <div className="intelligence-panel-heading">
                  <div>
                    <span className="event-cluster-category">
                      {selectedSignal.category} SIGNAL
                    </span>
                    <h2>{selectedSignal.title}</h2>
                  </div>
                  <span className="event-detail-icon">
                    <Activity />
                  </span>
                </div>

                <div className="signal-detail-score">
                  <div>
                    <span>Signal strength</span>
                    <strong>{selectedSignal.score}/100</strong>
                  </div>
                  <span
                    className={`signal-level ${getLevelClass(
                      selectedSignal.level
                    )}`}
                  >
                    {selectedSignal.level} intensity
                  </span>
                </div>

                <div className="signal-large-track">
                  <span
                    style={{ width: `${selectedSignal.score}%` }}
                  />
                </div>

                <p className="signal-description">
                  {selectedSignal.description}
                </p>

                <div className="signal-detail-stats">
                  <div>
                    <strong>{selectedSignal.source_count}</strong>
                    <span>Independent sources</span>
                  </div>
                  <div>
                    <strong>{selectedSignal.article_count}</strong>
                    <span>Related articles</span>
                  </div>
                  <div>
                    <strong>{selectedSignal.current_mentions}</strong>
                    <span>Recent mentions</span>
                  </div>
                </div>

                <div className="signal-momentum">
                  <div className="signal-momentum-icon">
                    {selectedSignal.momentum === null ? (
                      <Zap size={18} />
                    ) : selectedSignal.momentum >= 0 ? (
                      <ArrowUpRight size={19} />
                    ) : (
                      <ArrowDownRight size={19} />
                    )}
                  </div>

                  <div>
                    <span>Coverage momentum</span>
                    <strong>
                      {selectedSignal.momentum_label}
                    </strong>
                    <small>
                      Compared with the previous 24-hour period
                    </small>
                  </div>
                </div>

                <div className="signal-period-info">
                  <span>
                    Analysis window: {data?.analysis_window_hours ?? 48} hours
                  </span>
                  <span>
                    Comparison: {data?.comparison_window_hours ?? 24} hours
                  </span>
                </div>

                <h3 className="timeline-heading">
                  Supporting evidence
                </h3>

                <div className="event-timeline">
                  {selectedSignal.articles.map((article, index) => (
                    <div
                      className="timeline-item"
                      key={`${article.url}-${index}`}
                    >
                      <span className="timeline-dot" />

                      <div className="event-article-item">
                        <span className="event-article-source">
                          {article.source_name}
                          {" · "}
                          {formatDate(article.published_at)}
                        </span>

                        <strong>{article.title}</strong>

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
                  {selectedSignal.sources.map((source) => (
                    <span key={source}>{source}</span>
                  ))}
                </div>
              </>
            ) : (
              <div className="intelligence-empty">
                <Layers3 size={22} />
                <p>Select a signal to inspect its evidence.</p>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="intelligence-footer">
        <span>NEXORA INTELLIGENCE PLATFORM</span>
        <span>LIVE DATABASE · CROSS-SOURCE SIGNAL DETECTION</span>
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
