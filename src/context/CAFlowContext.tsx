"use client";

import React, { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import {
  CAFlowState,
  Client,
  DocumentItem,
  DocumentStatus,
  ComplianceRecord,
  ComplianceStatus,
  TaskItem,
  TaskStatus,
  StaffMember,
  Invoice,
  InvoiceStatus,
  Appointment,
  AppointmentStatus,
  InvestmentRecord,
  FollowUpStatus,
  WhatsAppMessage,
  ClientQuery,
  FirmSettings,
} from "@/types/caflow";
import { INITIAL_STATE } from "@/data/seed";
import { generateId } from "@/lib/utils";

const STORAGE_KEY = "caflow_gothal_demo_v1";

export type QuickActionType =
  | null
  | "add-client"
  | "upload-document"
  | "assign-task"
  | "generate-invoice"
  | "book-appointment"
  | "send-reminder";

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "warning" | "error";
}

interface CAFlowContextValue {
  state: CAFlowState;
  hydrated: boolean;
  quickAction: QuickActionType;
  setQuickAction: (action: QuickActionType) => void;
  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, "id">) => void;
  dismissToast: (id: string) => void;
  // Derived KPIs (anchored to firm scale + live mutations)
  kpis: {
    totalClients: number;
    activeClients: number;
    pendingDocuments: number;
    upcomingDeadlines: number;
    pendingTasks: number;
    outstandingPayments: number;
  };
  // Demo experience controls
  dismissWelcome: () => void;
  reopenWelcome: () => void;
  setGuidedTour: (open: boolean, step?: number) => void;
  setPortalClient: (clientId: string) => void;
  resetDemoData: () => void;
  markAllNotificationsRead: () => void;
  // Client CRUD
  addClient: (data: Omit<Client, "id">) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  // Document actions
  addDocument: (data: Omit<DocumentItem, "id">) => DocumentItem;
  updateDocumentStatus: (id: string, status: DocumentStatus, extra?: Partial<DocumentItem>) => void;
  generateDocumentRequest: (clientId: string, categories: DocumentItem["category"][], financialYear: string) => void;
  // Compliance actions
  addCompliance: (data: Omit<ComplianceRecord, "id">) => void;
  updateCompliance: (id: string, patch: Partial<ComplianceRecord>) => void;
  // Staff & Tasks
  addStaffMember: (data: Omit<StaffMember, "id">) => void;
  addTask: (data: Omit<TaskItem, "id" | "createdAt">) => TaskItem;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  updateTask: (id: string, patch: Partial<TaskItem>) => void;
  deleteTask: (id: string) => void;
  // Billing
  addInvoice: (data: Omit<Invoice, "id" | "invoiceNumber">) => Invoice;
  updateInvoiceStatus: (id: string, status: InvoiceStatus, paymentMethod?: string) => void;
  // Appointments
  addAppointment: (data: Omit<Appointment, "id">) => Appointment;
  updateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  // Investments
  addInvestment: (data: Omit<InvestmentRecord, "id">) => void;
  updateInvestmentStatus: (id: string, status: FollowUpStatus) => void;
  // WhatsApp & Portal Queries
  sendDemoWhatsApp: (data: Omit<WhatsAppMessage, "id" | "sentAt" | "status">) => WhatsAppMessage;
  addClientQuery: (clientId: string, subject: string, message: string) => void;
  answerClientQuery: (queryId: string, reply: string) => void;
  // Settings
  updateSettings: (patch: Partial<FirmSettings>) => void;
}

const CAFlowContext = createContext<CAFlowContextValue | null>(null);

