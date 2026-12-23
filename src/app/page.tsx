"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Users,
  UserCheck,
  FileWarning,
  CalendarClock,
  CheckCircle2,
  IndianRupee,
  Sparkles,
  ArrowUpRight,
  Send,
  Plus,
  CheckSquare,
  Calendar as CalendarIcon,
  FileText,
  Clock,
  TrendingUp,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  statusToVariant,
} from "@/components/ui/Primitives";
import {
  CLIENT_GROWTH_DATA,
  MONTHLY_REVENUE_DATA,
  SERVICE_DISTRIBUTION_DATA,
} from "@/data/seed";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { ComplianceRecord } from "@/types/caflow";

export default function OwnerDashboardPage() {
  const router = useRouter();
  const {
    state,
    kpis,
    setQuickAction,
    sendDemoWhatsApp,
    updateCompliance,
    updateDocumentStatus,
  } = useCAFlow();

  const [selectedCalDay, setSelectedCalDay] = useState<number>(24);

  const pendingDocs = useMemo(
    () => state.documents.filter((d) => d.status === "Pending" || d.status === "Rejected"),
    [state.documents]
  );

  const activeCompliances = useMemo(
    () =>
      [...state.compliances]
        .filter((c) => c.status !== "Completed")
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [state.compliances]
  );

  const unpaidInvoices = useMemo(
    () => state.invoices.filter((i) => i.status === "Unpaid" || i.status === "Overdue"),
    [state.invoices]
  );

  const staffPerf = useMemo(() => {
    return state.staff.map((member) => {
      const assigned = state.tasks.filter((t) => t.assignedStaffId === member.id);
      const completed = assigned.filter((t) => t.status === "Completed").length;
      const open = assigned.filter((t) => t.status !== "Completed").length;
      return { ...member, total: assigned.length, completed, open };
    });
  }, [state.staff, state.tasks]);

  // Dec 2026 calendar days (1..31), Dec 1, 2026 is Tuesday (index 2 in Sun-Sat)
  const decDays = Array.from({ length: 31 }, (_, i) => i + 1);
  const complianceByDay = useMemo(() => {
    const map: Record<number, ComplianceRecord[]> = {};
    state.compliances.forEach((c) => {
      if (c.dueDate.startsWith("2026-12-")) {
        const day = Number(c.dueDate.slice(8, 10));
        if (!map[day]) map[day] = [];
        map[day].push(c);
      }
    });
    return map;
  }, [state.compliances]);

  const kpiCards = [
    {
      label: "Total Clients",
      value: kpis.totalClients.toLocaleString("en-IN"),
      sub: "+27 this month",
      icon: Users,
      accent: "text-navy-900 bg-navy-50",
      href: "/clients",
    },
    {
      label: "Active Clients",
      value: kpis.activeClients.toLocaleString("en-IN"),
      sub: "87.0% active retainer base",
      icon: UserCheck,
      accent: "text-emerald-700 bg-emerald-50",
      href: "/clients",
    },
    {
      label: "Pending Documents",
      value: kpis.pendingDocuments.toLocaleString("en-IN"),
      sub: `${pendingDocs.length} priority portal requests`,
      icon: FileWarning,
      accent: "text-amber-700 bg-amber-50",
      href: "/documents",
    },
    {
      label: "Upcoming Deadlines",
      value: kpis.upcomingDeadlines.toLocaleString("en-IN"),
      sub: "Editable demo schedule",
      icon: CalendarClock,
      accent: "text-brand-700 bg-brand-50",
      href: "/compliance",
    },
    {
      label: "Pending Tasks",
      value: kpis.pendingTasks.toLocaleString("en-IN"),
      sub: `Across ${state.staff.length} team members`,
      icon: CheckCircle2,
      accent: "text-navy-800 bg-slate-100",
      href: "/staff",
    },
    {
      label: "Outstanding Payments",
      value: formatINR(kpis.outstandingPayments),
      sub: `${unpaidInvoices.length} open / overdue invoices`,
      icon: IndianRupee,
      accent: "text-rose-700 bg-rose-50",
      href: "/billing",
    },
  ];

  const handleInsightReminder = (type: "Document Pending Reminder" | "Compliance Deadline Reminder" | "Payment Reminder") => {
    const targetClient = state.clients[0];
    sendDemoWhatsApp({
      clientId: targetClient?.id || "cli-1",
      templateType: type,
      recipientPhone: targetClient?.phone || "+91 98220 41001",
      body: `Namaste ${targetClient?.name || "Client"},\n\nAutomated CAFlow batch follow-up (${type}) triggered by CA. Milind Gothal.\n\nRegards,\nGothal & Co.`,
      triggeredBy: "CAFlow Insights",
    });
  };

  return (
    <div className="space-y-6">
      {/* Executive Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Good Morning, CA Milind
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            Here&apos;s what&apos;s happening at Gothal &amp; Co. today.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setQuickAction("send-reminder")}>
            <Send className="h-3.5 w-3.5 text-brand-600" />
            Send Reminder
          </Button>
          <Button variant="outline" size="sm" onClick={() => setQuickAction("assign-task")}>
            <CheckSquare className="h-3.5 w-3.5 text-brand-600" />
            Assign Task
          </Button>
          <Button size="sm" onClick={() => setQuickAction("add-client")}>
            <Plus className="h-3.5 w-3.5" />
            Add Client
          </Button>
        </div>
      </div>

      {/* 6 KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link key={card.label} href={card.href} className="group">
              <Card className="h-full p-4 hover:border-brand-300 hover:shadow-elevated">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-ink-muted">{card.label}</span>
                  <div className={`flex h-8 w-8 items-center justify-center rounded-lg ${card.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="tabular-nums mt-2.5 text-2xl font-semibold tracking-tight text-ink">
                  {card.value}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] text-ink-muted">
                  <span className="truncate">{card.sub}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100 text-brand-600" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* CAFlow Smart Insights */}
      <Card className="border-navy-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border bg-navy-50/50 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-white">
              <Sparkles className="h-3.5 w-3.5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-navy-900">CAFlow Insights</h2>
              <p className="text-[11px] text-ink-muted">
                Automated priority signals — take action in one click
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => router.push("/reports")}>
              View All
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleInsightReminder("Document Pending Reminder")}
            >
              <Send className="h-3.5 w-3.5 text-brand-600" />
              Send Reminder
            </Button>
            <Button variant="outline" size="sm" onClick={() => setQuickAction("assign-task")}>
              Assign Task
            </Button>
            <Button size="sm" onClick={() => setQuickAction("add-client")}>
              Add Client
            </Button>
          </div>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col justify-between rounded-lg border border-surface-border bg-surface-bg/70 p-3.5">
            <div>
              <Badge variant="warning">Documents</Badge>
              <p className="mt-2 text-xs font-semibold text-ink">
                18 clients have pending documents ({pendingDocs.length} priority portal items).
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Link href="/documents" className="text-[11px] font-semibold text-brand-600 hover:underline">
                View All →
              </Link>
              <button
                onClick={() => handleInsightReminder("Document Pending Reminder")}
                className="text-[11px] font-medium text-ink-secondary hover:text-ink"
              >
                Send Reminder
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-surface-border bg-surface-bg/70 p-3.5">
            <div>
              <Badge variant="danger">Compliance</Badge>
              <p className="mt-2 text-xs font-semibold text-ink">
                5 compliance deadlines are approaching within 7 days.
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Link href="/compliance" className="text-[11px] font-semibold text-brand-600 hover:underline">
                View All →
              </Link>
              <button
                onClick={() => handleInsightReminder("Compliance Deadline Reminder")}
                className="text-[11px] font-medium text-ink-secondary hover:text-ink"
              >
                Send Reminder
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-surface-border bg-surface-bg/70 p-3.5">
            <div>
              <Badge variant="blue">Receivables</Badge>
              <p className="mt-2 text-xs font-semibold text-ink">
                {unpaidInvoices.length} payment follow-ups are due ({formatINR(kpis.outstandingPayments)}).
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Link href="/billing" className="text-[11px] font-semibold text-brand-600 hover:underline">
                View All →
              </Link>
              <button
                onClick={() => handleInsightReminder("Payment Reminder")}
                className="text-[11px] font-medium text-ink-secondary hover:text-ink"
              >
                Send Reminder
              </button>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-lg border border-surface-border bg-surface-bg/70 p-3.5">
            <div>
              <Badge variant="navy">Team Capacity</Badge>
              <p className="mt-2 text-xs font-semibold text-ink">
                {kpis.pendingTasks} tasks are awaiting staff completion across 4 accountants.
              </p>
            </div>
            <div className="mt-3 flex items-center justify-between">
              <Link href="/staff" className="text-[11px] font-semibold text-brand-600 hover:underline">
                View All →
              </Link>
              <button
                onClick={() => setQuickAction("assign-task")}
                className="text-[11px] font-medium text-ink-secondary hover:text-ink"
              >
                Assign Task
              </button>
            </div>
          </div>
        </div>
      </Card>

      {/* Primary Charts Row */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Monthly Revenue Chart */}
        <Card className="lg:col-span-5">
          <CardHeader
            title="Monthly Revenue & Collections"
            subtitle="Billed fees vs collected (₹ in Lakhs — Demo)"
            action={
              <Badge variant="success">
                <TrendingUp className="h-3 w-3" /> +14.2% QoQ
              </Badge>
            }
          />
          <div className="h-[260px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_REVENUE_DATA} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B778C" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip
                  formatter={(value: number) => formatINR(value)}
                  contentStyle={{ borderRadius: 10, borderColor: "#E2E8F0", fontSize: 12 }}
                />
                <Bar dataKey="billed" name="Billed" fill="#102A43" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Client Growth Chart */}
        <Card className="lg:col-span-4">
          <CardHeader
            title="Client Growth Trend"
            subtitle="Cumulative practice portfolio (Jul–Dec)"
            action={<Badge variant="navy">{kpis.totalClients} total</Badge>}
          />
          <div className="h-[260px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CLIENT_GROWTH_DATA}>
                <defs>
                  <linearGradient id="clientGrowthFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis
                  domain={[1100, 1260]}
                  tick={{ fontSize: 11, fill: "#6B778C" }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E2E8F0", fontSize: 12 }} />
                <Area
                  type="monotone"
                  dataKey="totalClients"
                  name="Total Clients"
                  stroke="#2563EB"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#clientGrowthFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Service Distribution Chart */}
        <Card className="lg:col-span-3">
          <CardHeader title="Service Mix" subtitle="Active client retainers" />
          <div className="p-4">
            <div className="h-[145px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={SERVICE_DISTRIBUTION_DATA}
                    dataKey="clients"
                    nameKey="name"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={2}
                  >
                    {SERVICE_DISTRIBUTION_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: "#E2E8F0", fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-2 space-y-1.5">
              {SERVICE_DISTRIBUTION_DATA.map((svc) => (
                <div key={svc.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: svc.color }} />
                    <span className="text-ink-secondary">{svc.name}</span>
                  </div>
                  <span className="tabular-nums font-semibold text-ink">{svc.clients}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* Compliance Calendar + Upcoming Deadlines + Pending Document Requests */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Compliance Calendar */}
        <Card className="lg:col-span-4">
          <CardHeader
            title="Compliance Calendar"
            subtitle="December 2026 (Demo Schedule)"
            action={
              <Link href="/compliance" className="text-xs font-medium text-brand-600 hover:underline">
                Full Calendar
              </Link>
            }
          />
          <div className="p-4">
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-semibold text-ink-muted">
              {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                <div key={d} className="py-1">
                  {d}
                </div>
              ))}
            </div>
            <div className="mt-1 grid grid-cols-7 gap-1 text-center text-xs">
              <div />
              <div />
              {decDays.map((day) => {
                const items = complianceByDay[day] || [];
                const isSelected = selectedCalDay === day;
                const hasOverdue = items.some((i) => i.status === "Overdue");
                return (
                  <button
                    key={day}
                    onClick={() => setSelectedCalDay(day)}
                    className={`relative flex h-8 flex-col items-center justify-center rounded-lg text-xs transition-colors ${
                      isSelected
                        ? "bg-navy-900 font-semibold text-white"
                        : items.length > 0
                        ? "bg-brand-50 font-semibold text-brand-700 hover:bg-brand-100"
                        : "text-ink-secondary hover:bg-slate-100"
                    }`}
                  >
                    <span className="tabular-nums">{day}</span>
                    {items.length > 0 && (
                      <span
                        className={`mt-0.5 h-1 w-1 rounded-full ${
                          isSelected ? "bg-white" : hasOverdue ? "bg-rose-600" : "bg-brand-600"
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="mt-3 rounded-lg border border-surface-border bg-surface-bg p-3">
              <div className="flex items-center gap-1.5 text-[11px] font-semibold text-ink">
                <CalendarIcon className="h-3.5 w-3.5 text-brand-600" />
                Dec {selectedCalDay}, 2026 Deadlines
              </div>
              {(complianceByDay[selectedCalDay] || []).length === 0 ? (
                <p className="mt-1 text-[11px] text-ink-muted">No demo deadlines scheduled for this date.</p>
              ) : (
                <div className="mt-2 space-y-1.5">
                  {complianceByDay[selectedCalDay].map((item) => {
                    const client = state.clients.find((c) => c.id === item.clientId);
                    return (
                      <div key={item.id} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="truncate font-medium text-ink">
                          {client?.name.split(" ")[0]} — {item.title}
                        </span>
                        <Badge variant={statusToVariant(item.status)}>{item.status}</Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Upcoming Deadlines */}
        <Card className="lg:col-span-4">
          <CardHeader
            title="Upcoming Deadlines"
            subtitle={`${activeCompliances.length} active compliance filings`}
            action={
              <Link href="/compliance" className="text-xs font-medium text-brand-600 hover:underline">
                View All
              </Link>
            }
          />
          <div className="divide-y divide-surface-border">
            {activeCompliances.slice(0, 5).map((cmp) => {
              const client = state.clients.find((c) => c.id === cmp.clientId);
              return (
                <div key={cmp.id} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50/70">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{cmp.title}</div>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-ink-muted">
                      <span className="truncate">{client?.name}</span>
                      <span>•</span>
                      <span className="tabular-nums font-medium text-ink-secondary">
                        Due {formatDate(cmp.dueDate)}
                      </span>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <Badge variant={statusToVariant(cmp.status)}>{cmp.status}</Badge>
                    <button
                      onClick={() => updateCompliance(cmp.id, { status: "Completed" })}
                      className="rounded border border-surface-border px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                      title="Mark Completed"
                    >
                      Done
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Pending Document Requests */}
        <Card className="lg:col-span-4">
          <CardHeader
            title="Pending Document Requests"
            subtitle="Client checklist items awaiting upload"
            action={
              <Link href="/documents" className="text-xs font-medium text-brand-600 hover:underline">
                Document Center
              </Link>
            }
          />
          <div className="divide-y divide-surface-border">
            {pendingDocs.slice(0, 5).map((doc) => {
              const client = state.clients.find((c) => c.id === doc.clientId);
              return (
                <div key={doc.id} className="flex items-center justify-between gap-3 px-5 py-3 hover:bg-slate-50/70">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <FileText className="h-3.5 w-3.5 shrink-0 text-amber-600" />
                      <span className="truncate text-xs font-semibold text-ink">{doc.title}</span>
                    </div>
                    <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                      {client?.name} • {doc.category}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() =>
                        sendDemoWhatsApp({
                          clientId: doc.clientId,
                          templateType: "Document Pending Reminder",
                          recipientPhone: client?.phone || "+91 98220 00000",
                          body: `Namaste ${client?.name},\n\nReminder from Gothal & Co. to upload "${doc.title}" via your CAFlow Client Portal.\n\nRegards,\nGothal & Co.`,
                          triggeredBy: "Dashboard Quick Follow-up",
                        })
                      }
                      className="rounded border border-surface-border px-2 py-0.5 text-[11px] font-medium text-brand-600 hover:bg-brand-50"
                    >
                      Remind
                    </button>
                    <button
                      onClick={() => updateDocumentStatus(doc.id, "Verified")}
                      className="rounded border border-surface-border px-2 py-0.5 text-[11px] font-medium text-emerald-700 hover:bg-emerald-50"
                    >
                      Verify
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Staff Performance Overview + Recent Client Activities */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Staff Performance Overview"
            subtitle="Workload distribution & execution progress"
            action={
              <Link href="/staff" className="text-xs font-medium text-brand-600 hover:underline">
                Open Kanban Board
              </Link>
            }
          />
          <div className="divide-y divide-surface-border">
            {staffPerf.map((member) => {
              const pct = Math.min(100, Math.round((member.open / member.capacityTasks) * 100));
              return (
                <div key={member.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
                      {member.avatarInitials}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-ink">{member.name}</div>
                      <div className="truncate text-[11px] text-ink-muted">{member.role}</div>
                    </div>
                  </div>

                  <div className="hidden w-40 sm:block">
                    <div className="flex justify-between text-[11px] text-ink-muted">
                      <span>Workload</span>
                      <span className="tabular-nums font-medium text-ink">
                        {member.open} open / {member.capacityTasks} cap
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                      <div
                        className={`h-full rounded-full ${pct > 80 ? "bg-amber-500" : "bg-brand-600"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="text-right">
                    <Badge variant="success">{member.efficiencyScore}% SLA</Badge>
                    <div className="mt-0.5 text-[11px] text-ink-muted">{member.completed} done</div>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="Recent Client Activities"
            subtitle="Live audit trail across portal, documents, billing & WhatsApp"
          />
          <div className="divide-y divide-surface-border">
            {state.activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-start justify-between gap-3 px-5 py-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <Badge variant="navy">{act.category}</Badge>
                    <span className="truncate text-xs font-semibold text-ink">{act.actor}</span>
                  </div>
                  <p className="mt-1 text-xs text-ink-secondary">{act.action}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1 text-[11px] text-ink-muted">
                  <Clock className="h-3 w-3" />
                  <span>{formatDateTime(act.timestamp)}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
