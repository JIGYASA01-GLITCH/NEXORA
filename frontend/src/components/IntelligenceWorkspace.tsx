
"use client";

import { useMemo, useState, type FormEvent } from "react";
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

const RESEARCH_API_URL =
  "https://nexora-lvnd.onrender.com/api/v1/research/ask";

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

const trendData = [
  { day: "Mon", ai: 32, finance: 22, science: 14 },
  { day: "Tue", ai: 41, finance: 26, science: 18 },
  { day: "Wed", ai: 37, finance: 31, science: 21 },
  { day: "Thu", ai: 55, finance: 29, science: 24 },
  { day: "Fri", ai: 62, finance: 36, science: 28 },
  { day: "Sat", ai: 71, finance: 32, science: 31 },
  { day: "Sun", ai: 83, finance: 41, science: 35 },
];

const graphNodes = [
  { id: "ai", label: "Artificial Intelligence", x: 300, y: 145, type: "Topic", detail: "A central topic connected to AI infrastructure, cloud computing and semiconductors." },
  { id: "infra", label: "AI Infrastructure", x: 115, y: 65, type: "Industry", detail: "Infrastructure supporting the development and deployment of AI systems." },
  { id: "chips", label: "Semiconductors", x: 490, y: 65, type: "Industry", detail: "Chip manufacturing and accelerator supply chains." },
  { id: "cloud", label: "Cloud Computing", x: 115, y: 245, type: "Technology", detail: "Cloud platforms and compute services related to AI workloads." },
  { id: "energy", label: "Energy Demand", x: 490, y: 245, type: "Related Topic", detail: "Energy requirements associated with data-center expansion." },
  { id: "policy", label: "AI Regulation", x: 300, y: 315, type: "Policy", detail: "Policy and regulatory discussions surrounding artificial intelligence." },
];

const initialSettings = [
  { id: "breaking", title: "Breaking signal alerts", description: "Show alerts for high-intensity emerging signals.", enabled: true },
  { id: "research", title: "Research activity updates", description: "Keep track of research workspace activity.", enabled: true },
  { id: "events", title: "Event cluster updates", description: "Show updates when event coverage expands.", enabled: false },
  { id: "weekly", title: "Weekly intelligence summary", description: "Enable a weekly overview in this demo workspace.", enabled: false },
];

