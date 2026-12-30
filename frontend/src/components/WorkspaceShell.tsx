
"use client";

import { useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";

import {
  Activity,
  Bell,
  BrainCircuit,
  Bookmark,
  ChevronDown,
  ChevronRight,
  Command,
  Compass,
  Layers3,
  Menu,
  Network,
  Radio,
  Search,
  Settings,
  TrendingUp,
  X,
} from "lucide-react";

const navigation = [
  {
    label: "OVERVIEW",
    items: [
      { name: "Command Center", href: "/dashboard", icon: Command },
      { name: "Discover", href: "/discover", icon: Compass },
      { name: "Live Signals", href: "/signals", icon: Radio },
    ],
  },
  {
    label: "INTELLIGENCE",
    items: [
      { name: "Event Intelligence", href: "/events", icon: Layers3 },
      { name: "Research Workspace", href: "/research", icon: BrainCircuit },
      { name: "Knowledge Graph", href: "/knowledge-graph", icon: Network },
      { name: "Trend Analysis", href: "/trends", icon: TrendingUp },
    ],
  },
  {
    label: "PERSONAL LIBRARY",
    items: [
      { name: "Saved Stories", href: "/saved", icon: Bookmark },
      { name: "Settings", href: "/settings", icon: Settings },
    ],
  },
];

export default function WorkspaceShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);


  const active =
    navigation.flatMap((group) => group.items)
      .find((item) => item.href === pathname)?.name ?? "Command Center";

  const navigateTo = (href: string) => {
    setMobileOpen(false);
    router.push(href);
  };

  return (
    <main className="nexora-shell">
      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-mark"><Command size={21} /></div>
          <div>
            <div className="brand-name">NEXORA<span>.</span></div>
            <div className="brand-subtitle">INTELLIGENCE PLATFORM</div>
          </div>
          <button className="mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close navigation">
            <X size={19} />
          </button>
        </div>

        <div className="workspace-switch">
          <div className="workspace-icon"><Activity size={17} /></div>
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
                    key={item.href}
                    className={`nav-item ${active === item.name ? "nav-active" : ""}`}
                    onClick={() => navigateTo(item.href)}
                  >
                    <Icon size={17} />
                    <span>{item.name}</span>
                    {item.name === "Live Signals" && <span className="live-dot" />}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="sidebar-bottom">
          <div className="system-status"><span className="status-dot" /> SYSTEM OPERATIONAL</div>
          <div className="profile">
            <div className="avatar">N</div>
            <div className="profile-copy"><strong>Researcher</strong><span>Free workspace</span></div>
            <ChevronDown size={15} />
          </div>
        </div>
      </aside>

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="mobile-menu" onClick={() => setMobileOpen(true)} aria-label="Open navigation">
              <Menu size={20} />
            </button>
            <div className="breadcrumb">
              Workspace <ChevronRight size={14} /> <strong>{active}</strong>
            </div>
          </div>
          <div className="topbar-actions">
            <div className="system-pill"><span className="status-dot" /> ALL SYSTEMS NORMAL</div>
            <button className="icon-button" aria-label="Search" onClick={() => navigateTo("/discover")}><Search size={18} /></button>
            <button className="icon-button notification-button" aria-label="Notifications" onClick={() => navigateTo("/signals")}><Bell size={18} /><i /></button>
          </div>
        </header>
        {children}
      </section>
    </main>
  );
}

