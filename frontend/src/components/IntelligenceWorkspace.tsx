"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Activity, ArrowUpRight, ArrowDownRight, Search,
  Clock3, Globe2, Radio, Layers3, BrainCircuit,
  Network, TrendingUp, ShieldCheck, Sparkles,
  Send, ChevronRight, Settings2, RefreshCw, AlertTriangle
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis,
  Tooltip, CartesianGrid
} from "recharts";

type PageType =
  | "signals"
  | "events"
  | "research"
  | "knowledge-graph"
  | "trends"
  | "settings";

const API_BASE_URL = "https://nexora-lvnd.onrender.com/api/v1";
const RESEARCH_API_URL = `${API_BASE_URL}/research/ask`;
const GRAPH_API_URL = `${API_BASE_URL}/knowledge-graph?days=30&limit=100`;
const TRENDS_API_URL = (days: number) => `${API_BASE_URL}/trends?days=${days}`;

type ResearchSource = {
  reference: string;
  article_id: string;
  title: string;
  source_name: string;
  url: string;
  published_at: string | null;
  relevance_score: number;
};

type ResearchResult = {
  status: "success" | "insufficient_evidence";
  query: string;
  answer: string;
  sources: ResearchSource[];
  source_count: number;
};

type GraphArticle = {
  id: string;
  title: string;
  url: string;
  source: string | null;
};

type GraphNode = {
  id: string;
  label: string;
  type: string;
  mentions: number;
  articles: GraphArticle[];
};

type GraphEdge = {
  id: string;
  source: string;
  target: string;
  weight: number;
  articles: GraphArticle[];
};

type GraphResponse = {
  analysis: {
    days: number;
    articles_analyzed: number;
    total_entities: number;
    total_relationships: number;
    extraction_method: string;
  };
  nodes: GraphNode[];
  edges: GraphEdge[];
};

type TrendPoint = {
  date: string;
  label: string;
  total: number;
  [key: string]: string | number;
};

type TrendResponse = {
  analysis: {
    days: number;
    granularity: string;
    total_articles: number;
    categories_tracked: number;
    leading_category: string | null;
    date_from: string;
    date_to: string;
  };
  categories: { name: string; article_count: number }[];
  series: TrendPoint[];
};

const signals = [
  { id: 1, title: "AI Infrastructure Expansion", category: "Technology", score: 94, change: "+28.4%", sources: 28, level: "High", description: "Growing coverage around AI compute infrastructure, data centers and accelerator demand." },
  { id: 2, title: "Semiconductor Supply Chain", category: "Technology", score: 86, change: "+19.2%", sources: 21, level: "High", description: "Increased reporting around chip manufacturing, capacity and global supply chains." },
  { id: 3, title: "Global Monetary Policy", category: "Finance", score: 78, change: "+12.6%", sources: 17, level: "Medium", description: "Policy expectations and central-bank commentary are attracting attention." },
  { id: 4, title: "Climate Technology", category: "Science", score: 69, change: "+8.1%", sources: 13, level: "Medium", description: "Coverage of clean energy investment and climate technology developments." },
  { id: 5, title: "Digital Trade Regulation", category: "World", score: 57, change: "-2.4%", sources: 9, level: "Low", description: "Policy discussions around cross-border digital services and regulation." },
];

const eventItems = [
  {
    id: 1, category: "Technology", title: "AI infrastructure investment accelerates",
    description: "Multiple reports point towards growing investment in compute capacity, data centers and AI infrastructure.",
    sources: 18, updates: 7, time: "Recently updated",
    entities: ["AI Infrastructure", "Semiconductors", "Cloud Computing"],
    timeline: ["Initial reports on infrastructure expansion", "Additional coverage on compute demand", "Further reporting on investment activity"]
  },
  {
    id: 2, category: "Finance", title: "Central bank policy outlook draws attention",
    description: "Coverage focuses on inflation expectations, interest-rate outlook and monetary policy signals.",
    sources: 14, updates: 5, time: "Recently updated",
    entities: ["Central Banks", "Inflation", "Interest Rates"],
    timeline: ["Policy commentary reported", "Market outlook coverage expands", "Analyst perspectives published"]
  },
  {
    id: 3, category: "Science", title: "Clean energy innovation gains coverage",
    description: "A cluster of reports discusses energy storage, renewable technologies and investment.",
    sources: 11, updates: 4, time: "Earlier today",
    entities: ["Clean Energy", "Energy Storage", "Climate Technology"],
    timeline: ["New technology developments reported", "Industry responses published", "Investment perspectives emerge"]
  },
];

