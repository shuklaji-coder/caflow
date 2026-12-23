"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  UserPlus,
  AlertTriangle,
  GripVertical,
  Calendar,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import { PriorityLevel, ServiceType, StaffRole, TaskItem, TaskStatus } from "@/types/caflow";
import { formatDate } from "@/lib/utils";

const COLUMNS: TaskStatus[] = ["To Do", "In Progress", "Under Review", "Completed"];

export default function StaffAndTasksPage() {
  const { state, addStaffMember, addTask, updateTaskStatus, deleteTask } = useCAFlow();

  const [staffFilter, setStaffFilter] = useState("All");
  const [mobileCol, setMobileCol] = useState<TaskStatus>("To Do");
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<TaskStatus | null>(null);

  // Add Task Modal
  const [taskModal, setTaskModal] = useState(false);
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tClient, setTClient] = useState(state.clients[0]?.id || "");
  const [tStaff, setTStaff] = useState(state.staff[0]?.id || "stf-1");
  const [tDue, setTDue] = useState("2026-12-28");
  const [tPriority, setTPriority] = useState<PriorityLevel>("High");
  const [tCategory, setTCategory] = useState<ServiceType | "Internal">("GST Filing");

  // Add Employee Modal
  const [staffModal, setStaffModal] = useState(false);
  const [sName, setSName] = useState("");
  const [sRole, setSRole] = useState<StaffRole>("Tax Associate");
  const [sEmail, setSEmail] = useState("");
  const [sPhone, setSPhone] = useState("+91 98201 11409");

  const filteredTasks = useMemo(() => {
    if (staffFilter === "All") return state.tasks;
    return state.tasks.filter((t) => t.assignedStaffId === staffFilter);
  }, [state.tasks, staffFilter]);

  const overdueTasks = useMemo(() => {
    return state.tasks.filter((t) => t.status !== "Completed" && t.dueDate < "2026-12-23");
  }, [state.tasks]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    addTask({
      title: tTitle.trim(),
      description: tDesc.trim() || "Assigned from Staff & Task Board.",
      clientId: tClient || undefined,
      assignedStaffId: tStaff,
      dueDate: tDue,
      priority: tPriority,
      status: "To Do",
      category: tCategory,
    });
    setTTitle("");
    setTDesc("");
    setTaskModal(false);
  };

  const handleAddStaff = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sName.trim()) return;
    const initials = sName
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("");
    addStaffMember({
      name: sName.trim(),
      role: sRole,
      email: sEmail.trim() || `${sName.trim().toLowerCase().replace(/\s+/g, ".")}@gothalco.demo`,
      phone: sPhone.trim(),
      avatarInitials: initials || "CA",
      specialties: ["GST Filing", "Income Tax"],
      capacityTasks: 8,
      efficiencyScore: 92,
    });
    setSName("");
    setSEmail("");
    setStaffModal(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Staff & Task Management"
        subtitle="Drag-and-drop Kanban workflow, employee workload balancing, and deadline tracking."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setStaffModal(true)}>
              <UserPlus className="h-4 w-4" />
              Add Employee
            </Button>
            <Button onClick={() => setTaskModal(true)}>
              <Plus className="h-4 w-4" />
              Assign Task
            </Button>
          </div>
        }
      />

      {/* Employee Workload Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {state.staff.map((member) => {
          const openCount = state.tasks.filter(
            (t) => t.assignedStaffId === member.id && t.status !== "Completed"
          ).length;
          const doneCount = state.tasks.filter(
            (t) => t.assignedStaffId === member.id && t.status === "Completed"
          ).length;
          const pct = Math.min(100, Math.round((openCount / member.capacityTasks) * 100));
          const isSelected = staffFilter === member.id;

          return (
            <Card
              key={member.id}
              onClick={() => setStaffFilter(isSelected ? "All" : member.id)}
              className={`cursor-pointer p-4 transition-all ${
                isSelected ? "border-brand-600 ring-2 ring-brand-600/20" : "hover:border-navy-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-xs font-semibold text-white">
                    {member.avatarInitials}
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-ink">{member.name}</div>
                    <div className="text-[11px] text-ink-muted">{member.role}</div>
                  </div>
                </div>
                <Badge variant={pct > 85 ? "warning" : "success"}>{member.efficiencyScore}%</Badge>
              </div>
              <div className="mt-3 flex justify-between text-[11px] text-ink-muted">
                <span>{openCount} active tasks</span>
                <span>{doneCount} completed</span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className={`h-full rounded-full ${pct > 85 ? "bg-amber-500" : "bg-brand-600"}`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </Card>
          );
        })}
      </div>

      {/* Filter & Overdue Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-ink-secondary">Showing tasks for:</span>
          <Select
            value={staffFilter}
            onChange={(e) => setStaffFilter(e.target.value)}
            className="h-8 w-52 text-xs"
          >
            <option value="All">All Team Members ({state.tasks.length})</option>
            {state.staff.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} — {s.role}
              </option>
            ))}
          </Select>
        </div>

        {overdueTasks.length > 0 && (
          <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-800">
            <AlertTriangle className="h-3.5 w-3.5 text-rose-600" />
            {overdueTasks.length} overdue task alert(s) require immediate attention
          </div>
        )}
      </div>

      {/* Mobile Kanban Column Tabs */}
      <div className="grid grid-cols-4 gap-1.5 md:hidden">
        {COLUMNS.map((col) => {
          const count = filteredTasks.filter((t) => t.status === col).length;
          const active = mobileCol === col;
          return (
            <button
              key={col}
              onClick={() => setMobileCol(col)}
              className={`rounded-lg border px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                active
                  ? "border-navy-900 bg-navy-900 text-white"
                  : "border-surface-border bg-white text-ink-secondary"
              }`}
            >
              <div className="truncate">{col}</div>
              <div className="mt-0.5 text-[10px] opacity-80">({count})</div>
            </button>
          );
        })}
      </div>

      {/* 4-Column Drag-and-Drop Kanban Board */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {COLUMNS.map((col) => {
          const colTasks = filteredTasks.filter((t) => t.status === col);
          const isOver = dragOverCol === col;
          return (
            <div
              key={col}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverCol(col);
              }}
              onDragLeave={() => setDragOverCol(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOverCol(null);
                const id = e.dataTransfer.getData("text/plain") || draggedTaskId;
                if (id) updateTaskStatus(id, col);
                setDraggedTaskId(null);
              }}
              className={`min-h-[360px] flex-col rounded-xl border p-3 transition-colors md:flex md:min-h-[420px] ${
                mobileCol === col ? "flex" : "hidden"
              } ${
                isOver
                  ? "border-brand-500 bg-brand-50/40"
                  : "border-surface-border bg-slate-100/70"
              }`}
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-ink">{col}</span>
                  <span className="tabular-nums rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold text-ink-secondary shadow-sm">
                    {colTasks.length}
                  </span>
                </div>
                {col === "Completed" && <CheckCircle2 className="h-4 w-4 text-emerald-600" />}
              </div>

              <div className="flex-1 space-y-2.5">
                {colTasks.map((task: TaskItem) => {
                  const assignee = state.staff.find((s) => s.id === task.assignedStaffId);
                  const client = state.clients.find((c) => c.id === task.clientId);
                  return (
                    <div
                      key={task.id}
                      draggable
                      onDragStart={(e) => {
                        setDraggedTaskId(task.id);
                        e.dataTransfer.setData("text/plain", task.id);
                      }}
                      onDragEnd={() => {
                        setDraggedTaskId(null);
                        setDragOverCol(null);
                      }}
                      className="cursor-grab rounded-xl border border-surface-border bg-white p-3.5 shadow-card transition-shadow hover:shadow-elevated active:cursor-grabbing"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5">
                          <GripVertical className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                          <Badge variant={statusToVariant(task.priority)}>{task.priority}</Badge>
                        </div>
                        <button
                          onClick={() => deleteTask(task.id)}
                          className="rounded p-0.5 text-ink-muted hover:bg-rose-50 hover:text-rose-600"
                          title="Delete task"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <h4 className="mt-2 text-xs font-semibold leading-snug text-ink">
                        {task.title}
                      </h4>
                      <p className="mt-1 line-clamp-2 text-[11px] text-ink-muted">
                        {task.description}
                      </p>

                      {client && (
                        <div className="mt-2 truncate rounded bg-surface-bg px-2 py-1 text-[10px] font-medium text-navy-900">
                          {client.name}
                        </div>
                      )}

                      <div className="mt-3 flex items-center justify-between border-t border-surface-border pt-2.5 text-[11px]">
                        <div className="flex items-center gap-1.5">
                          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-[9px] font-bold text-white">
                            {assignee?.avatarInitials || "CA"}
                          </span>
                          <span className="text-ink-secondary">{assignee?.name.split(" ")[0]}</span>
                        </div>
                        <div className="inline-flex items-center gap-1 text-ink-muted">
                          <Calendar className="h-3 w-3" />
                          <span>{formatDate(task.dueDate)}</span>
                        </div>
                      </div>

                      {/* Quick Move Controls (works on touch/click too) */}
                      <div className="mt-2">
                        <Select
                          value={task.status}
                          onChange={(e) => updateTaskStatus(task.id, e.target.value as TaskStatus)}
                          className="h-7 text-[11px]"
                        >
                          {COLUMNS.map((c) => (
                            <option key={c} value={c}>
                              Move: {c}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Assign Task Modal */}
      <Modal
        open={taskModal}
        onClose={() => setTaskModal(false)}
        title="Assign New Task"
        subtitle="Adds task directly to the Kanban board"
      >
        <form onSubmit={handleAddTask} className="space-y-3.5">
          <Field label="Task Title" required>
            <Input
              required
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="e.g., Prepare Q3 GSTR-2B reconciliation"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client (Optional)">
              <Select value={tClient} onChange={(e) => setTClient(e.target.value)}>
                <option value="">Internal Practice Task</option>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Assign Employee">
              <Select value={tStaff} onChange={(e) => setTStaff(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Due Date">
              <Input type="date" value={tDue} onChange={(e) => setTDue(e.target.value)} />
            </Field>
            <Field label="Priority">
              <Select value={tPriority} onChange={(e) => setTPriority(e.target.value as PriorityLevel)}>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Urgent">Urgent</option>
              </Select>
            </Field>
            <Field label="Category">
              <Select
                value={tCategory}
                onChange={(e) => setTCategory(e.target.value as ServiceType | "Internal")}
              >
                <option value="GST Filing">GST Filing</option>
                <option value="Income Tax">Income Tax</option>
                <option value="TDS Compliance">TDS Compliance</option>
                <option value="Statutory Audit">Statutory Audit</option>
                <option value="Tax Audit">Tax Audit</option>
                <option value="ROC Filing">ROC Filing</option>
                <option value="Internal">Internal</option>
              </Select>
            </Field>
          </div>
          <Field label="Description">
            <Textarea rows={2} value={tDesc} onChange={(e) => setTDesc(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setTaskModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Create Task</Button>
          </div>
        </form>
      </Modal>

      {/* Add Employee Modal */}
      <Modal
        open={staffModal}
        onClose={() => setStaffModal(false)}
        title="Add Team Member"
        subtitle="Add an accountant or executive to Gothal & Co."
        maxWidth="max-w-md"
      >
        <form onSubmit={handleAddStaff} className="space-y-3.5">
          <Field label="Full Name" required>
            <Input
              required
              value={sName}
              onChange={(e) => setSName(e.target.value)}
              placeholder="e.g., Rohan Kulkarni"
            />
          </Field>
          <Field label="Role">
            <Select value={sRole} onChange={(e) => setSRole(e.target.value as StaffRole)}>
              <option value="Senior Accountant">Senior Accountant</option>
              <option value="Tax Associate">Tax Associate</option>
              <option value="Audit Executive">Audit Executive</option>
              <option value="Junior Accountant">Junior Accountant</option>
            </Select>
          </Field>
          <Field label="Email">
            <Input
              value={sEmail}
              onChange={(e) => setSEmail(e.target.value)}
              placeholder="name@gothalco.demo"
            />
          </Field>
          <Field label="Phone">
            <Input value={sPhone} onChange={(e) => setSPhone(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setStaffModal(false)}>
              Cancel
            </Button>
            <Button type="submit">Add Employee</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
