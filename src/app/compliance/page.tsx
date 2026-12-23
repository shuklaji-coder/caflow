"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarCheck2,
  Calendar as CalendarIcon,
  List,
  Plus,
  AlertCircle,
  BellRing,
  CheckCircle2,
  Send,
  Edit3,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import {
  ComplianceCategory,
  ComplianceRecord,
  ComplianceStatus,
  PriorityLevel,
} from "@/types/caflow";
import { formatDate } from "@/lib/utils";

const CATEGORIES: ComplianceCategory[] = [
  "GST Returns",
  "Income Tax Returns",
  "TDS",
  "Advance Tax",
  "Tax Audit",
  "ROC Compliance",
];

export default function CompliancePage() {
  const { state, addCompliance, updateCompliance, sendDemoWhatsApp } = useCAFlow();

  const [view, setView] = useState<"list" | "calendar">("list");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [calMonth, setCalMonth] = useState<"2026-12" | "2027-01">("2026-12");

  // Add / Edit modal
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ComplianceRecord | null>(null);
  const [clientId, setClientId] = useState(state.clients[0]?.id || "cli-1");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ComplianceCategory>("GST Returns");
  const [fy, setFy] = useState("FY 2026-27");
  const [dueDate, setDueDate] = useState("2026-12-28");
  const [staffId, setStaffId] = useState(state.staff[0]?.id || "stf-1");
  const [status, setStatus] = useState<ComplianceStatus>("Upcoming");
  const [priority, setPriority] = useState<PriorityLevel>("High");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    return [...state.compliances]
      .filter((c) => {
        const catOk = categoryFilter === "All" || c.category === categoryFilter;
        const stOk = statusFilter === "All" || c.status === statusFilter;
        return catOk && stOk;
      })
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [state.compliances, categoryFilter, statusFilter]);

  const metrics = useMemo(() => {
    const total = state.compliances.length;
    const completed = state.compliances.filter((c) => c.status === "Completed").length;
    const overdue = state.compliances.filter((c) => c.status === "Overdue").length;
    const upcoming = state.compliances.filter((c) => c.status === "Upcoming" || c.status === "In Progress").length;
    const pct = total ? Math.round((completed / total) * 100) : 100;
    return { total, completed, overdue, upcoming, pct };
  }, [state.compliances]);

  const openAdd = () => {
    setEditing(null);
    setClientId(state.clients[0]?.id || "cli-1");
    setTitle("");
    setCategory("GST Returns");
    setFy("FY 2026-27");
    setDueDate("2026-12-28");
    setStaffId(state.staff[0]?.id || "stf-1");
    setStatus("Upcoming");
    setPriority("High");
    setNotes("");
    setModalOpen(true);
  };

  const openEdit = (rec: ComplianceRecord) => {
    setEditing(rec);
    setClientId(rec.clientId);
    setTitle(rec.title);
    setCategory(rec.category);
    setFy(rec.financialYear);
    setDueDate(rec.dueDate);
    setStaffId(rec.assignedStaffId);
    setStatus(rec.status);
    setPriority(rec.priority);
    setNotes(rec.notes || "");
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    const payload = {
      clientId,
      title: title.trim(),
      category,
      financialYear: fy,
      dueDate,
      assignedStaffId: staffId,
      status,
      priority,
      notes: notes.trim() || undefined,
    };
    if (editing) {
      updateCompliance(editing.id, payload);
    } else {
      addCompliance(payload);
    }
    setModalOpen(false);
  };

  // Calendar grid computation
  const daysInMonth = 31;
  const startOffset = calMonth === "2026-12" ? 2 : 5; // Dec 1 2026 = Tue (2), Jan 1 2027 = Fri (5)
  const monthDays = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Tax & Compliance Automation"
        subtitle="Track GST, ITR, TDS, Advance Tax, Tax Audit & ROC filings using editable demo deadlines."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-surface-border bg-white p-0.5">
              <button
                onClick={() => setView("list")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  view === "list" ? "bg-navy-900 text-white" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <List className="h-3.5 w-3.5" />
                List View
              </button>
              <button
                onClick={() => setView("calendar")}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium ${
                  view === "calendar" ? "bg-navy-900 text-white" : "text-ink-secondary hover:text-ink"
                }`}
              >
                <CalendarIcon className="h-3.5 w-3.5" />
                Calendar View
              </button>
            </div>
            <Button onClick={openAdd}>
              <Plus className="h-4 w-4" />
              Add Compliance
            </Button>
          </div>
        }
      />

      {/* Alerts & Completion Tracking */}
      <div className="grid gap-4 lg:grid-cols-12">
        <Card className="p-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-ink">Compliance Completion Tracking</span>
            <span className="tabular-nums text-sm font-bold text-navy-900">
              {metrics.completed}/{metrics.total} Filed ({metrics.pct}%)
            </span>
          </div>
          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${metrics.pct}%` }}
            />
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[11px] text-ink-muted">
            <span>{metrics.upcoming} active / upcoming</span>
            <span>{metrics.overdue} overdue alert(s)</span>
          </div>
        </Card>

        <Card className="flex items-center justify-between gap-3 border-rose-200 bg-rose-50/60 p-4 lg:col-span-4">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <div className="text-xs font-semibold text-rose-950">
                Overdue Notification ({metrics.overdue})
              </div>
              <div className="mt-0.5 text-[11px] text-rose-800">
                {metrics.overdue > 0
                  ? "Immediate partner review required for overdue demo items."
                  : "Zero overdue filings — all compliance schedules on track!"}
              </div>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            className="shrink-0 bg-white"
            onClick={() => setStatusFilter("Overdue")}
          >
            Inspect
          </Button>
        </Card>

        <Card className="flex items-center justify-between gap-3 border-amber-200 bg-amber-50/60 p-4 lg:col-span-3">
          <div className="flex items-start gap-2">
            <BellRing className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <div className="text-xs font-semibold text-amber-950">Demo Deadlines</div>
              <div className="mt-0.5 text-[11px] text-amber-800">
                Editable schedule for demo walkthrough; verify statutory dates on portals.
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="w-56">
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All Compliance Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="w-44">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Upcoming">Upcoming</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
              <option value="Overdue">Overdue</option>
            </Select>
          </div>
          {(categoryFilter !== "All" || statusFilter !== "All") && (
            <Button
              size="sm"
              variant="ghost"
              onClick={() => {
                setCategoryFilter("All");
                setStatusFilter("All");
              }}
            >
              Reset Filters
            </Button>
          )}
        </div>
      </Card>

      {view === "list" ? (
        <Card className="overflow-hidden">
          {/* Mobile Card List */}
          <div className="divide-y divide-surface-border md:hidden">
            {filtered.map((cmp) => {
              const client = state.clients.find((c) => c.id === cmp.clientId);
              const staff = state.staff.find((s) => s.id === cmp.assignedStaffId);
              return (
                <div key={cmp.id} className="space-y-2.5 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="truncate text-xs font-semibold text-ink">{client?.name}</div>
                      <div className="mt-0.5 text-xs text-ink-secondary">{cmp.title}</div>
                    </div>
                    <Badge variant={statusToVariant(cmp.priority)}>{cmp.priority}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                    <Badge variant="navy">{cmp.category}</Badge>
                    <span className="tabular-nums font-semibold text-ink">Due {formatDate(cmp.dueDate)}</span>
                    <span>• {staff?.name.split(" ")[0] || "—"}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-surface-border pt-2">
                    <Select
                      value={cmp.status}
                      onChange={(e) =>
                        updateCompliance(cmp.id, { status: e.target.value as ComplianceStatus })
                      }
                      className="h-8 w-36 text-xs"
                    >
                      <option value="Upcoming">Upcoming</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Overdue">Overdue</option>
                    </Select>
                    <div className="flex items-center gap-1">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          sendDemoWhatsApp({
                            clientId: cmp.clientId,
                            templateType: "Compliance Deadline Reminder",
                            recipientPhone: client?.phone || "+91 98220 00000",
                            body: `Namaste ${client?.name},\n\nCompliance alert from Gothal & Co.: "${cmp.title}" is scheduled for ${formatDate(
                              cmp.dueDate
                            )} (demo schedule).\n\nRegards,\nGothal & Co.`,
                            triggeredBy: "Compliance Desk",
                          })
                        }
                      >
                        <Send className="h-3.5 w-3.5 text-brand-600" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => openEdit(cmp)}>
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-surface-border bg-surface-bg text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  <th className="px-5 py-3">Client &amp; Filing</th>
                  <th className="px-4 py-3">Compliance Type</th>
                  <th className="px-4 py-3">FY</th>
                  <th className="px-4 py-3">Due Date (Demo)</th>
                  <th className="px-4 py-3">Assigned</th>
                  <th className="px-4 py-3">Priority</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filtered.map((cmp) => {
                  const client = state.clients.find((c) => c.id === cmp.clientId);
                  const staff = state.staff.find((s) => s.id === cmp.assignedStaffId);
                  return (
                    <tr key={cmp.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-ink">{client?.name || "Client"}</div>
                        <div className="text-[11px] text-ink-muted">{cmp.title}</div>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="navy">{cmp.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">{cmp.financialYear}</td>
                      <td className="tabular-nums px-4 py-3.5 font-semibold text-ink">
                        {formatDate(cmp.dueDate)}
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">{staff?.name || "—"}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusToVariant(cmp.priority)}>{cmp.priority}</Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <Select
                          value={cmp.status}
                          onChange={(e) =>
                            updateCompliance(cmp.id, { status: e.target.value as ComplianceStatus })
                          }
                          className="h-7 w-32 text-[11px]"
                        >
                          <option value="Upcoming">Upcoming</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Completed">Completed</option>
                          <option value="Overdue">Overdue</option>
                        </Select>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() =>
                              sendDemoWhatsApp({
                                clientId: cmp.clientId,
                                templateType: "Compliance Deadline Reminder",
                                recipientPhone: client?.phone || "+91 98220 00000",
                                body: `Namaste ${client?.name},\n\nCompliance alert from Gothal & Co.: "${cmp.title}" is scheduled for ${formatDate(
                                  cmp.dueDate
                                )} (demo schedule).\n\nRegards,\nGothal & Co.`,
                                triggeredBy: "Compliance Desk",
                              })
                            }
                            className="rounded-md p-1.5 text-brand-600 hover:bg-brand-50"
                            title="Send Demo Compliance Reminder"
                          >
                            <Send className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => openEdit(cmp)}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100"
                            title="Edit Deadline"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          {cmp.status !== "Completed" && (
                            <button
                              onClick={() => updateCompliance(cmp.id, { status: "Completed" })}
                              className="rounded-md p-1.5 text-emerald-700 hover:bg-emerald-50"
                              title="Mark Completed"
                            >
                              <CheckCircle2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarCheck2 className="h-4 w-4 text-brand-600" />
              <h3 className="text-sm font-semibold text-ink">
                {calMonth === "2026-12" ? "December 2026" : "January 2027"} — Demo Compliance Calendar
              </h3>
            </div>
            <div className="flex gap-1.5">
              <Button
                size="sm"
                variant={calMonth === "2026-12" ? "primary" : "outline"}
                onClick={() => setCalMonth("2026-12")}
              >
                Dec 2026
              </Button>
              <Button
                size="sm"
                variant={calMonth === "2027-01" ? "primary" : "outline"}
                onClick={() => setCalMonth("2027-01")}
              >
                Jan 2027
              </Button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <div className="min-w-[620px]">
              <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold text-ink-muted">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
                  <div key={d} className="py-1">
                    {d}
                  </div>
                ))}
              </div>

              <div className="mt-1 grid grid-cols-7 gap-2">
            {Array.from({ length: startOffset }).map((_, i) => (
              <div key={`empty-${i}`} className="min-h-[92px] rounded-lg bg-slate-50/60" />
            ))}
            {monthDays.map((day) => {
              const iso = `${calMonth}-${String(day).padStart(2, "0")}`;
              const dayItems = filtered.filter((c) => c.dueDate === iso);
              return (
                <div
                  key={day}
                  className="min-h-[92px] rounded-lg border border-surface-border bg-white p-2"
                >
                  <div className="tabular-nums text-[11px] font-semibold text-ink-secondary">{day}</div>
                  <div className="mt-1 space-y-1">
                    {dayItems.map((item) => {
                      const client = state.clients.find((c) => c.id === item.clientId);
                      return (
                        <button
                          key={item.id}
                          onClick={() => openEdit(item)}
                          className={`block w-full truncate rounded px-1.5 py-0.5 text-left text-[10px] font-semibold ${
                            item.status === "Completed"
                              ? "bg-emerald-50 text-emerald-700"
                              : item.status === "Overdue"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-brand-50 text-brand-700"
                          }`}
                          title={`${client?.name}: ${item.title}`}
                        >
                          {client?.name.split(" ")[0]} • {item.category.split(" ")[0]}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Add / Edit Compliance Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Compliance Deadline" : "Add Compliance Schedule"}
        subtitle="Editable demo schedule for Gothal & Co."
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <Field label="Client">
            <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Filing / Compliance Title" required>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., GSTR-3B Monthly Return"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Compliance Type">
              <Select value={category} onChange={(e) => setCategory(e.target.value as ComplianceCategory)}>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Financial Year">
              <Select value={fy} onChange={(e) => setFy(e.target.value)}>
                <option value="FY 2026-27">FY 2026-27</option>
                <option value="FY 2025-26">FY 2025-26</option>
              </Select>
            </Field>
            <Field label="Due Date (Demo)">
              <Input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Assigned Employee">
              <Select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Status">
              <Select value={status} onChange={(e) => setStatus(e.target.value as ComplianceStatus)}>
                <option value="Upcoming">Upcoming</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Overdue">Overdue</option>
              </Select>
            </Field>
            <Field label="Priority">
              <Select value={priority} onChange={(e) => setPriority(e.target.value as PriorityLevel)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </Field>
          </div>
          <Field label="Notes">
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">{editing ? "Update Schedule" : "Add Schedule"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
