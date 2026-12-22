"use client";

import {
  Activity,
  ArrowUpRight,
  Bell,
  BrainCircuit,
  ChevronDown,
  ChevronRight,
  Command,
  Compass,
  Globe2,
  Layers3,
  Network,
  Search,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Zap,
  Menu,
  Clock3,
  Radio,
} from "lucide-react";

import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

type DashboardStats = {
  total_articles: number;
  unique_sources: number;
  category_distribution: {
    category: string;
    count: number;
  }[];
  source_distribution: {
    source: string;
    count: number;
  }[];
  latest_published_at: string | null;
  latest_fetched_at: string | null;
};

const STATS_API =
  "https://nexora-lvnd.onrender.com/api/v1/news/stats";

function formatTimestamp(value: string | null) {
  if (!value) return "Unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unavailable";

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      {
        name: "Command Center",
        icon: Command,
        href: "/dashboard",
      },
      {
        name: "Discover",
        icon: Compass,
        href: "/discover",
      },
      {
        name: "Live Signals",
        icon: Radio,
        href: "/signals",
      },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      {
        name: "Event Intelligence",
        icon: Layers3,
        href: "/events",
      },
      {
        name: "Research Workspace",
        icon: BrainCircuit,
        href: "/research",
      },
      {
        name: "Knowledge Graph",
        icon: Network,
        href: "/knowledge-graph",
      },
      {
        name: "Trend Analysis",
        icon: TrendingUp,
        href: "/trends",
      },
    ],
  },
];