export default function IntelligenceWorkspace({ page }: { page: PageType }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [selectedEvent, setSelectedEvent] = useState(1);
  const [selectedNode, setSelectedNode] = useState("ai");

  const [researchQuery, setResearchQuery] = useState("");
  const [researchResult, setResearchResult] =
    useState<ResearchResult | null>(null);
  const [researchLoading, setResearchLoading] = useState(false);
  const [researchError, setResearchError] = useState("");

  const [settings, setSettings] = useState(initialSettings);
  const [timeframe, setTimeframe] = useState("7 days");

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
  const activeNode = graphNodes.find((node) => node.id === selectedNode) ?? graphNodes[0];

  const handleResearchSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const cleanedQuery = researchQuery.trim();

    if (cleanedQuery.length < 5 || researchLoading) {
      return;
    }

    setResearchLoading(true);
    setResearchError("");
    setResearchResult(null);

    try {
      const response = await fetch(RESEARCH_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: cleanedQuery,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Research request failed. Please try again."
        );
      }

      if (
        !data ||
        !["success", "insufficient_evidence"].includes(data.status) ||
        typeof data.answer !== "string" ||
        !Array.isArray(data.sources)
      ) {
        throw new Error("The research service returned an invalid response.");
      }

      setResearchResult(data as ResearchResult);
    } catch (error) {
      setResearchError(
        error instanceof Error
          ? error.message
          : "Unable to connect to the research service."
      );
    } finally {
      setResearchLoading(false);
    }
  };

  const heading: Record<PageType, { eyebrow: string; title: string; description: string }> = {
    signals: { eyebrow: "REAL-TIME MONITORING", title: "Live Signals", description: "Explore emerging topics, unusual activity and changes in information momentum." },
    events: { eyebrow: "EVENT INTELLIGENCE", title: "Event Intelligence", description: "Explore related coverage as connected event clusters and evolving timelines." },
    research: { eyebrow: "AI RESEARCH ENVIRONMENT", title: "Research Workspace", description: "Investigate complex questions and organize evidence into structured research." },
    "knowledge-graph": { eyebrow: "CONNECTED INTELLIGENCE", title: "Knowledge Graph", description: "Explore relationships between topics, industries, entities and developments." },
    trends: { eyebrow: "SIGNAL ANALYTICS", title: "Trend Analysis", description: "Track topic activity, compare categories and explore illustrative trend patterns." },
    settings: { eyebrow: "WORKSPACE CONFIGURATION", title: "Settings", description: "Manage the preferences available in this local demonstration workspace." },
  };

  const current = heading[page];

  return (
    <div className="intelligence-page">
      <div className="intelligence-heading">
        <div>
          <div className="intelligence-eyebrow">{current.eyebrow}</div>
          <h1>{current.title}</h1>
          <p>{current.description}</p>
        </div>
        <div className="intelligence-demo-label"><span /> DEMO ENVIRONMENT</div>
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
              {["All", "Technology", "Finance", "Science", "World"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="intelligence-panel">
            <div className="intelligence-panel-heading"><div><h2>Signal monitor</h2><p>Ranked by illustrative signal intensity</p></div><span className="panel-live"><i /> SAMPLE DATA</span></div>
            <div className="signal-list">
              {filteredSignals.map((item) => (
                <div className="signal-row" key={item.id}>
                  <div className="signal-icon"><Activity size={18} /></div>
                  <div className="signal-main"><div className="signal-title-row"><h3>{item.title}</h3><span className={`signal-level ${item.level.toLowerCase()}`}>{item.level}</span></div><p>{item.description}</p><div className="signal-meta">{item.category} <span>·</span> {item.sources} sample sources</div></div>
                  <div className="signal-score"><strong>{item.score}</strong><span>INTENSITY</span></div>
                  <div className={`signal-change ${item.change.startsWith("+") ? "positive" : "negative"}`}>{item.change.startsWith("+") ? <ArrowUpRight size={15} /> : <ArrowDownRight size={15} />}{item.change}</div>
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
              {["All", "Technology", "Finance", "Science"].map((item) => <option key={item}>{item}</option>)}
            </select>
          </div>
          <div className="events-workspace">
            <div className="intelligence-panel event-cluster-list">
              <div className="intelligence-panel-heading"><div><h2>Detected clusters</h2><p>Illustrative grouped coverage</p></div><Layers3 size={18} /></div>
              {filteredEvents.map((item) => (
                <button className={`event-cluster ${selectedEvent === item.id ? "selected" : ""}`} key={item.id} onClick={() => setSelectedEvent(item.id)}>
                  <span className="event-cluster-category">{item.category}</span><strong>{item.title}</strong><span className="event-cluster-meta">{item.sources} sample sources <span>·</span> {item.updates} updates</span>
                </button>
              ))}
              {filteredEvents.length === 0 && <EmptyState text="No matching event clusters." />}
            </div>
            <div className="intelligence-panel event-detail">
              <div className="intelligence-panel-heading"><div><span className="event-cluster-category">{selected.category} CLUSTER</span><h2>{selected.title}</h2></div><span className="event-detail-icon"><Layers3 /></span></div>
              <p className="event-description">{selected.description}</p>
              <div className="event-detail-stats"><div><strong>{selected.sources}</strong><span>Sample sources</span></div><div><strong>{selected.updates}</strong><span>Sample updates</span></div></div>
              <h3 className="timeline-heading">Development timeline</h3>
              <div className="event-timeline">{selected.timeline.map((item, index) => <div className="timeline-item" key={item}><span className="timeline-dot" /><div><strong>Development {index + 1}</strong><p>{item}</p></div></div>)}</div>
              <h3 className="timeline-heading">Related entities</h3>
              <div className="entity-chips">{selected.entities.map((entity) => <span key={entity}>{entity}</span>)}</div>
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
        <div className="graph-layout">
          <div className="intelligence-panel graph-panel">
            <div className="intelligence-panel-heading"><div><h2>Topic relationship map</h2><p>Select a node to inspect its connections</p></div><span className="research-preview-tag">SAMPLE GRAPH</span></div>
            <div className="graph-canvas">
              <svg viewBox="0 0 600 380" role="img" aria-label="Illustrative topic relationship network">
                {[[0,1],[0,2],[0,3],[0,4],[0,5],[1,3],[2,4]].map(([a,b]) => <line key={`${a}-${b}`} x1={graphNodes[a].x} y1={graphNodes[a].y} x2={graphNodes[b].x} y2={graphNodes[b].y} className="graph-edge" />)}
                {graphNodes.map((node) => <g key={node.id} onClick={() => setSelectedNode(node.id)} className="graph-node" role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setSelectedNode(node.id); }}>
                  <circle cx={node.x} cy={node.y} r={node.id === "ai" ? 35 : 25} className={selectedNode === node.id ? "graph-node-circle active" : "graph-node-circle"} />
                  <text x={node.x} y={node.y + 49} textAnchor="middle">{node.label}</text>
                </g>)}
              </svg>
            </div>
            <div className="graph-legend"><span><i /> Topic</span><span><i /> Related entity</span><span>Illustrative relationships</span></div>
          </div>
          <div className="intelligence-panel graph-inspector">
            <span className="intelligence-eyebrow">NODE INSPECTOR</span><div className="graph-inspector-icon"><Network /></div><span className="event-cluster-category">{activeNode.type}</span><h2>{activeNode.label}</h2><p>{activeNode.detail}</p>
            <div className="graph-inspector-divider" /><h3>Relationship overview</h3><p>This node is part of an illustrative relationship network. Real relationships require entity extraction and evidence-backed linking.</p>
            <span className="research-preview-tag">DEMO ENTITY</span>
          </div>
        </div>
      )}

      {page === "trends" && (
        <>
          <div className="intelligence-metrics">
            <Metric icon={<TrendingUp />} label="Leading topic" value="AI" detail="Illustrative dataset" />
            <Metric icon={<Activity />} label="Momentum index" value="83" detail="Sample activity score" />
            <Metric icon={<Globe2 />} label="Topics tracked" value="03" detail="Demo categories" />
            <Metric icon={<Clock3 />} label="Time window" value={timeframe === "7 days" ? "7D" : timeframe === "30 days" ? "30D" : "90D"} detail="Selected preview range" />
          </div>
          <div className="intelligence-panel trend-panel">
            <div className="intelligence-panel-heading"><div><h2>Topic activity over time</h2><p>Illustrative relative activity index</p></div><select className="intelligence-select" value={timeframe} onChange={(e) => setTimeframe(e.target.value)}><option>7 days</option><option>30 days</option><option>90 days</option></select></div>
            <div className="trend-chart"><ResponsiveContainer width="100%" height="100%"><AreaChart data={trendData}><defs><linearGradient id="aiGradient" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#35d6e8" stopOpacity={0.3} /><stop offset="95%" stopColor="#35d6e8" stopOpacity={0} /></linearGradient></defs><CartesianGrid stroke="#1e3045" strokeDasharray="3 3" vertical={false} /><XAxis dataKey="day" stroke="#8294aa" tickLine={false} axisLine={false} /><YAxis stroke="#8294aa" tickLine={false} axisLine={false} /><Tooltip contentStyle={{ background: "#0e1726", border: "1px solid #1e3045", borderRadius: 8, color: "#e8f0fb" }} /><Area type="monotone" dataKey="ai" name="AI & Technology" stroke="#35d6e8" fill="url(#aiGradient)" strokeWidth={2.5} /><Area type="monotone" dataKey="finance" name="Finance" stroke="#a78bfa" fill="transparent" strokeWidth={2} /><Area type="monotone" dataKey="science" name="Science" stroke="#43d9a3" fill="transparent" strokeWidth={2} /></AreaChart></ResponsiveContainer></div>
            <div className="trend-legend"><span><i className="cyan-dot" /> AI & Technology</span><span><i className="violet-dot" /> Finance</span><span><i className="green-dot" /> Science</span></div>
          </div>
          <div className="intelligence-panel trend-insights"><h2>Trend observations</h2><div><TrendingUp /><p><strong>AI & Technology</strong><span>Shows the highest illustrative activity index in this sample dataset.</span></p><b>83</b></div><div><Activity /><p><strong>Finance</strong><span>Shows moderate activity with a gradual upward pattern.</span></p><b>41</b></div><div><Globe2 /><p><strong>Science</strong><span>Shows a steady sample activity pattern.</span></p><b>35</b></div></div>
          <p className="intelligence-footnote">All chart values are illustrative and do not represent measured live news activity.</p>
        </>
      )}

      {page === "settings" && (
        <>
          <div className="settings-section">
            <div className="settings-section-heading"><div><Settings2 /><div><h2>Notification preferences</h2><p>Control the alerts shown in this local workspace preview.</p></div></div><span className="research-preview-tag">LOCAL ONLY</span></div>
            <div className="settings-options">
              {settings.map((item) => <div className="settings-option" key={item.id}><div><strong>{item.title}</strong><p>{item.description}</p></div><button type="button" role="switch" aria-checked={item.enabled} aria-label={item.title} className={`settings-switch ${item.enabled ? "enabled" : ""}`} onClick={() => setSettings((prev) => prev.map((setting) => setting.id === item.id ? { ...setting, enabled: !setting.enabled } : setting))}><span /></button></div>)}
            </div>
          </div>
          <div className="settings-section">
            <div className="settings-section-heading"><div><ShieldCheck /><div><h2>Workspace information</h2><p>Current demonstration environment details.</p></div></div></div>
            <div className="settings-info-grid"><div><span>PLATFORM</span><strong>NEXORA</strong></div><div><span>ENVIRONMENT</span><strong>Frontend demo</strong></div><div><span>DATA MODE</span><strong>Illustrative sample data</strong></div><div><span>BACKEND STATUS</span><strong className="settings-not-connected">Not connected</strong></div></div>
          </div>
          <button className="settings-reset" onClick={() => setSettings(initialSettings)}><RefreshCw size={15} /> Reset preview preferences</button>
        </>
      )}
      <div className="intelligence-footer"><span>NEXORA INTELLIGENCE PLATFORM</span><span>Research API connected · Other intelligence panels may use sample data</span></div>
    </div>
  );
}

function Metric({ icon, label, value, detail }: { icon: React.ReactNode; label: string; value: string; detail: string }) {
  return <div className="intelligence-metric"><span className="metric-icon">{icon}</span><span className="metric-label">{label}</span><strong>{value}</strong><small>{detail}</small></div>;
}

function SearchBox({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  return <div className="intelligence-search"><Search size={17} /><input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} /></div>;
}

function EmptyState({ text }: { text: string }) {
  return <div className="intelligence-empty"><Search size={20} /><p>{text}</p></div>;
}
