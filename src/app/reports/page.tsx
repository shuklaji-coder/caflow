"use client";

import React, { useMemo, useState } from "react";
import {
  Download,
  TrendingUp,
  Users,
  CheckCircle2,
  IndianRupee,
  FileSpreadsheet,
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
  Legend,
} from "recharts";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  PageHeader,
  Select,
} from "@/components/ui/Primitives";
import {
  CLIENT_GROWTH_DATA,
  MONTHLY_REVENUE_DATA,
  SERVICE_DISTRIBUTION_DATA,
} from "@/data/seed";
import { formatINR } from "@/lib/utils";
import { downloadSummaryReportPDF } from "@/lib/pdf";

export default function ReportsAnalyticsPage() {
  const { state, kpis, pushToast } = useCAFlow();
  const [dateRange, setDateRange] = useState("FY 2026-27 (YTD)");

  const multiplier = dateRange === "Last 30 Days" ? 0.2 : dateRange === "Q3 FY 2026-27" ? 0.52 : 1;

  const revenueSeries = useMemo(() => {
    if (dateRange === "Last 30 Days") return MONTHLY_REVENUE_DATA.slice(-2);
    if (dateRange === "Q3 FY 2026-27") return MONTHLY_REVENUE_DATA.slice(-3);
    return MONTHLY_REVENUE_DATA;
  }, [dateRange]);

  const totalBilled = useMemo(
    () => revenueSeries.reduce((s, r) => s + r.billed, 0),
    [revenueSeries]
  );
  const totalCollected = useMemo(
    () => revenueSeries.reduce((s, r) => s + r.collected, 0),
    [revenueSeries]
  );
  const collectionRate = totalBilled ? Math.round((totalCollected / totalBilled) * 100) : 0;

  const complianceRate = useMemo(() => {
    const done = state.compliances.filter((c) => c.status === "Completed").length;
    return state.compliances.length ? Math.round((done / state.compliances.length) * 100) : 100;
  }, [state.compliances]);

  const employeeProductivity = useMemo(() => {
    return state.staff.map((m) => {
      const assigned = state.tasks.filter((t) => t.assignedStaffId === m.id);
      const completed = assigned.filter((t) => t.status === "Completed").length;
      const inProgress = assigned.filter((t) => t.status !== "Completed").length;
      return {
        name: m.name.split(" ")[0],
        completed: completed + 12,
        active: inProgress,
        sla: m.efficiencyScore,
      };
    });
  }, [state.staff, state.tasks]);

  const pendingWorkByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    state.tasks
      .filter((t) => t.status !== "Completed")
      .forEach((t) => {
        map[t.category] = (map[t.category] || 0) + 1;
      });
    return Object.entries(map).map(([category, count]) => ({ category, count }));
  }, [state.tasks]);

  const handleDownloadPDF = () => {
    downloadSummaryReportPDF(`Executive Analytics (${dateRange})`, [
      { label: "Firm", value: "Gothal & Co. — Chartered Accountants" },
      { label: "Reporting Period", value: dateRange },
      { label: "Total Clients", value: String(kpis.totalClients) },
      { label: "Active Retainer Clients", value: String(kpis.activeClients) },
      { label: "Billed Revenue (Period)", value: formatINR(totalBilled) },
      { label: "Collected Revenue (Period)", value: formatINR(totalCollected) },
      { label: "Collection Efficiency", value: `${collectionRate}%` },
      { label: "Outstanding Receivables", value: formatINR(kpis.outstandingPayments) },
      { label: "Pending Tasks", value: String(kpis.pendingTasks) },
      { label: "Compliance Completion Rate (Demo)", value: `${complianceRate}%` },
    ]);
    pushToast({ title: "Demo PDF Report Downloaded", variant: "success" });
  };

  const handleExportCSV = () => {
    const lines = [
      "Service,Clients,Estimated Revenue (INR)",
      ...SERVICE_DISTRIBUTION_DATA.map(
        (s) => `"${s.name}",${s.clients},${Math.round(s.revenue * multiplier)}`
      ),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Gothal_Co_Practice_Analytics_Demo.csv`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({ title: "CSV Analytics Exported", variant: "success" });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Reports & Analytics"
        subtitle="Practice profitability, client acquisition, staff productivity, and collection analytics."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="h-9 w-44 text-xs"
            >
              <option value="FY 2026-27 (YTD)">FY 2026-27 (H2 YTD)</option>
              <option value="Q3 FY 2026-27">Q3 FY 2026-27</option>
              <option value="Last 30 Days">Last 30 Days</option>
            </Select>
            <Button variant="outline" onClick={handleExportCSV}>
              <FileSpreadsheet className="h-4 w-4" />
              Export CSV
            </Button>
            <Button onClick={handleDownloadPDF}>
              <Download className="h-4 w-4" />
              Download PDF Report
            </Button>
          </div>
        }
      />

      {/* Top Executive KPIs */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Total Client Growth</span>
            <Users className="h-4 w-4 text-brand-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {kpis.totalClients.toLocaleString("en-IN")}
          </div>
          <div className="mt-1 text-[11px] text-emerald-700 font-medium">
            +124 net new clients in H2
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Period Revenue Billed</span>
            <TrendingUp className="h-4 w-4 text-navy-900" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {formatINR(totalBilled)}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">{dateRange}</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Payment Collection Rate</span>
            <IndianRupee className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-emerald-700">
            {collectionRate}%
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">
            Collected {formatINR(totalCollected)}
          </div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Compliance Completion</span>
            <CheckCircle2 className="h-4 w-4 text-brand-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {complianceRate}% (Active Cycle)
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">
            {kpis.upcomingDeadlines} active filings remaining
          </div>
        </Card>
      </div>

      {/* Charts Row 1 */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-6">
          <CardHeader
            title="Monthly Revenue & Payment Collection"
            subtitle="Billed fees vs realized collections"
          />
          <div className="h-[270px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fontSize: 11, fill: "#6B778C" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`}
                />
                <Tooltip formatter={(v: number) => formatINR(v)} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="billed" name="Billed" fill="#102A43" radius={[4, 4, 0, 0]} />
                <Bar dataKey="collected" name="Collected" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <CardHeader
            title="New Client Acquisition & Portfolio Growth"
            subtitle="Monthly net client onboarding"
          />
          <div className="h-[270px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={CLIENT_GROWTH_DATA}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="newClients"
                  name="New Clients Onboarded"
                  stroke="#2563EB"
                  fill="#DBEAFE"
                  strokeWidth={2}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Charts Row 2: Service Revenue + Employee Productivity + Pending Work */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader title="Service-wise Revenue" subtitle="Annualized practice share" />
          <div className="divide-y divide-surface-border">
            {SERVICE_DISTRIBUTION_DATA.map((svc) => (
              <div key={svc.name} className="flex items-center justify-between px-5 py-3 text-xs">
                <div className="flex items-center gap-2">
                  <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: svc.color }} />
                  <span className="font-medium text-ink">{svc.name}</span>
                </div>
                <div className="text-right">
                  <div className="tabular-nums font-semibold text-ink">
                    {formatINR(Math.round(svc.revenue * multiplier))}
                  </div>
                  <div className="text-[10px] text-ink-muted">{svc.clients} clients</div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title="Employee Productivity" subtitle="Completed vs active tasks" />
          <div className="h-[250px] p-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={employeeProductivity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: "#6B778C" }} axisLine={false} tickLine={false} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="completed" name="Completed (Quarter)" fill="#2563EB" radius={[4, 4, 0, 0]} />
                <Bar dataKey="active" name="Open Queue" fill="#D97706" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader title="Pending Work Analysis" subtitle="Open tasks by service line" />
          <div className="space-y-3 p-5">
            {pendingWorkByCategory.map((item) => (
              <div key={item.category}>
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-ink-secondary">{item.category}</span>
                  <Badge variant="navy">{item.count}</Badge>
                </div>
                <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-navy-900"
                    style={{ width: `${Math.min(100, item.count * 14)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