export function CAFlowProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<CAFlowState>(INITIAL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [quickAction, setQuickAction] = useState<QuickActionType>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CAFlowState>;
        setState({
          ...INITIAL_STATE,
          ...parsed,
          settings: { ...INITIAL_STATE.settings, ...(parsed.settings || {}) },
        });
      }
    } catch {
      // ignore storage corruption and fall back to seed
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = generateId("toast");
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const logActivity = (
    prev: CAFlowState,
    actor: string,
    action: string,
    category: CAFlowState["activities"][number]["category"],
    clientId?: string
  ) => [
    {
      id: generateId("act"),
      clientId,
      actor,
      action,
      category,
      timestamp: new Date().toISOString(),
    },
    ...prev.activities.slice(0, 29),
  ];

  // Baseline calculations so initial render matches exact executive metrics and reacts live to CRUD
  const kpis = useMemo(() => {
    const initialTotalDiff = 1248 - INITIAL_STATE.clients.length; // 1236
    const initialActiveBaseline = INITIAL_STATE.clients.filter((c) => c.status === "Active").length; // 10
    const initialActiveDiff = 1086 - initialActiveBaseline; // 1076
    const initialPendingDocsCount = INITIAL_STATE.documents.filter((d) => d.status === "Pending").length; // 6
    const initialDocsDiff = 86 - initialPendingDocsCount; // 80

    const totalClients = Math.max(0, initialTotalDiff + state.clients.length);
    const activeClients = Math.max(
      0,
      initialActiveDiff + state.clients.filter((c) => c.status === "Active").length
    );
    const pendingDocuments = Math.max(
      0,
      initialDocsDiff + state.documents.filter((d) => d.status === "Pending").length
    );
    const upcomingDeadlines = state.compliances.filter((c) => c.status !== "Completed").length;
    const pendingTasks = state.tasks.filter((t) => t.status !== "Completed").length;
    const outstandingPayments = state.invoices
      .filter((i) => i.status === "Unpaid" || i.status === "Overdue")
      .reduce((sum, i) => sum + i.totalAmount, 0);

    return {
      totalClients,
      activeClients,
      pendingDocuments,
      upcomingDeadlines,
      pendingTasks,
      outstandingPayments,
    };
  }, [state.clients, state.documents, state.compliances, state.tasks, state.invoices]);

  const dismissWelcome = () =>
    setState((prev) => ({ ...prev, hasDismissedWelcome: true }));

  const reopenWelcome = () =>
    setState((prev) => ({ ...prev, hasDismissedWelcome: false }));

  const setGuidedTour = (open: boolean, step?: number) =>
    setState((prev) => ({
      ...prev,
      guidedTourOpen: open,
      guidedTourStep: step !== undefined ? step : prev.guidedTourStep,
    }));

  const setPortalClient = (clientId: string) =>
    setState((prev) => ({ ...prev, portalClientId: clientId }));

  const resetDemoData = () => {
    const fresh: CAFlowState = { ...INITIAL_STATE, hasDismissedWelcome: true };
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast({
      title: "Demo environment reset",
      description: "All Gothal & Co. records restored to initial presentation state.",
      variant: "info",
    });
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      readNotificationIds: prev.activities.map((a) => a.id),
    }));
  };

  const addClient = (data: Omit<Client, "id">): Client => {
    const created: Client = { ...data, id: generateId("cli") };
    setState((prev) => ({
      ...prev,
      clients: [created, ...prev.clients],
      activities: logActivity(prev, "CA. Milind Gothal", `Onboarded new client ${created.name}`, "Client", created.id),
    }));
    pushToast({
      title: "Client added",
      description: `${created.name} is now active in CRM.`,
      variant: "success",
    });
    return created;
  };

  const updateClient = (id: string, patch: Partial<Client>) => {
    setState((prev) => {
      const target = prev.clients.find((c) => c.id === id);
      return {
        ...prev,
        clients: prev.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        activities: target
          ? logActivity(prev, "CA. Milind Gothal", `Updated profile for ${target.name}`, "Client", id)
          : prev.activities,
      };
    });
    pushToast({ title: "Client profile updated", variant: "success" });
  };

  const deleteClient = (id: string) => {
    setState((prev) => {
      const target = prev.clients.find((c) => c.id === id);
      return {
        ...prev,
        clients: prev.clients.filter((c) => c.id !== id),
        documents: prev.documents.filter((d) => d.clientId !== id),
        compliances: prev.compliances.filter((c) => c.clientId !== id),
        tasks: prev.tasks.filter((t) => t.clientId !== id),
        invoices: prev.invoices.filter((i) => i.clientId !== id),
        appointments: prev.appointments.filter((a) => a.clientId !== id),
        investments: prev.investments.filter((inv) => inv.clientId !== id),
        activities: target
          ? logActivity(prev, "CA. Milind Gothal", `Removed client record ${target.name}`, "Client")
          : prev.activities,
      };
    });
    pushToast({ title: "Client deleted", variant: "info" });
  };

  const addDocument = (data: Omit<DocumentItem, "id">): DocumentItem => {
    const doc: DocumentItem = { ...data, id: generateId("doc") };
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === doc.clientId);
      return {
        ...prev,
        documents: [doc, ...prev.documents],
        activities: logActivity(
          prev,
          doc.status === "Received" ? client?.name || "Client Portal" : "Gothal & Co. Desk",
          `${doc.status === "Pending" ? "Requested" : "Uploaded"} ${doc.title}`,
          "Document",
          doc.clientId
        ),
      };
    });
    pushToast({
      title: doc.status === "Pending" ? "Document request created" : "Document uploaded",
      description: doc.title,
      variant: "success",
    });
    return doc;
  };

  const updateDocumentStatus = (id: string, status: DocumentStatus, extra?: Partial<DocumentItem>) => {
    setState((prev) => {
      const doc = prev.documents.find((d) => d.id === id);
      return {
        ...prev,
        documents: prev.documents.map((d) =>
          d.id === id
            ? {
                ...d,
                status,
                verifiedBy: status === "Verified" ? "CA. Milind Gothal" : d.verifiedBy,
                uploadedAt:
                  status === "Received" && !d.uploadedAt
                    ? new Date().toISOString().slice(0, 10)
                    : d.uploadedAt,
                ...extra,
              }
            : d
        ),
        activities: doc
          ? logActivity(prev, "Document Center", `Marked "${doc.title}" as ${status}`, "Document", doc.clientId)
          : prev.activities,
      };
    });
    pushToast({ title: `Document marked ${status}`, variant: status === "Rejected" ? "warning" : "success" });
  };

  const generateDocumentRequest = (
    clientId: string,
    categories: DocumentItem["category"][],
    financialYear: string
  ) => {
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === clientId);
      const staff = prev.staff.find((s) => s.id === client?.assignedStaffId);
      const createdDocs: DocumentItem[] = categories.map((cat) => ({
        id: generateId("doc"),
        clientId,
        title: `${cat} — ${financialYear} Checklist Request`,
        category: cat,
        financialYear,
        status: "Pending",
        requestedAt: new Date().toISOString().slice(0, 10),
        previewSummary: `Requested via CAFlow Smart Checklist. Assigned to ${staff?.name || "Desk"}.`,
      }));

      const waMsg: WhatsAppMessage = {
        id: generateId("wa"),
        clientId,
        templateType: "Document Pending Reminder",
        recipientPhone: client?.phone || "+91 98000 00000",
        body: `Namaste ${client?.name || "Client"},\n\nGothal & Co. has generated a document checklist for ${financialYear}:\n• ${categories.join(
          "\n• "
        )}\n\nKindly upload them via your CAFlow Client Portal.\n\nRegards,\nGothal & Co.`,
        sentAt: new Date().toISOString(),
        status: "Simulated Sent",
        triggeredBy: "Smart Document Checklist",
      };

      return {
        ...prev,
        documents: [...createdDocs, ...prev.documents],
        whatsappMessages: [waMsg, ...prev.whatsappMessages],
        activities: logActivity(
          prev,
          "CAFlow Checklist",
          `Sent ${categories.length}-item document checklist to ${client?.name || "client"} (Demo WhatsApp)`,
          "Document",
          clientId
        ),
      };
    });
    pushToast({
      title: "Checklist & Demo Reminder Sent",
      description: `${categories.length} document request(s) logged and simulated WhatsApp notification queued.`,
      variant: "success",
    });
  };

  const addCompliance = (data: Omit<ComplianceRecord, "id">) => {
    const rec: ComplianceRecord = { ...data, id: generateId("cmp") };
    setState((prev) => ({
      ...prev,
      compliances: [rec, ...prev.compliances],
      activities: logActivity(prev, "Compliance Desk", `Added ${rec.title} (${rec.dueDate})`, "Compliance", rec.clientId),
    }));
    pushToast({ title: "Compliance deadline added", variant: "success" });
  };

  const updateCompliance = (id: string, patch: Partial<ComplianceRecord>) => {
    setState((prev) => {
      const rec = prev.compliances.find((c) => c.id === id);
      return {
        ...prev,
        compliances: prev.compliances.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        activities: rec
          ? logActivity(
              prev,
              "Compliance Desk",
              `Updated ${rec.title}${patch.status ? ` → ${patch.status}` : ""}`,
              "Compliance",
              rec.clientId
            )
          : prev.activities,
      };
    });
    pushToast({ title: "Compliance record updated", variant: "success" });
  };

  const addStaffMember = (data: Omit<StaffMember, "id">) => {
    const member: StaffMember = { ...data, id: generateId("stf") };
    setState((prev) => ({
      ...prev,
      staff: [...prev.staff, member],
      activities: logActivity(prev, "CA. Milind Gothal", `Added team member ${member.name} (${member.role})`, "Task"),
    }));
    pushToast({ title: "Employee added", description: `${member.name} joined the roster.`, variant: "success" });
  };

  const addTask = (data: Omit<TaskItem, "id" | "createdAt">): TaskItem => {
    const task: TaskItem = {
      ...data,
      id: generateId("tsk"),
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => {
      const assignee = prev.staff.find((s) => s.id === task.assignedStaffId);
      return {
        ...prev,
        tasks: [task, ...prev.tasks],
        activities: logActivity(
          prev,
          "CA. Milind Gothal",
          `Assigned "${task.title}" to ${assignee?.name || "Staff"}`,
          "Task",
          task.clientId
        ),
      };
    });
    pushToast({ title: "Task assigned", description: task.title, variant: "success" });
    return task;
  };

  const updateTaskStatus = (id: string, status: TaskStatus) => {
    setState((prev) => {
      const task = prev.tasks.find((t) => t.id === id);
      return {
        ...prev,
        tasks: prev.tasks.map((t) => (t.id === id ? { ...t, status } : t)),
        activities: task
          ? logActivity(prev, "Task Board", `Moved "${task.title}" to ${status}`, "Task", task.clientId)
          : prev.activities,
      };
    });
    pushToast({ title: `Task moved to ${status}`, variant: "success" });
  };

  const updateTask = (id: string, patch: Partial<TaskItem>) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    }));
    pushToast({ title: "Task updated", variant: "success" });
  };

  const deleteTask = (id: string) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.filter((t) => t.id !== id),
    }));
    pushToast({ title: "Task removed", variant: "info" });
  };

  const addInvoice = (data: Omit<Invoice, "id" | "invoiceNumber">): Invoice => {
    const seq = 1046 + state.invoices.length;
    const inv: Invoice = {
      ...data,
      id: generateId("inv"),
      invoiceNumber: `GC/26-27/${seq}`,
    };
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === inv.clientId);
      return {
        ...prev,
        invoices: [inv, ...prev.invoices],
        activities: logActivity(
          prev,
          "Billing Desk",
          `Generated invoice ${inv.invoiceNumber} for ${client?.name || "Client"}`,
          "Billing",
          inv.clientId
        ),
      };
    });
    pushToast({ title: "Invoice generated", description: inv.invoiceNumber, variant: "success" });
    return inv;
  };

  const updateInvoiceStatus = (id: string, status: InvoiceStatus, paymentMethod?: string) => {
    setState((prev) => {
      const inv = prev.invoices.find((i) => i.id === id);
      return {
        ...prev,
        invoices: prev.invoices.map((i) =>
          i.id === id
            ? {
                ...i,
                status,
                paidDate: status === "Paid" ? new Date().toISOString().slice(0, 10) : undefined,
                paymentMethod: status === "Paid" ? paymentMethod || "NEFT / UPI" : undefined,
              }
            : i
        ),
        activities: inv
          ? logActivity(prev, "Billing Desk", `Marked ${inv.invoiceNumber} as ${status}`, "Billing", inv.clientId)
          : prev.activities,
      };
    });
    pushToast({ title: `Invoice marked ${status}`, variant: "success" });
  };

  const addAppointment = (data: Omit<Appointment, "id">): Appointment => {
    const apt: Appointment = { ...data, id: generateId("apt") };
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === apt.clientId);
      return {
        ...prev,
        appointments: [apt, ...prev.appointments],
        activities: logActivity(
          prev,
          "Appointments",
          `Scheduled ${apt.type} with ${client?.name || "Client"} on ${apt.date}`,
          "Appointment",
          apt.clientId
        ),
      };
    });
    pushToast({ title: "Appointment scheduled", variant: "success" });
    return apt;
  };

  const updateAppointmentStatus = (id: string, status: AppointmentStatus) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    pushToast({ title: `Appointment ${status}`, variant: "success" });
  };

  const addInvestment = (data: Omit<InvestmentRecord, "id">) => {
    const rec: InvestmentRecord = { ...data, id: generateId("invst") };
    setState((prev) => ({
      ...prev,
      investments: [rec, ...prev.investments],
      activities: logActivity(prev, "Advisory Desk", `Added follow-up for ${rec.policyName}`, "Client", rec.clientId),
    }));
    pushToast({ title: "Policy / investment follow-up added", variant: "success" });
  };

  const updateInvestmentStatus = (id: string, followUpStatus: FollowUpStatus) => {
    setState((prev) => ({
      ...prev,
      investments: prev.investments.map((r) => (r.id === id ? { ...r, followUpStatus } : r)),
    }));
    pushToast({ title: `Follow-up marked ${followUpStatus}`, variant: "success" });
  };

  const sendDemoWhatsApp = (data: Omit<WhatsAppMessage, "id" | "sentAt" | "status">): WhatsAppMessage => {
    const msg: WhatsAppMessage = {
      ...data,
      id: generateId("wa"),
      sentAt: new Date().toISOString(),
      status: "Simulated Sent",
    };
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === msg.clientId);
      return {
        ...prev,
        whatsappMessages: [msg, ...prev.whatsappMessages],
        activities: logActivity(
          prev,
          msg.triggeredBy,
          `Simulated WhatsApp (${msg.templateType}) to ${client?.name || msg.recipientPhone}`,
          "WhatsApp",
          msg.clientId
        ),
      };
    });
    pushToast({
      title: "Demo WhatsApp Sent (Simulated)",
      description: "Live WhatsApp delivery requires an approved WhatsApp Business API integration.",
      variant: "info",
    });
    return msg;
  };

  const addClientQuery = (clientId: string, subject: string, message: string) => {
    const q: ClientQuery = {
      id: generateId("qry"),
      clientId,
      subject,
      message,
      createdAt: new Date().toISOString(),
      status: "Open",
    };
    setState((prev) => {
      const client = prev.clients.find((c) => c.id === clientId);
      return {
        ...prev,
        clientQueries: [q, ...prev.clientQueries],
        activities: logActivity(prev, client?.name || "Client Portal", `Submitted query: ${subject}`, "Portal", clientId),
      };
    });
    pushToast({ title: "Query submitted to Gothal & Co.", variant: "success" });
  };

  const answerClientQuery = (queryId: string, reply: string) => {
    setState((prev) => ({
      ...prev,
      clientQueries: prev.clientQueries.map((q) =>
        q.id === queryId ? { ...q, status: "Answered", reply } : q
      ),
    }));
    pushToast({ title: "Reply posted to Client Portal", variant: "success" });
  };

  const updateSettings = (patch: Partial<FirmSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
    pushToast({ title: "Practice settings saved", variant: "success" });
  };

  return (
    <CAFlowContext.Provider
      value={{
        state,
        hydrated,
        quickAction,
        setQuickAction,
        toasts,
        pushToast,
        dismissToast,
        kpis,
        dismissWelcome,
        reopenWelcome,
        setGuidedTour,
        setPortalClient,
        resetDemoData,
        markAllNotificationsRead,
        addClient,
        updateClient,
        deleteClient,
        addDocument,
        updateDocumentStatus,
        generateDocumentRequest,
        addCompliance,
        updateCompliance,
        addStaffMember,
        addTask,
        updateTaskStatus,
        updateTask,
        deleteTask,
        addInvoice,
        updateInvoiceStatus,
        addAppointment,
        updateAppointmentStatus,
        addInvestment,
        updateInvestmentStatus,
        sendDemoWhatsApp,
        addClientQuery,
        answerClientQuery,
        updateSettings,
      }}
    >
      {children}
    </CAFlowContext.Provider>
  );
}

export function useCAFlow() {
  const ctx = useContext(CAFlowContext);
  if (!ctx) {
    throw new Error("useCAFlow must be used inside CAFlowProvider");
  }
  return ctx;
}