const initialSettings = [
  { id: "breaking", title: "Breaking signal alerts", description: "Show alerts for high-intensity emerging signals.", enabled: true },
  { id: "research", title: "Research activity updates", description: "Keep track of research workspace activity.", enabled: true },
  { id: "events", title: "Event cluster updates", description: "Show updates when event coverage expands.", enabled: false },
  { id: "weekly", title: "Weekly intelligence summary", description: "Enable a weekly overview in this demo workspace.", enabled: false },
];

const chartColors = ["#35d6e8", "#a78bfa", "#43d9a3", "#f5b85c"];

export default function IntelligenceWorkspace({ page }: { page: PageType }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(1);
  const [selectedNode, setSelectedNode] = useState("");

  const [researchQuery, setResearchQuery] = useState("");
  const [researchResult, setResearchResult] = useState<ResearchResult | null>(null);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState("");

  const [settings, setSettings] = useState(initialSettings);
  const [timeframe, setTimeframe] = useState("7 days");

  const [graphData, setGraphData] = useState<GraphResponse | null>(null);
  const [graphLoading, setGraphLoading] = useState(false);
  const [graphError, setGraphError] = useState("");
  const [graphRetry, setGraphRetry] = useState(0);

  const [trendData, setTrendData] = useState<TrendResponse | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [trendError, setTrendError] = useState("");
  const [trendRetry, setTrendRetry] = useState(0);

  const filteredSignals = useMemo(() => signals.filter((item) => {
    const matchesQuery = `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    return matchesQuery && matchesCategory;
  }), [query, category]);

  const filteredEvents = useMemo(() => eventItems.filter((item) => {
    const matchesQuery = `${item.title} ${item.description}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === "All" || item.category === category;
    return matchesQuery && matchesCategory;
  }), [query, category]);

  const selected = eventItems.find((item) => item.id === selectedEvent) ?? eventItems[0];
  const activeNode = graphData?.nodes.find((node) => node.id === selectedNode) ?? graphData?.nodes[0] ?? null;
  const activeNodeEdges = activeNode
    ? graphData?.edges.filter((edge) => edge.source === activeNode.id || edge.target === activeNode.id) ?? []
    : [];
  const trendDays = Number.parseInt(timeframe, 10);

  useEffect(() => {
    if (page !== "knowledge-graph") return;

    const controller = new AbortController();

    const loadGraph = async () => {
      setGraphLoading(true);
      setGraphError("");

      try {
        const response = await fetch(GRAPH_API_URL, {
          signal: controller.signal,
          cache: "no-store"
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(typeof data.detail === "string" ? data.detail : "Knowledge Graph request failed.");
        }

        if (!data || !Array.isArray(data.nodes) || !Array.isArray(data.edges) || !data.analysis) {
          throw new Error("Knowledge Graph API returned an invalid response.");
        }

        setGraphData(data as GraphResponse);
        setSelectedNode((current) =>
          data.nodes.some((node: GraphNode) => node.id === current)
            ? current
            : (data.nodes[0]?.id ?? "")
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setGraphError(error instanceof Error ? error.message : "Unable to load the Knowledge Graph.");
      } finally {
        if (!controller.signal.aborted) setGraphLoading(false);
      }
    };

    loadGraph();
    return () => controller.abort();
  }, [page, graphRetry]);

  useEffect(() => {
    if (page !== "trends") return;

    const controller = new AbortController();

    const loadTrends = async () => {
      setTrendLoading(true);
      setTrendError("");

      try {
        const response = await fetch(TRENDS_API_URL(trendDays), {
          signal: controller.signal,
          cache: "no-store"
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(typeof data.detail === "string" ? data.detail : "Trend Analysis request failed.");
        }

        if (!data || !data.analysis || !Array.isArray(data.categories) || !Array.isArray(data.series)) {
          throw new Error("Trend API returned an invalid response.");
        }

        setTrendData(data as TrendResponse);
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
        setTrendError(error instanceof Error ? error.message : "Unable to load trend data.");
      } finally {
        if (!controller.signal.aborted) setTrendLoading(false);
      }
    };

    loadTrends();
    return () => controller.abort();
  }, [page, trendDays, trendRetry]);

  const handleResearchSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const cleanedQuery = researchQuery.trim();

    if (cleanedQuery.length < 5 || researchLoading) return;

    setResearchLoading(true);
    setResearchError("");
    setResearchResult(null);

    try {
      const response = await fetch(RESEARCH_API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: cleanedQuery }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(typeof data.detail === "string" ? data.detail : "Research request failed. Please try again.");
      }

      if (!data || !["success", "insufficient_evidence"].includes(data.status) || typeof data.answer !== "string" || !Array.isArray(data.sources)) {
        throw new Error("The research service returned an invalid response.");
      }

      setResearchResult(data as ResearchResult);
    } catch (error) {
      setResearchError(error instanceof Error ? error.message : "Unable to connect to the research service.");
    } finally {
      setResearchLoading(false);
    }
  };

  const heading: Record<PageType, { eyebrow: string; title: string; description: string }> = {
    signals: { eyebrow: "REAL-TIME MONITORING", title: "Live Signals", description: "Explore emerging topics, unusual activity and changes in information momentum." },
    events: { eyebrow: "EVENT INTELLIGENCE", title: "Event Intelligence", description: "Explore related coverage as connected event clusters and evolving timelines." },
    research: { eyebrow: "AI RESEARCH ENVIRONMENT", title: "Research Workspace", description: "Investigate complex questions and organize evidence into structured research." },
    "knowledge-graph": { eyebrow: "CONNECTED INTELLIGENCE", title: "Knowledge Graph", description: "Explore entities and co-occurrence relationships extracted from NEXORA news articles." },
    trends: { eyebrow: "SIGNAL ANALYTICS", title: "Trend Analysis", description: "Track real article volume across categories and compare activity over time." },
    settings: { eyebrow: "WORKSPACE CONFIGURATION", title: "Settings", description: "Manage the preferences available in this local demonstration workspace." },
  };

  const current = heading[page];
  const topTrendCategories = trendData?.categories.slice(0, 4) ?? [];
    return (
    <div className="intelligence-page">
      <div className="intelligence-heading">
        <div>
          <div className="intelligence-eyebrow">{current.eyebrow}</div>
          <h1>{current.title}</h1>
          <p>{current.description}</p>
        </div>
        <div className="intelligence-demo-label"><span /> NEXORA WORKSPACE</div>
      </div>

      {page === "signals" && (
        <>
          <div className="intelligence-metrics">
            <Metric icon={<Radio />} label="Tracked signals" value="05" detail="Illustrative dataset" />
            <Metric icon={<Activity />} label="High intensity" value="02" detail="Sample signal scores" />
            <Metric icon={<Globe2 />} label="Categories" value="04" detail="Across sample topics" />
            <Metric icon={<TrendingUp />} label="Top momentum" value="+28.4%" detail="AI infrastructure" />
          </div>

          <div className="intelligence-toolbar">
            <SearchBox value={query} onChange={setQuery} placeholder="Search signals..." />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="intelligence-select">
              {["All", "Technology", "Finance", "Science", "World"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="intelligence-panel">
            <div className="intelligence-panel-heading">
              <div><h2>Signal monitor</h2><p>Ranked by illustrative signal intensity</p></div>
              <span className="panel-live"><i /> SAMPLE DATA</span>
            </div>

            <div className="signal-list">
              {filteredSignals.map((item) => (
                <div className="signal-row" key={item.id}>
                  <div className="signal-icon"><Activity size={18} /></div>
                  <div className="signal-main">
                    <div className="signal-title-row">
                      <h3>{item.title}</h3>
                      <span className={`signal-level ${item.level.toLowerCase()}`}>{item.level}</span>
                    </div>
                    <p>{item.description}</p>
                    <div className="signal-meta">{item.category} <span>·</span> {item.sources} sample sources</div>
                  </div>
                  <div className="signal-score">
                    <strong>{item.score}</strong>
                    <span>INTENSITY</span>
                  </div>
                  <div className={`signal-change ${item.change.startsWith("+") ? "positive" : "negative"}`}>
                    {item.change.startsWith("+") ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}
                    {item.change}
                  </div>
                </div>
              ))}
              {filteredSignals.length === 0 && <EmptyState text="No signals match your search." />}
            </div>
          </div>
        </>
      )}

      {page === "events" && (
        <>
          <div className="intelligence-toolbar">
            <SearchBox value={query} onChange={setQuery} placeholder="Search event clusters..." />
            <select value={category} onChange={(e) => setCategory(e.target.value)} className="intelligence-select">
              {["All", "Technology", "Finance", "Science"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>

          <div className="events-workspace">
            <div className="intelligence-panel event-cluster-list">
              <div className="intelligence-panel-heading">
                <div><h2>Detected clusters</h2><p>Illustrative grouped coverage</p></div>
                <Layers3 size={18} />
              </div>

              {filteredEvents.map((item) => (
                <button
                  className={`event-cluster ${selectedEvent === item.id ? "selected" : ""}`}
                  key={item.id}
                  onClick={() => setSelectedEvent(item.id)}
                >
                  <span className="event-cluster-category">{item.category}</span>
                  <strong>{item.title}</strong>
                  <span className="event-cluster-meta">
                    {item.sources} sample sources <span>·</span> {item.updates} updates
                  </span>
                </button>
              ))}
              {filteredEvents.length === 0 && <EmptyState text="No matching event clusters." />}
            </div>

            <div className="intelligence-panel event-detail">
              <div className="intelligence-panel-heading">
                <div>
                  <span className="event-cluster-category">{selected.category} CLUSTER</span>
                  <h2>{selected.title}</h2>
                </div>
                <span className="event-detail-icon"><Layers3 /></span>
              </div>

              <p className="event-description">{selected.description}</p>

              <div className="event-detail-stats">
                <div><strong>{selected.sources}</strong><span>Sample sources</span></div>
                <div><strong>{selected.updates}</strong><span>Sample updates</span></div>
              </div>

              <h3 className="timeline-heading">Development timeline</h3>
              <div className="event-timeline">
                {selected.timeline.map((item, index) => (
                  <div className="timeline-item" key={item}>
                    <span className="timeline-dot" />
                    <div><strong>Development {index + 1}</strong><p>{item}</p></div>
                  </div>
                ))}
              </div>

              <h3 className="timeline-heading">Related entities</h3>
              <div className="entity-chips">
                {selected.entities.map((entity) => <span key={entity}>{entity}</span>)}
              </div>
            </div>
          </div>
        </>
      )}

      {page === "research" && (
        <>
          <div className="research-intro">
            <div className="research-intro-icon"><BrainCircuit size={24} /></div>
            <div>
              <h2>Start an intelligence investigation</h2>
              <p>Ask a question and generate an evidence-grounded research report from NEXORA's news database.</p>
            </div>
          </div>

          <form className="research-input-panel" onSubmit={handleResearchSubmit}>
            <label htmlFor="research-question">RESEARCH QUESTION</label>
            <textarea
              id="research-question"
              value={researchQuery}
              onChange={(e) => setResearchQuery(e.target.value)}
              placeholder="Example: What are the major developments shaping global AI infrastructure?"
              rows={4}
              maxLength={1000}
              disabled={researchLoading}
            />

            <div className="research-input-footer">
              <span><ShieldCheck size={14} /> Evidence-grounded AI research</span>
              <button
                type="submit"
                disabled={!researchQuery.trim() || researchQuery.trim().length < 5 || researchLoading}
              >
                {researchLoading ? (
                  <>
                    <RefreshCw size={15} className="research-spinner" />
                    Investigating...
                  </>
                ) : (
                  <>
                    <Send size={15} />
                    Generate research
                  </>
                )}
              </button>
            </div>
          </form>

          {researchError && (
            <div className="research-note research-error">
              <AlertTriangle size={16} />
              <span>{researchError}</span>
            </div>
          )}

          {researchLoading && (
            <div className="intelligence-panel research-report">
              <div className="research-loading">
                <RefreshCw size={22} className="research-spinner" />
                <div>
                  <h3>Investigating your question</h3>
                  <p>Retrieving relevant articles and generating an evidence-grounded report. This may take a few moments.</p>
                </div>
              </div>
            </div>
          )}

          {researchResult && !researchLoading && (
            <div className="intelligence-panel research-report">
              <div className="intelligence-panel-heading">
                <div>
                  <span className="intelligence-eyebrow">AI RESEARCH REPORT</span>
                  <h2>{researchResult.query}</h2>
                </div>
                <span className="research-preview-tag">
                  {researchResult.status === "success" ? "GENERATED" : "LIMITED EVIDENCE"}
                </span>
              </div>

              {researchResult.status === "success" ? (
                <>
                  <div className="research-report-section">
                    <h3><Sparkles size={17} /> Research findings</h3>
                    <div className="research-answer">{researchResult.answer}</div>
                  </div>

                  <div className="research-report-section">
                    <h3><Globe2 size={17} /> Retrieved evidence</h3>
                    <p>{researchResult.source_count} relevant articles retrieved from the NEXORA database.</p>

                    <div className="research-sources">
                      {researchResult.sources.map((source) => (
                        <div className="research-source" key={source.article_id}>
                          <div className="research-source-heading">
                            <span>{source.reference}</span>
                            <span>{source.source_name}</span>
                          </div>
                          <h4>{source.title}</h4>
                          <div className="research-source-meta">
                            <span>
                              {source.published_at
                                ? new Date(source.published_at).toLocaleDateString("en-IN")
                                : "Publication date unavailable"}
                            </span>
                            <span>Relevance: {source.relevance_score}</span>
                          </div>
                          <a href={source.url} target="_blank" rel="noopener noreferrer">
                            Read original article <ArrowUpRight size={14} />
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="research-note">
                    <ShieldCheck size={16} />
                    Reports are generated using retrieved database articles. Verify important claims against the original sources.
                  </div>
                </>
              ) : (
                <div className="research-note">
                  <AlertTriangle size={16} />
                  {researchResult.answer}
                </div>
              )}
            </div>
          )}

          {!researchResult && !researchLoading && !researchError && (
            <div className="research-suggestions">
              <span>EXAMPLE QUESTIONS</span>
              {[
                "How is AI infrastructure evolving?",
                "What factors are shaping semiconductor supply chains?",
                "How are central banks responding to inflation?",
              ].map((q) => (
                <button key={q} type="button" onClick={() => setResearchQuery(q)}>
                  {q}<ChevronRight size={15} />
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {page === "knowledge-graph" && (
        <>
          <div className="intelligence-metrics">
            <Metric
              icon={<Globe2 />}
              label="Articles analyzed"
              value={graphData?.analysis.articles_analyzed.toLocaleString("en-IN") ?? "—"}
              detail="News database"
            />
            <Metric
              icon={<Network />}
              label="Entities detected"
              value={graphData?.analysis.total_entities.toLocaleString("en-IN") ?? "—"}
              detail="Curated entity extraction"
            />
            <Metric
              icon={<Activity />}
              label="Relationships"
              value={graphData?.analysis.total_relationships.toLocaleString("en-IN") ?? "—"}
              detail="Article co-occurrence"
            />
            <Metric icon={<Clock3 />} label="Analysis window" value="30D" detail="Recent articles" />
          </div>

          {graphError && (
            <div className="research-note research-error">
              <AlertTriangle size={16} />
              <span>{graphError}</span>
              <button type="button" onClick={() => setGraphRetry((value) => value + 1)}>Retry</button>
            </div>
          )}

          {graphLoading && (
            <div className="intelligence-panel">
              <div className="research-loading">
                <RefreshCw size={22} className="research-spinner" />
                <div>
                  <h3>Building the knowledge graph</h3>
                  <p>Loading extracted entities, relationships and supporting articles.</p>
                </div>
              </div>
            </div>
          )}

          {!graphLoading && !graphError && graphData && graphData.nodes.length === 0 && (
            <div className="intelligence-panel">
              <EmptyState text="No entities were found in the selected article window." />
            </div>
          )}

          {!graphLoading && graphData && graphData.nodes.length > 0 && (
            <div className="graph-layout">
              <div className="intelligence-panel graph-panel">
                <div className="intelligence-panel-heading">
                  <div>
                    <h2>Entity relationship map</h2>
                    <p>Select an entity to inspect its article connections</p>
                  </div>
                  <span className="research-preview-tag">LIVE DATABASE</span>
                </div>

                <div className="graph-canvas">
                  <svg viewBox="0 0 600 390" role="img" aria-label="Knowledge graph of entities extracted from news articles">
                    {graphData.edges.map((edge) => {
                      const sourceIndex = graphData.nodes.findIndex((node) => node.id === edge.source);
                      const targetIndex = graphData.nodes.findIndex((node) => node.id === edge.target);

                      if (sourceIndex < 0 || targetIndex < 0) return null;

                      const angleA = (2 * Math.PI * sourceIndex) / graphData.nodes.length - Math.PI / 2;
                      const angleB = (2 * Math.PI * targetIndex) / graphData.nodes.length - Math.PI / 2;
                      const x1 = 300 + 145 * Math.cos(angleA);
                      const y1 = 185 + 135 * Math.sin(angleA);
                      const x2 = 300 + 145 * Math.cos(angleB);
                      const y2 = 185 + 135 * Math.sin(angleB);
                      const highlighted = activeNode && (edge.source === activeNode.id || edge.target === activeNode.id);

                      return (
                        <line
                          key={edge.id}
                          x1={x1}
                          y1={y1}
                          x2={x2}
                          y2={y2}
                          className={highlighted ? "graph-edge graph-edge-active" : "graph-edge"}
                          strokeWidth={Math.min(1.5 + edge.weight, 5)}
                        />
                      );
                    })}

                    {graphData.nodes.map((node, index) => {
                      const angle = (2 * Math.PI * index) / graphData.nodes.length - Math.PI / 2;
                      const x = 300 + 145 * Math.cos(angle);
                      const y = 185 + 135 * Math.sin(angle);
                      const isActive = activeNode?.id === node.id;

                      return (
                        <g
                          key={node.id}
                          onClick={() => setSelectedNode(node.id)}
                          className="graph-node"
                          role="button"
                          tabIndex={0}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") setSelectedNode(node.id);
                          }}
                        >
                          <circle
                            cx={x}
                            cy={y}
                            r={isActive ? 27 : 21}
                            className={isActive ? "graph-node-circle active" : "graph-node-circle"}
                          />
                          <text x={x} y={y + 39} textAnchor="middle">
                            {node.label.length > 19 ? `${node.label.slice(0, 17)}…` : node.label}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                <div className="graph-legend">
                  <span><i /> Entity node</span>
                  <span><i /> Co-occurrence relationship</span>
                  <span>{graphData.analysis.extraction_method.replaceAll("_", " ")}</span>
                </div>
              </div>

              <div className="intelligence-panel graph-inspector">
                <span className="intelligence-eyebrow">ENTITY INSPECTOR</span>
                <div className="graph-inspector-icon"><Network /></div>

                {activeNode ? (
                  <>
                    <span className="event-cluster-category">{activeNode.type}</span>
                    <h2>{activeNode.label}</h2>
                    <p>
                      Mentioned in {activeNode.mentions} article{activeNode.mentions === 1 ? "" : "s"} in the analyzed window.
                    </p>

                    <div className="graph-inspector-divider" />
                    <h3>Connected entities ({activeNodeEdges.length})</h3>

                    <div className="entity-chips">
                      {activeNodeEdges.map((edge) => {
                        const otherId = edge.source === activeNode.id ? edge.target : edge.source;
                        const other = graphData.nodes.find((node) => node.id === otherId);

                        return other ? (
                          <button type="button" key={edge.id} onClick={() => setSelectedNode(other.id)}>
                            {other.label} · {edge.weight}
                          </button>
                        ) : null;
                      })}
                      {activeNodeEdges.length === 0 && <span>No linked entities in this window.</span>}
                    </div>

                    <div className="graph-inspector-divider" />
                    <h3>Supporting articles</h3>

                    <div className="graph-evidence-list">
                      {activeNode.articles.slice(0, 5).map((article) => (
                        <a
                          className="graph-evidence-item"
                          href={article.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          key={article.id}
                        >
                          <strong>{article.title}</strong>
                          <span>{article.source || "News source"} <ArrowUpRight size={13} /></span>
                        </a>
                      ))}
                      {activeNode.articles.length === 0 && (
                        <p>No supporting article records were returned for this entity.</p>
                      )}
                    </div>
                  </>
                ) : (
                  <p>Select an entity to inspect it.</p>
                )}
              </div>
            </div>
          )}
        </>
      )}
            {page === "trends" && (
        <>
          <div className="intelligence-metrics">
            <Metric
              icon={<TrendingUp />}
              label="Leading category"
              value={trendData?.analysis.leading_category ?? "—"}
              detail="By article volume"
            />
            <Metric
              icon={<Activity />}
              label="Articles analyzed"
              value={trendData?.analysis.total_articles.toLocaleString("en-IN") ?? "—"}
              detail="Selected time window"
            />
            <Metric
              icon={<Globe2 />}
              label="Categories tracked"
              value={trendData?.analysis.categories_tracked.toString() ?? "—"}
              detail="News categories"
            />
            <Metric
              icon={<Clock3 />}
              label="Time window"
              value={`${trendDays}D`}
              detail={trendData?.analysis.granularity === "week" ? "Weekly aggregation" : "Daily aggregation"}
            />
          </div>

          <div className="intelligence-panel trend-panel">
            <div className="intelligence-panel-heading">
              <div>
                <h2>Article activity over time</h2>
                <p>News article counts grouped by category</p>
              </div>

              <select
                className="intelligence-select"
                value={timeframe}
                onChange={(e) => setTimeframe(e.target.value)}
              >
                <option>7 days</option>
                <option>30 days</option>
                <option>90 days</option>
              </select>
            </div>

            {trendError && (
              <div className="research-note research-error">
                <AlertTriangle size={16} />
                <span>{trendError}</span>
                <button type="button" onClick={() => setTrendRetry((value) => value + 1)}>
                  Retry
                </button>
              </div>
            )}

            {trendLoading && (
              <div className="research-loading">
                <RefreshCw size={22} className="research-spinner" />
                <div>
                  <h3>Loading trend data</h3>
                  <p>Aggregating articles from the NEXORA database.</p>
                </div>
              </div>
            )}

            {!trendLoading && !trendError && trendData && (
              <>
                <div className="trend-chart">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData.series}>
                      <defs>
                        <linearGradient id="trendGradient0" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={chartColors[0]} stopOpacity={0.28} />
                          <stop offset="95%" stopColor={chartColors[0]} stopOpacity={0} />
                        </linearGradient>
                      </defs>

                      <CartesianGrid
                        stroke="#1e3045"
                        strokeDasharray="3 3"
                        vertical={false}
                      />

                      <XAxis
                        dataKey="label"
                        stroke="#8294aa"
                        tickLine={false}
                        axisLine={false}
                        minTickGap={20}
                      />

                      <YAxis
                        stroke="#8294aa"
                        tickLine={false}
                        axisLine={false}
                        allowDecimals={false}
                      />

                      <Tooltip
                        contentStyle={{
                          background: "#0e1726",
                          border: "1px solid #1e3045",
                          borderRadius: 8,
                          color: "#e8f0fb"
                        }}
                      />

                      {topTrendCategories.map((item, index) => (
                        <Area
                          key={item.name}
                          type="monotone"
                          dataKey={item.name}
                          name={item.name}
                          stroke={chartColors[index % chartColors.length]}
                          fill={index === 0 ? "url(#trendGradient0)" : "transparent"}
                          strokeWidth={2.2}
                        />
                      ))}
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="trend-legend">
                  {topTrendCategories.map((item, index) => (
                    <span key={item.name}>
                      <i style={{ background: chartColors[index % chartColors.length] }} />
                      {item.name}
                    </span>
                  ))}
                </div>

                <div className="trend-date-range">
                  Data window: {trendData.analysis.date_from} to {trendData.analysis.date_to}
                  {" · "}{trendData.analysis.granularity} buckets
                </div>
              </>
            )}
          </div>

          {!trendLoading && trendData && (
            <div className="intelligence-panel trend-insights">
              <h2>Category breakdown</h2>

              {trendData.categories.map((item, index) => (
                <div key={item.name}>
                  {index === 0 ? <TrendingUp /> : <Activity />}
                  <p>
                    <strong>{item.name}</strong>
                    <span>{item.article_count.toLocaleString("en-IN")} articles in this period</span>
                  </p>
                  <b>{item.article_count.toLocaleString("en-IN")}</b>
                </div>
              ))}

              {trendData.categories.length === 0 && (
                <EmptyState text="No category activity is available for this period." />
              )}
            </div>
          )}

          <p className="intelligence-footnote">
            Trend values represent article counts returned by the NEXORA backend,
            not a predictive momentum score.
          </p>
        </>
      )}

      {page === "settings" && (
        <>
          <div className="settings-section">
            <div className="settings-section-heading">
              <div>
                <Settings2 />
                <div>
                  <h2>Notification preferences</h2>
                  <p>Control the alerts shown in this local workspace preview.</p>
                </div>
              </div>
              <span className="research-preview-tag">LOCAL ONLY</span>
            </div>

            <div className="settings-options">
              {settings.map((item) => (
                <div className="settings-option" key={item.id}>
                  <div>
                    <strong>{item.title}</strong>
                    <p>{item.description}</p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    aria-label={item.title}
                    className={`settings-switch ${item.enabled ? "enabled" : ""}`}
                    onClick={() =>
                      setSettings((prev) =>
                        prev.map((setting) =>
                          setting.id === item.id
                            ? { ...setting, enabled: !setting.enabled }
                            : setting
                        )
                      )
                    }
                  >
                    <span />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="settings-section">
            <div className="settings-section-heading">
              <div>
                <ShieldCheck />
                <div>
                  <h2>Workspace information</h2>
                  <p>Current environment details.</p>
                </div>
              </div>
            </div>

            <div className="settings-info-grid">
              <div><span>PLATFORM</span><strong>NEXORA</strong></div>
              <div><span>ENVIRONMENT</span><strong>Connected frontend</strong></div>
              <div><span>DATA MODE</span><strong>Mixed: live + preview</strong></div>
              <div><span>BACKEND STATUS</span><strong>Research, graph & trends APIs</strong></div>
            </div>
          </div>

          <button
            className="settings-reset"
            onClick={() => setSettings(initialSettings)}
          >
            <RefreshCw size={15} /> Reset preview preferences
          </button>
        </>
      )}

      <div className="intelligence-footer">
        <span>NEXORA INTELLIGENCE PLATFORM</span>
        <span>
          Research, Knowledge Graph & Trends APIs connected · Signals and Events use sample data
        </span>
      </div>
    </div>
  );
}

function Metric({
  icon,
  label,
  value,
  detail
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

function SearchBox({
  value,
  onChange,
  placeholder
}: {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <div className="intelligence-search">
      <Search size={17} />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
      />
    </div>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="intelligence-empty">
      <Search size={20} />
      <p>{text}</p>
    </div>
  );
}