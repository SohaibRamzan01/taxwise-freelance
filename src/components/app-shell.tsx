"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { LayoutDashboard, ReceiptText, ArrowDownLeft, FileText, Users, Calculator, Settings, ShieldCheck, LogOut, Menu, X, LockKeyhole, ChartColumn, PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { setSidebarCollapsed } from "@/lib/theme";
import { ThemeToggle } from "./theme-toggle";
import { Brand } from "./brand";
import { NotificationBell } from "./notification-bell";
import { GlobalSearch } from "./global-search";
import { api } from "./domain/common";

const navigation = [
  { href: "/dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { href: "/expenses", label: "Expenses", Icon: ReceiptText },
  { href: "/income", label: "Income", Icon: ArrowDownLeft },
  { href: "/invoices", label: "Invoices", Icon: FileText },
  { href: "/clients", label: "Clients", Icon: Users },
  { href: "/tax-estimator", label: "Tax Estimator", Icon: Calculator },
  { href: "/reports", label: "Reports", Icon: ChartColumn },
  { href: "/settings", label: "Settings", Icon: Settings },
];

function subscribeSidebar(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-sidebar"] });
  return () => observer.disconnect();
}

export function AppShell({ user, children }: { user: { name: string; role: "USER" | "ADMIN" }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  // The data-sidebar attribute (set before paint from storage) is the single source of truth.
  const collapsed = useSyncExternalStore(subscribeSidebar, () => document.documentElement.dataset.sidebar === "collapsed", () => false);
  const toggleSidebar = () => setSidebarCollapsed(!collapsed);
  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "b" || event.shiftKey || event.altKey) return;
      if (target?.closest("input, textarea, select, [contenteditable='true']") || document.querySelector("dialog[open]")) return;
      event.preventDefault(); setSidebarCollapsed(document.documentElement.dataset.sidebar !== "collapsed");
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const links = user.role === "ADMIN" ? [...navigation, { href: "/admin", label: "Admin", Icon: ShieldCheck }] : navigation;
  const current = pathname.startsWith("/estimated-payments") ? "Estimated payments" : links.find(link => pathname.startsWith(link.href))?.label ?? "Workspace";
  async function logout() {
    setPending(true); setError("");
    try {
      await api("/api/auth/logout", "POST");
      router.replace("/login"); router.refresh();
    } catch { setError("Couldn’t log out. Please try again."); }
    finally { setPending(false); }
  }
  return <div className="app-layout"><a className="skip-link" href="#main-content">Skip to content</a><aside id="workspace-navigation" className={`sidebar${open ? " open" : ""}`}><Brand /><div className="nav-label">Your workspace</div><nav aria-label="Workspace">{links.map(({ href, label, Icon }) => <Link href={href} key={href} className={pathname.startsWith(href) ? "active" : ""} aria-current={pathname.startsWith(href) ? "page" : undefined} onClick={() => setOpen(false)} data-tooltip={label}><Icon size={18} aria-hidden="true" /><span className="nav-text">{label}</span></Link>)}</nav><div className="sidebar-bottom"><div className="profile" data-tooltip={user.name}><span className="avatar" aria-hidden="true">{user.name.charAt(0).toUpperCase()}</span><div className="profile-text"><div className="profile-name">{user.name}</div><div className="profile-role">{user.role === "ADMIN" ? "Administrator" : "Independent professional"}</div></div></div><button className="signout" disabled={pending} onClick={logout} data-tooltip="Log out"><LogOut size={16} aria-hidden="true" /><span className="nav-text">{pending ? "Logging out…" : "Log out"}</span></button>{error && <p className="error-message" role="alert">{error}</p>}</div></aside><div className="workspace"><header className="workspace-header"><div className="header-start"><button type="button" className="icon-button sidebar-toggle" onClick={toggleSidebar} aria-controls="workspace-navigation" aria-expanded={!collapsed} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} title={`${collapsed ? "Expand" : "Collapse"} sidebar (Ctrl+B)`}>{collapsed ? <PanelLeftOpen size={19} aria-hidden="true" /> : <PanelLeftClose size={19} aria-hidden="true" />}</button><span className="desktop-label">Workspace <span style={{ padding: "0 12px", color: "var(--ink-3)" }}>/</span> <strong style={{ color: "var(--ink)" }}>{current}</strong></span><button className="mobile-menu" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls="workspace-navigation" aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X size={20} /> : <Menu size={20} />}<strong>TaxWise</strong></button></div><GlobalSearch /><NotificationBell /><ThemeToggle /><span className="privacy-label" style={{ display: "flex", gap: 7, alignItems: "center" }}><LockKeyhole size={13} /> Your private workspace</span></header><main id="main-content" className="workspace-main"><div key={pathname} className="workspace-content-fade">{children}</div></main></div></div>;
}
