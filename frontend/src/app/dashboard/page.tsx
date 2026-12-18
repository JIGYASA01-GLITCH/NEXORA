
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

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

// ---------------------------------------------
// DASHBOARD DATA
// ---------------------------------------------

const activityData = [
  { time: "08 AM", value: 32 },
  { time: "09 AM", value: 48 },
  { time: "10 AM", value: 39 },
  { time: "11 AM", value: 67 },
  { time: "12 PM", value: 52 },
  { time: "01 PM", value: 83 },
  { time: "02 PM", value: 61 },
  { time: "03 PM", value: 96 },
  { time: "04 PM", value: 73 },
  { time: "05 PM", value: 108 },
];

const topics = [
  {
    name: "Artificial Intelligence",
    category: "TECHNOLOGY",
    score: 94,
    change: "+28.4%",
    color: "cyan",
  },
  {
    name: "Global Economy",
    category: "FINANCE",
    score: 82,
    change: "+16.2%",
    color: "violet",
  },
  {
    name: "Semiconductor Industry",
    category: "TECHNOLOGY",
    score: 76,
    change: "+12.8%",
    color: "blue",
  },
  {
    name: "Climate Policy",
    category: "WORLD",
    score: 64,
    change: "+8.6%",
    color: "green",
  },
];

const events = [
  {
    category: "TECHNOLOGY",
    title: "AI infrastructure investment accelerates globally",
    description:
      "Multiple developments around compute capacity and AI infrastructure.",
    time: "12 min ago",
    sources: 18,
    color: "cyan",
  },
  {
    category: "FINANCE",
    title: "Central bank policy signals attract market attention",
    description:
      "Policy developments and their potential economic implications.",
    time: "34 min ago",
    sources: 12,
    color: "violet",
  },
  {
    category: "WORLD",
    title: "International climate negotiations continue",
    description:
      "New diplomatic developments emerge across multiple regions.",
    time: "1 hr ago",
    sources: 9,
    color: "green",
  },
];

// ---------------------------------------------
// SIDEBAR NAVIGATION
// ---------------------------------------------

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

// ---------------------------------------------
// MAIN DASHBOARD
// ---------------------------------------------