export default function Home() {
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");

  useEffect(() => {
    let cancelled = false;

    const fetchStats = async () => {
      try {
        setStatsLoading(true);
        setStatsError("");

        const response = await fetch(STATS_API, {
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(`Stats API failed (${response.status})`);
        }

        const data: DashboardStats = await response.json();

        if (!cancelled) {
          setStats(data);
        }
      } catch (error) {
        console.error("NEXORA dashboard stats error:", error);

        if (!cancelled) {
          setStatsError("Unable to load live statistics");
        }
      } finally {
        if (!cancelled) {
          setStatsLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      cancelled = true;
    };
  }, []);

  const active =
    navigation
      .flatMap((group) => group.items)
      .find((item) => item.href === pathname)?.name ??
    "Command Center";

  const navigateTo = (href: string) => {
    setMobileOpen(false);
    router.push(href);
  };

  const startResearch = () => {
    const trimmedQuery = query.trim();

    if (trimmedQuery) {
      navigateTo(`/research?q=${encodeURIComponent(trimmedQuery)}`);
    } else {
      navigateTo("/research");
    }
  };

  const categoryChartData =
    stats?.category_distribution?.map((item) => ({
      category: item.category || "Uncategorized",
      count: item.count,
    })) ?? [];

  const topCategories = [...categoryChartData]
    .sort((a, b) => b.count - a.count)
    .slice(0, 4);

  const totalArticles = stats?.total_articles ?? 0;

  const getPercentage = (count: number) => {
    if (!totalArticles) return 0;

    return Math.round((count / totalArticles) * 100);
  };

  const latestIngestion = formatTimestamp(
    stats?.latest_fetched_at ?? null
  );

  return (
    <main className="nexora-shell">
      {/* SIDEBAR */}

      <aside
        className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}
      >
        <div className="brand">
          <div className="brand-mark">
            <Command size={21} />
          </div>

          <div>
            <div className="brand-name">
              NEXORA<span>.</span>
            </div>

            <div className="brand-subtitle">
              INTELLIGENCE PLATFORM
            </div>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation"
          >
            ×
          </button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-icon">
            <Activity size={17} />
          </div>

          <div className="workspace-copy">
            <strong>Personal Workspace</strong>
            <span>Research environment</span>
          </div>

          <ChevronDown size={15} />
        </div>

        <div className="nav-groups">
          {navigation.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-label">{group.label}</div>

              {group.items.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    key={item.name}
                    className={`nav-item ${
                      active === item.name ? "nav-active" : ""
                    }`}
                    onClick={() => navigateTo(item.href)}
                  >
                    <Icon size={17} />

                    <span>{item.name}</span>

                    {item.name === "Live Signals" && (
                      <span className="live-dot" />
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="system-status">
            <span className="status-dot" />
            SYSTEM OPERATIONAL
          </div>

          <div className="profile">
            <div className="avatar">N</div>

            <div className="profile-copy">
              <strong>Researcher</strong>
              <span>Free workspace</span>
            </div>

            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <section className="main-area">
        {/* TOPBAR */}

        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              <Menu size={20} />
            </button>

            <div className="breadcrumb">
              Workspace
              <ChevronRight size={14} />
              <strong>{active}</strong>
            </div>
          </div>

          <div className="topbar-actions">
            <div className="system-pill">
              <span className="status-dot" />
              ALL SYSTEMS NORMAL
            </div>

            <button
              className="icon-button"
              aria-label="Search"
              onClick={() => navigateTo("/discover")}
            >
              <Search size={18} />
            </button>

            <button
              className="icon-button notification-button"
              aria-label="Notifications"
              onClick={() => navigateTo("/signals")}
            >
              <Bell size={18} />
              <i />
            </button>
          </div>
        </header>

        {/* DASHBOARD BODY */}

        <div className="dashboard-content">
          {/* PAGE HEADING */}

          <div className="page-heading">
            <div>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                INTELLIGENCE OVERVIEW
              </div>

              <h1>
                Command <span>Center.</span>
              </h1>

              <p>
                Your global intelligence landscape, organized into
                actionable insights.
              </p>
            </div>

            <button
              className="research-button"
              onClick={() => navigateTo("/research")}
            >
              <Sparkles size={16} />
              Start AI Research
              <ArrowUpRight size={15} />
            </button>
          </div>

          {/* STATUS STRIP */}

          <div className="date-strip">
            <Clock3 size={13} />

            LIVE DATABASE

            <span />

            {statsLoading
              ? "FETCHING STATISTICS"
              : statsError
                ? "STATISTICS UNAVAILABLE"
                : "DATABASE CONNECTED"}

            <span />

            LAST INGESTION: {latestIngestion}
          </div>

          {/* METRICS */}

          <section className="metrics-grid">
            <Metric
              icon={<Globe2 />}
              label="Stories Monitored"
              value={
                statsLoading
                  ? "..."
                  : stats
                    ? stats.total_articles.toLocaleString("en-IN")
                    : "—"
              }
              note="Articles in database"
            />

            <Metric
              icon={<Layers3 />}
              label="News Sources"
              value={
                statsLoading
                  ? "..."
                  : stats
                    ? stats.unique_sources.toLocaleString("en-IN")
                    : "—"
              }
              note="Unique publishing sources"
            />

            <Metric
              icon={<Zap />}
              label="News Categories"
              value={
                statsLoading
                  ? "..."
                  : stats
                    ? stats.category_distribution.length.toString()
                    : "—"
              }
              note="Categories represented"
            />

            <Metric
              icon={<ShieldCheck />}
              label="Latest Ingestion"
              value={
                statsLoading
                  ? "..."
                  : stats
                    ? latestIngestion
                    : "—"
              }
              note="Last database fetch"
              compact
            />
          </section>

          {/* PRIMARY GRID */}

          <section className="primary-grid">
            {/* CATEGORY DISTRIBUTION */}

            <div className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-kicker">
                    DATABASE ANALYTICS
                  </div>

                  <h2>Article Distribution</h2>
                </div>

                <span className="live-tag">
                  <i />
                  LIVE DATA
                </span>
              </div>

              <div className="activity-summary">
                <strong>
                  {statsLoading
                    ? "..."
                    : totalArticles.toLocaleString("en-IN")}
                </strong>

                <span className="muted">
                  total articles indexed
                </span>
              </div>

              <div className="chart-wrap">
                {statsLoading ? (
                  <div className="discover-empty">
                    Loading category analytics...
                  </div>
                ) : categoryChartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={categoryChartData}>
                      <defs>
                        <linearGradient
                          id="activityGradient"
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="1"
                        >
                          <stop
                            offset="0%"
                            stopColor="#29d8ed"
                            stopOpacity={0.27}
                          />

                          <stop
                            offset="100%"
                            stopColor="#29d8ed"
                            stopOpacity={0}
                          />
                        </linearGradient>
                      </defs>

                      <XAxis
                        dataKey="category"
                        tick={{
                          fill: "#68778d",
                          fontSize: 10,
                        }}
                        axisLine={false}
                        tickLine={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#101b2b",
                          border: "1px solid #263a51",
                          borderRadius: 9,
                          color: "#fff",
                        }}
                        formatter={(value) => [
                          value,
                          "Articles",
                        ]}
                      />

                      <Area
                        type="monotone"
                        dataKey="count"
                        stroke="#35d6e8"
                        strokeWidth={2}
                        fill="url(#activityGradient)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="discover-empty">
                    {statsError ||
                      "No category distribution data available yet."}
                  </div>
                )}
              </div>

              <div className="chart-footer">
                <span>
                  <i className="legend-dot" />
                  Articles per category
                </span>

                <span>Source: NEXORA database</span>
              </div>
            </div>

            {/* CATEGORY COVERAGE */}

            <div className="panel signal-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-kicker">
                    CONTENT DISTRIBUTION
                  </div>

                  <h2>Category Coverage</h2>
                </div>

                <span className="live-tag">
                  <i />
                  LIVE
                </span>
              </div>

              {statsLoading ? (
                <div className="discover-empty">
                  Loading category data...
                </div>
              ) : topCategories.length > 0 ? (
                <>
                  <div className="signal-highlight">
                    <div className="signal-icon">
                      <BrainCircuit size={20} />
                    </div>

                    <div>
                      <div className="signal-type">
                        TOP CATEGORY
                      </div>

                      <h3>{topCategories[0].category}</h3>

                      <p>
                        {topCategories[0].count.toLocaleString("en-IN")}{" "}
                        articles indexed
                      </p>
                    </div>

                    <div className="signal-score">
                      {getPercentage(topCategories[0].count)}
                      <small>%</small>
                    </div>
                  </div>

                  <div className="signal-list">
                    {topCategories.slice(1).map((category) => (
                      <Signal
                        key={category.category}
                        label={category.category}
                        value={category.count.toLocaleString("en-IN")}
                        width={`${getPercentage(category.count)}%`}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <div className="discover-empty">
                  {statsError ||
                    "Category information is not available yet."}
                </div>
              )}

              <button
                className="text-action"
                onClick={() => navigateTo("/trends")}
              >
                Explore trend analysis
                <ArrowUpRight size={14} />
              </button>
            </div>
          </section>

          {/* SECONDARY GRID */}

          <section className="secondary-grid">
            {/* TRENDING TOPICS */}

            <div className="panel topics-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-kicker">
                    DATABASE BREAKDOWN
                  </div>

                  <h2>Top Categories</h2>
                </div>

                <button
                  className="subtle-action"
                  onClick={() => navigateTo("/trends")}
                >
                  View analysis
                  <ArrowUpRight size={14} />
                </button>
              </div>

              <div className="topic-table">
                <div className="table-header">
                  <span>CATEGORY</span>
                  <span>ARTICLES</span>
                  <span>SHARE</span>
                </div>

                {statsLoading ? (
                  <div className="discover-empty">
                    Loading category data...
                  </div>
                ) : topCategories.length > 0 ? (
                  topCategories.map((category, index) => {
                    const colors = [
                      "cyan",
                      "violet",
                      "blue",
                      "green",
                    ];

                    return (
                      <div
                        className="topic-row"
                        key={category.category}
                      >
                        <div className="topic-name">
                          <span
                            className={`topic-dot ${
                              colors[index % colors.length]
                            }`}
                          />

                          <div>
                            <strong>{category.category}</strong>
                            <small>NEWS CATEGORY</small>
                          </div>
                        </div>

                        <div className="momentum">
                          <div>
                            <i
                              style={{
                                width: `${getPercentage(
                                  category.count
                                )}%`,
                              }}
                            />
                          </div>

                          <small>
                            {category.count.toLocaleString("en-IN")}
                          </small>
                        </div>

                        <div className="topic-change">
                          {getPercentage(category.count)}%
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="discover-empty">
                    {statsError ||
                      "No category data available yet."}
                  </div>
                )}
              </div>
            </div>

            {/* RESEARCH ASSISTANT */}

            <div className="panel research-panel">
              <div className="research-orb">
                <BrainCircuit size={24} />
              </div>

              <div className="panel-kicker">
                YOUR AI RESEARCH ASSISTANT
              </div>

              <h2>
                Go beyond
                <br />
                the headlines.
              </h2>

              <p>
                Connect developments, compare evidence, and
                investigate complex questions with grounded
                AI research.
              </p>

              <div className="research-input">
                <Search size={16} />

                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      startResearch();
                    }
                  }}
                  placeholder="Ask an intelligence question..."
                />

                <button
                  aria-label="Start research"
                  onClick={startResearch}
                >
                  <ArrowUpRight size={17} />
                </button>
              </div>

              <div className="research-foot">
                <span>
                  <ShieldCheck size={13} />
                  Evidence-oriented
                </span>

                <span>
                  <Sparkles size={13} />
                  Multi-agent ready
                </span>
              </div>
            </div>
          </section>

          {/* EVENT INTELLIGENCE */}

          <section className="panel events-panel">
            <div className="panel-heading">
              <div>
                <div className="panel-kicker">
                  INTELLIGENCE DEVELOPMENT
                </div>

                <h2>Event Intelligence</h2>
              </div>

              <button
                className="subtle-action"
                onClick={() => navigateTo("/events")}
              >
                Explore events
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="event-list">
              <div className="discover-empty">
                <div className="signal-icon">
                  <Layers3 size={20} />
                </div>

                <h3>Event clustering is in development</h3>

                <p>
                  NEXORA currently retrieves and indexes news articles.
                  Cross-source event clustering and timeline generation
                  will appear here once implemented.
                </p>
              </div>
            </div>
          </section>

          {/* FOOTER */}

          <footer className="dashboard-footer">
            <div>
              <span className="footer-brand">NEXORA</span>
              INTELLIGENCE PLATFORM
            </div>

            <div>
              BUILDING CLARITY FROM COMPLEXITY
              <span>✳</span>
            </div>

            <div>
              LIVE DATABASE METRICS · EVENT INTELLIGENCE IN DEVELOPMENT
            </div>
          </footer>
        </div>
      </section>
    </main>
  );
}

// ---------------------------------------------
// METRIC CARD COMPONENT
// ---------------------------------------------

function Metric({
  icon,
  label,
  value,
  note,
  compact = false,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  note: string;
  compact?: boolean;
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <div className="metric-icon">{icon}</div>

        <span className="metric-period">LIVE</span>
      </div>

      <div className="metric-label">{label}</div>

      <div className="metric-bottom">
        <strong
          className={compact ? "metric-value-compact" : ""}
          style={
            compact
              ? { fontSize: "15px" }
              : undefined
          }
        >
          {value}
        </strong>
      </div>

      <div className="metric-note">{note}</div>
    </div>
  );
}

// ---------------------------------------------
// SIGNAL COMPONENT
// ---------------------------------------------

function Signal({
  label,
  value,
  width,
}: {
  label: string;
  value: string;
  width: string;
}) {
  return (
    <div className="signal-row">
      <span>{label}</span>

      <div className="signal-track">
        <i style={{ width }} />
      </div>

      <strong>{value}</strong>
    </div>
  );
}