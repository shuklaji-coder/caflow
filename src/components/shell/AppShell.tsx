"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FolderOpen,
  CalendarCheck2,
  MessageSquare,
  CheckSquare,
  Globe,
  ReceiptIndianRupee,
  CalendarClock,
  ShieldPlus,
  BarChart3,
  Settings,
  Search,
  Bell,
  Plus,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Menu,
  X,
  RotateCcw,
  Compass,
  ArrowLeftRight,
  Sparkles,
  FileText,
  UserPlus,
  Calendar,
  Send,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import { cn, formatDateTime, formatINR } from "@/lib/utils";
import { WelcomeOverlay } from "./WelcomeOverlay";
import { GuidedTourBar } from "./GuidedTourBar";
import { QuickActionsModal } from "./QuickActionsModal";
import { ToastContainer } from "./ToastContainer";
import { Preloader } from "./Preloader";

const NAV_ITEMS = [
  { label: "Overview", href: "/", icon: LayoutDashboard },
  { label: "Client Management", href: "/clients", icon: Users },
  { label: "Document Center", href: "/documents", icon: FolderOpen },
  { label: "Tax & Compliance", href: "/compliance", icon: CalendarCheck2 },
  { label: "WhatsApp Automation", href: "/whatsapp", icon: MessageSquare },
  { label: "Staff & Tasks", href: "/staff", icon: CheckSquare },
  { label: "Client Portal", href: "/portal", icon: Globe },
  { label: "Billing & Payments", href: "/billing", icon: ReceiptIndianRupee },
  { label: "Appointments", href: "/appointments", icon: CalendarClock },
  { label: "Investment & Insurance", href: "/investments", icon: ShieldPlus },
  { label: "Reports & Analytics", href: "/reports", icon: BarChart3 },
  { label: "Settings", href: "/settings", icon: Settings },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    state,
    setQuickAction,
    setGuidedTour,
    reopenWelcome,
    resetDemoData,
    markAllNotificationsRead,
  } = useCAFlow();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [preloaderToken, setPreloaderToken] = useState(0);

  const isPortal = pathname === "/portal";

  const unreadCount = useMemo(() => {
    return state.activities.filter((a) => !state.readNotificationIds.includes(a.id)).length;
  }, [state.activities, state.readNotificationIds]);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const clientHits = state.clients
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.pan.toLowerCase().includes(q) ||
          c.contactPerson.toLowerCase().includes(q)
      )
      .slice(0, 4)
      .map((c) => ({
        id: c.id,
        label: c.name,
        sub: `Client • ${c.clientType} • ${c.pan}`,
        href: `/clients/${c.id}`,
      }));

    const docHits = state.documents
      .filter((d) => d.title.toLowerCase().includes(q) || d.category.toLowerCase().includes(q))
      .slice(0, 3)
      .map((d) => ({
        id: d.id,
        label: d.title,
        sub: `Document • ${d.category} • ${d.status}`,
        href: `/documents`,
      }));

    const invHits = state.invoices
      .filter(
        (i) =>
          i.invoiceNumber.toLowerCase().includes(q) ||
          i.serviceDescription.toLowerCase().includes(q)
      )
      .slice(0, 2)
      .map((i) => ({
        id: i.id,
        label: `${i.invoiceNumber} (${formatINR(i.totalAmount)})`,
        sub: `Invoice • ${i.status}`,
        href: `/billing`,
      }));

    return [...clientHits, ...docHits, ...invHits];
  }, [searchQuery, state.clients, state.documents, state.invoices]);

  const closeMenus = () => {
    setNotifOpen(false);
    setQuickOpen(false);
    setProfileOpen(false);
  };

  const SidebarContent = (
    <div className="flex h-full flex-col bg-navy-900 text-white">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-navy-800 px-4">
        <Link href="/" className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-600 text-xs font-bold tracking-tight text-white">
            CF
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <div className="truncate text-sm font-semibold tracking-wide text-white">CAFLOW</div>
              <div className="truncate text-[10px] font-medium text-navy-300">
                Automate. Organize. Grow.
              </div>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed((c) => !c)}
          className="hidden rounded-md p-1 text-navy-300 hover:bg-navy-800 hover:text-white lg:inline-flex"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>
        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-md p-1 text-navy-300 hover:bg-navy-800 hover:text-white lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-0.5 overflow-y-auto px-2.5 py-3">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors",
                active
                  ? "bg-brand-600 text-white shadow-sm"
                  : "text-navy-200 hover:bg-navy-800 hover:text-white"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-navy-800 p-3">
        <div className={cn("flex items-center gap-2.5 rounded-lg bg-navy-950/60 p-2.5", collapsed && "justify-center p-2")}>
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-600/90 text-xs font-semibold text-white">
            MG
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="truncate text-xs font-semibold text-white">CA. Milind G. Gothal</div>
              <div className="truncate text-[11px] text-navy-300">Gothal &amp; Co. • Administrator</div>
            </div>
          )}
        </div>
        {!collapsed && (
          <div className="mt-2 px-1 text-center text-[10px] text-navy-400">
            Powered by Techlifa Technologies
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-surface-bg text-ink">
      {/* Desktop Sidebar */}
      {!isPortal && (
        <aside
          className={cn(
            "sticky top-0 hidden h-screen shrink-0 transition-all duration-200 lg:block",
            collapsed ? "w-[72px]" : "w-[248px]"
          )}
        >
          {SidebarContent}
        </aside>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && !isPortal && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-navy-950/50" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 w-[256px]">{SidebarContent}</div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-surface-border bg-white px-3 sm:h-16 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            {!isPortal ? (
              <button
                onClick={() => setMobileOpen(true)}
                className="shrink-0 rounded-lg border border-surface-border p-1.5 text-ink-secondary hover:bg-slate-50 lg:hidden"
                aria-label="Open menu"
              >
                <Menu className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex min-w-0 items-center gap-2">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-navy-900 text-xs font-bold text-white">
                  GC
                </div>
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-ink sm:text-sm">Gothal &amp; Co. Portal</div>
                  <div className="hidden truncate text-[11px] text-ink-muted sm:block">Secure Self-Service Workspace</div>
                </div>
              </div>
            )}

            {/* Global Search */}
            {!isPortal && (
              <div className="relative min-w-0 flex-1 max-w-md">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted sm:left-3 sm:h-4 sm:w-4" />
                <input
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setSearchFocused(true)}
                  onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                  placeholder="Search..."
                  className="h-9 w-full rounded-lg border border-surface-border bg-surface-bg pl-8 pr-2.5 text-xs text-ink placeholder:text-ink-muted focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/15 sm:pl-9 sm:pr-3"
                />
                {searchFocused && searchQuery.trim() && (
                  <div className="absolute left-0 right-0 top-11 z-40 rounded-xl border border-surface-border bg-white p-1.5 shadow-elevated">
                    {searchResults.length === 0 ? (
                      <div className="px-3 py-4 text-center text-xs text-ink-muted">
                        No matches found for &ldquo;{searchQuery}&rdquo;
                      </div>
                    ) : (
                      searchResults.map((hit) => (
                        <button
                          key={hit.id}
                          onMouseDown={() => {
                            router.push(hit.href);
                            setSearchQuery("");
                          }}
                          className="flex w-full flex-col rounded-lg px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <span className="text-xs font-semibold text-ink">{hit.label}</span>
                          <span className="text-[11px] text-ink-muted">{hit.sub}</span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* Demo Mode Badge */}
            <button
              onClick={() => setGuidedTour(!state.guidedTourOpen)}
              className="hidden items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 hover:bg-brand-100 md:inline-flex"
              title="Toggle 8-Step Guided Demo Tour"
            >
              <Sparkles className="h-3 w-3" />
              DEMO MODE
            </button>

            {/* Switch between Owner Dashboard & Client Portal */}
            <Link
              href={isPortal ? "/" : "/portal"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-surface-border bg-white px-2.5 py-1.5 text-xs font-medium text-ink hover:bg-slate-50"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-brand-600" />
              <span className="hidden lg:inline">{isPortal ? "Owner Dashboard" : "Client Portal"}</span>
            </Link>

            {/* Quick Actions Dropdown */}
            {!isPortal && (
              <div className="relative">
                <button
                  onClick={() => {
                    const next = !quickOpen;
                    closeMenus();
                    setQuickOpen(next);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-navy-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-navy-800"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span className="hidden md:inline">Quick Actions</span>
                  <ChevronDown className="h-3 w-3 opacity-80" />
                </button>
                {quickOpen && (
                  <div className="absolute right-0 top-11 z-40 w-56 rounded-xl border border-surface-border bg-white p-1.5 shadow-elevated">
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
                      Smart Quick Actions
                    </div>
                    {[
                      { label: "Add New Client", icon: UserPlus, action: "add-client" as const },
                      { label: "Upload Document", icon: FileText, action: "upload-document" as const },
                      { label: "Assign Task", icon: CheckSquare, action: "assign-task" as const },
                      { label: "Generate Invoice", icon: ReceiptIndianRupee, action: "generate-invoice" as const },
                      { label: "Book Appointment", icon: Calendar, action: "book-appointment" as const },
                      { label: "Create Reminder", icon: Send, action: "send-reminder" as const },
                    ].map((qa) => {
                      const QIcon = qa.icon;
                      return (
                        <button
                          key={qa.action}
                          onClick={() => {
                            setQuickOpen(false);
                            setQuickAction(qa.action);
                          }}
                          className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-ink hover:bg-slate-50"
                        >
                          <QIcon className="h-3.5 w-3.5 text-brand-600" />
                          {qa.label}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !notifOpen;
                  closeMenus();
                  setNotifOpen(next);
                }}
                className="relative rounded-lg border border-surface-border bg-white p-2 text-ink-secondary hover:bg-slate-50 hover:text-ink"
                aria-label="Notifications"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-11 z-40 w-80 rounded-xl border border-surface-border bg-white shadow-elevated">
                  <div className="flex items-center justify-between border-b border-surface-border px-4 py-2.5">
                    <span className="text-xs font-semibold text-ink">Practice Activity Alerts</span>
                    <button
                      onClick={markAllNotificationsRead}
                      className="text-[11px] font-medium text-brand-600 hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 divide-y divide-surface-border overflow-y-auto">
                    {state.activities.slice(0, 7).map((act) => (
                      <div key={act.id} className="px-4 py-2.5 hover:bg-slate-50">
                        <div className="text-xs font-medium text-ink">{act.action}</div>
                        <div className="mt-0.5 flex items-center justify-between text-[11px] text-ink-muted">
                          <span>{act.actor}</span>
                          <span>{formatDateTime(act.timestamp)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Help / Demo Tour */}
            <button
              onClick={() => setGuidedTour(true, 0)}
              className="hidden rounded-lg border border-surface-border bg-white p-2 text-ink-secondary hover:bg-slate-50 hover:text-ink sm:inline-flex"
              title="Launch Guided Demo Walkthrough"
              aria-label="Help and Guided Tour"
            >
              <HelpCircle className="h-4 w-4" />
            </button>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  const next = !profileOpen;
                  closeMenus();
                  setProfileOpen(next);
                }}
                className="flex items-center gap-2 rounded-lg border border-surface-border bg-white px-2 py-1 text-left hover:bg-slate-50"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-[11px] font-semibold text-white">
                  MG
                </div>
                <div className="hidden text-left md:block">
                  <div className="text-xs font-semibold leading-tight text-ink">CA Milind</div>
                  <div className="text-[10px] leading-tight text-ink-muted">Gothal &amp; Co.</div>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-11 z-40 w-60 rounded-xl border border-surface-border bg-white p-1.5 shadow-elevated">
                  <div className="border-b border-surface-border px-3 py-2">
                    <div className="text-xs font-semibold text-ink">CA. Milind G. Gothal</div>
                    <div className="text-[11px] text-ink-muted">Managing Partner • Gothal &amp; Co.</div>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setGuidedTour(true, 0);
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink hover:bg-slate-50"
                  >
                    <Compass className="h-3.5 w-3.5 text-brand-600" />
                    8-Step Guided Demo Tour
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      reopenWelcome();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink hover:bg-slate-50"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                    Show Welcome Screen
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setPreloaderToken((t) => t + 1);
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5 text-brand-600" />
                    Replay Intro Preloader
                  </button>
                  <Link
                    href="/settings"
                    onClick={() => setProfileOpen(false)}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs text-ink hover:bg-slate-50"
                  >
                    <Settings className="h-3.5 w-3.5 text-ink-secondary" />
                    Practice Settings
                  </Link>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      resetDemoData();
                    }}
                    className="mt-1 flex w-full items-center gap-2 rounded-lg border-t border-surface-border px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset Demo Data
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className={cn("flex-1 p-3.5 sm:p-6 lg:p-7", !isPortal && "pb-20 lg:pb-7")}>
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      {!isPortal && (
        <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-surface-border bg-white/95 px-1 py-1.5 backdrop-blur-sm lg:hidden">
          {[
            { label: "Overview", href: "/", icon: LayoutDashboard },
            { label: "Clients", href: "/clients", icon: Users },
            { label: "Docs", href: "/documents", icon: FolderOpen },
            { label: "Tasks", href: "/staff", icon: CheckSquare },
          ].map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[10px] font-medium transition-colors",
                  active ? "text-brand-600" : "text-ink-muted hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </Link>
            );
          })}
          <button
            onClick={() => setMobileOpen(true)}
            className="flex flex-col items-center justify-center gap-0.5 rounded-lg py-1 text-[10px] font-medium text-ink-muted hover:text-ink"
          >
            <Menu className="h-4 w-4" />
            <span>Menu</span>
          </button>
        </nav>
      )}

      <Preloader forceShowToken={preloaderToken} />
      <WelcomeOverlay />
      <GuidedTourBar />
      <QuickActionsModal />
      <ToastContainer />
    </div>
  );
}