export default function Home() {
  const pathname = usePathname();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);

  const active =
    navigation
      .flatMap((group) => group.items)
      .find((item) => item.href === pathname)?.name ??
    "Command Center";

  // Central navigation function
  const navigateTo = (href: string) => {
    setMobileOpen(false);
    router.push(href);
  };

  // Open research workspace with the entered question
  const startResearch = () => {
    const trimmedQuery = query.trim();

    if (trimmedQuery) {
      navigateTo(`/research?q=${encodeURIComponent(trimmedQuery)}`);
    } else {
      navigateTo("/research");
    }
  };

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
                actionable signals.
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
            LIVE MONITORING
            <span />
            DEMONSTRATION DATA
            <span />
            NEXORA PREVIEW
          </div>

          {/* METRICS */}

          <section className="metrics-grid">
            <Metric
              icon={<Globe2 />}
              label="Stories Monitored"
              value="12,840"
              change="+12.8%"
              note="vs previous period"
            />

            <Metric
              icon={<Layers3 />}
              label="Active Events"
              value="284"
              change="+8.2%"
              note="vs previous period"
            />

            <Metric
              icon={<Zap />}
              label="Emerging Signals"
              value="36"
              change="+18.6%"
              note="vs previous period"
            />

            <Metric
              icon={<ShieldCheck />}
              label="Evidence Coverage"
              value="87.4%"
              change="+4.3%"
              note="vs previous period"
            />
          </section>

          {/* PRIMARY GRID */}

          <section className="primary-grid">

            {/* ACTIVITY CHART */}

            <div className="panel activity-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-kicker">
                    GLOBAL COVERAGE
                  </div>
                  <h2>Intelligence Activity</h2>
                </div>

                <button className="period-button">
                  Last 24 hours
                  <ChevronDown size={14} />
                </button>
              </div>

              <div className="activity-summary">
                <strong>2,481</strong>

                <span className="positive">
                  <ArrowUpRight size={14} />
                  14.6%
                </span>

                <span className="muted">
                  signals processed
                </span>
              </div>

              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activityData}>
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
                      dataKey="time"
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
                    />

                    <Area
                      type="monotone"
                      dataKey="value"
                      stroke="#35d6e8"
                      strokeWidth={2}
                      fill="url(#activityGradient)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="chart-footer">
                <span>
                  <i className="legend-dot" />
                  Intelligence signals
                </span>

                <span>Illustrative preview</span>
              </div>
            </div>

            {/* EMERGING SIGNALS */}

            <div className="panel signal-panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-kicker">
                    REAL-TIME DISCOVERY
                  </div>
                  <h2>Emerging Signals</h2>
                </div>

                <span className="live-tag">
                  <i />
                  LIVE
                </span>
              </div>

              <div className="signal-highlight">
                <div className="signal-icon">
                  <BrainCircuit size={20} />
                </div>

                <div>
                  <div className="signal-type">
                    HIGH MOMENTUM TOPIC
                  </div>
                  <h3>AI Infrastructure</h3>
                  <p>Increasing cross-source coverage</p>
                </div>

                <div className="signal-score">
                  94
                  <small>/100</small>
                </div>
              </div>

              <div className="signal-list">
                <Signal
                  label="Semiconductor demand"
                  value="82"
                  width="82%"
                />

                <Signal
                  label="Monetary policy"
                  value="74"
                  width="74%"
                />

                <Signal
                  label="Climate innovation"
                  value="68"
                  width="68%"
                />
              </div>

              <button
                className="text-action"
                onClick={() => navigateTo("/trends")}
              >
                Explore signal intelligence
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
                    TOPIC INTELLIGENCE
                  </div>
                  <h2>Trending Topics</h2>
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
                  <span>TOPIC</span>
                  <span>MOMENTUM</span>
                  <span>CHANGE</span>
                </div>

                {topics.map((topic) => (
                  <div className="topic-row" key={topic.name}>
                    <div className="topic-name">
                      <span
                        className={`topic-dot ${topic.color}`}
                      />

                      <div>
                        <strong>{topic.name}</strong>
                        <small>{topic.category}</small>
                      </div>
                    </div>

                    <div className="momentum">
                      <div>
                        <i
                          style={{
                            width: `${topic.score}%`,
                          }}
                        />
                      </div>

                      <small>{topic.score}</small>
                    </div>

                    <div className="topic-change">
                      {topic.change}
                    </div>
                  </div>
                ))}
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
                  DEVELOPMENT TRACKER
                </div>
                <h2>Event Intelligence</h2>
              </div>

              <button
                className="subtle-action"
                onClick={() => navigateTo("/events")}
              >
                Explore all events
                <ArrowUpRight size={14} />
              </button>
            </div>

            <div className="event-list">
              {events.map((event) => (
                <article
                  className="event-row"
                  key={event.title}
                >
                  <div
                    className={`event-marker ${event.color}`}
                  >
                    <span />
                  </div>

                  <div className="event-copy">
                    <div className="event-meta">
                      <span>{event.category}</span>
                      <i />
                      {event.time}
                    </div>

                    <h3>{event.title}</h3>
                    <p>{event.description}</p>
                  </div>

                  <div className="event-sources">
                    <strong>{event.sources}</strong>
                    <span>sources</span>
                  </div>

                  <button
                    className="event-open"
                    aria-label="Open event intelligence"
                    onClick={() => navigateTo("/events")}
                  >
                    <ArrowUpRight size={17} />
                  </button>
                </article>
              ))}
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
              PREVIEW ENVIRONMENT · SAMPLE DATA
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
  change,
  note,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  change: string;
  note: string;
}) {
  return (
    <div className="metric-card">
      <div className="metric-top">
        <div className="metric-icon">{icon}</div>
        <span className="metric-period">24H</span>
      </div>

      <div className="metric-label">{label}</div>

      <div className="metric-bottom">
        <strong>{value}</strong>

        <span className="metric-change">
          <ArrowUpRight size={13} />
          {change}
        </span>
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
