"use client";

import React, { useState } from "react";
import { z } from "zod";
import { useCAFlow } from "@/context/CAFlowContext";
import { Button, Field, Input, Modal, Select, Textarea } from "@/components/ui/Primitives";
import {
  AppointmentType,
  ClientType,
  DocumentCategory,
  PriorityLevel,
  ServiceType,
  WhatsAppTemplateType,
} from "@/types/caflow";
import { DEMO_WHATSAPP_TEMPLATES } from "@/data/seed";

const CLIENT_SCHEMA = z.object({
  name: z.string().min(2, "Business or client name is required"),
  contactPerson: z.string().min(2, "Contact person is required"),
  pan: z.string().min(6, "Enter demo PAN identifier"),
  email: z.string().email("Valid email required"),
  phone: z.string().min(8, "Phone number required"),
  city: z.string().min(2, "City required"),
});

const SERVICE_OPTIONS: ServiceType[] = [
  "GST Filing",
  "Income Tax",
  "TDS Compliance",
  "Statutory Audit",
  "Tax Audit",
  "ROC Filing",
  "Accounting & Bookkeeping",
  "Advisory",
];

const DOC_CATEGORIES: DocumentCategory[] = [
  "PAN Card",
  "Aadhaar",
  "Bank Statements",
  "GST Returns",
  "Income Tax Returns",
  "Form 16",
  "TDS Documents",
  "Audit Documents",
  "Financial Statements",
  "Other Documents",
];

export function QuickActionsModal() {
  const {
    state,
    quickAction,
    setQuickAction,
    addClient,
    addDocument,
    addTask,
    addInvoice,
    addAppointment,
    sendDemoWhatsApp,
  } = useCAFlow();

  // Client form state
  const [cName, setCName] = useState("");
  const [cContact, setCContact] = useState("");
  const [cPan, setCPan] = useState("DEMONEW01A");
  const [cGstin, setCGstin] = useState("");
  const [cEmail, setCEmail] = useState("");
  const [cPhone, setCPhone] = useState("+91 98220 00000");
  const [cCity, setCCity] = useState("Pune");
  const [cType, setCType] = useState<ClientType>("Private Limited");
  const [cStaff, setCStaff] = useState(state.staff[0]?.id || "stf-1");
  const [cServices, setCServices] = useState<ServiceType[]>(["GST Filing", "Income Tax"]);
  const [cError, setCError] = useState<Record<string, string>>({});

  // Document form state
  const [dClient, setDClient] = useState(state.clients[0]?.id || "cli-1");
  const [dTitle, setDTitle] = useState("");
  const [dCat, setDCat] = useState<DocumentCategory>("Bank Statements");
  const [dFy, setDFy] = useState("FY 2026-27");
  const [dFileName, setDFileName] = useState("");

  // Task form state
  const [tTitle, setTTitle] = useState("");
  const [tDesc, setTDesc] = useState("");
  const [tClient, setTClient] = useState(state.clients[0]?.id || "");
  const [tStaff, setTStaff] = useState(state.staff[0]?.id || "stf-1");
  const [tDue, setTDue] = useState("2026-12-28");
  const [tPriority, setTPriority] = useState<PriorityLevel>("High");

  // Invoice form state
  const [iClient, setIClient] = useState(state.clients[0]?.id || "cli-1");
  const [iDesc, setIDesc] = useState("Monthly GST & Accounting Retainer");
  const [iAmount, setIAmount] = useState("25000");
  const [iDue, setIDue] = useState("2027-01-05");

  // Appointment form state
  const [aClient, setAClient] = useState(state.clients[0]?.id || "cli-1");
  const [aType, setAType] = useState<AppointmentType>("Tax Consultation");
  const [aDate, setADate] = useState("2026-12-24");
  const [aTime, setATime] = useState("11:00");
  const [aStaff, setAStaff] = useState(state.staff[0]?.id || "stf-1");
  const [aNotes, setANotes] = useState("");

  // Reminder form state
  const [rClient, setRClient] = useState(state.clients[0]?.id || "cli-1");
  const [rTpl, setRTpl] = useState<WhatsAppTemplateType>("Document Pending Reminder");
  const [rNote, setRNote] = useState("");

  const close = () => {
    setQuickAction(null);
    setCError({});
  };

  const handleAddClient = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = CLIENT_SCHEMA.safeParse({
      name: cName.trim(),
      contactPerson: cContact.trim(),
      pan: cPan.trim(),
      email: cEmail.trim(),
      phone: cPhone.trim(),
      city: cCity.trim(),
    });
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      parsed.error.issues.forEach((iss) => {
        const key = String(iss.path[0] || "form");
        errs[key] = iss.message;
      });
      setCError(errs);
      return;
    }
    addClient({
      name: cName.trim(),
      contactPerson: cContact.trim(),
      pan: cPan.trim().toUpperCase(),
      gstin: cGstin.trim().toUpperCase() || undefined,
      email: cEmail.trim(),
      phone: cPhone.trim(),
      address: `${cCity.trim()} Business District`,
      city: cCity.trim(),
      clientType: cType,
      services: cServices.length ? cServices : ["GST Filing"],
      assignedStaffId: cStaff,
      onboardingDate: new Date().toISOString().slice(0, 10),
      status: "Active",
      annualRetainer: 96000,
    });
    setCName("");
    setCContact("");
    setCEmail("");
    close();
  };

  const handleUploadDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dTitle.trim()) return;
    addDocument({
      clientId: dClient,
      title: dTitle.trim(),
      category: dCat,
      financialYear: dFy,
      status: "Received",
      fileName: dFileName || `${dCat.replace(/\s+/g, "_")}_${dFy.replace(/\s+/g, "")}.pdf`,
      fileSize: "1.4 MB",
      fileType: "application/pdf",
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewSummary: "Uploaded via CAFlow Quick Action desk.",
    });
    setDTitle("");
    setDFileName("");
    close();
  };

  const handleAssignTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!tTitle.trim()) return;
    addTask({
      title: tTitle.trim(),
      description: tDesc.trim() || "Assigned from CAFlow Quick Actions.",
      clientId: tClient || undefined,
      assignedStaffId: tStaff,
      dueDate: tDue,
      priority: tPriority,
      status: "To Do",
      category: "GST Filing",
    });
    setTTitle("");
    setTDesc("");
    close();
  };

  const handleGenerateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(1000, Number(iAmount) || 0);
    addInvoice({
      clientId: iClient,
      serviceDescription: iDesc.trim() || "Professional CA Retainer",
      items: [{ description: iDesc.trim() || "Professional CA Retainer", amount: amt }],
      amount: amt,
      taxAmount: 0,
      totalAmount: amt,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: iDue,
      status: "Unpaid",
    });
    close();
  };

  const handleBookAppointment = (e: React.FormEvent) => {
    e.preventDefault();
    addAppointment({
      clientId: aClient,
      type: aType,
      date: aDate,
      time: aTime,
      durationMinutes: 45,
      assignedStaffId: aStaff,
      mode: "In-Office",
      status: "Confirmed",
      notes: aNotes.trim() || "Scheduled via Quick Actions.",
    });
    setANotes("");
    close();
  };

  const handleSendReminder = (e: React.FormEvent) => {
    e.preventDefault();
    const client = state.clients.find((c) => c.id === rClient);
    const tpl = DEMO_WHATSAPP_TEMPLATES[rTpl].body
      .replace(/{{client_name}}/g, client?.name || "Client")
      .replace(/{{service_name}}/g, client?.services[0] || "GST Filing")
      .replace(/{{due_date}}/g, "28 Dec 2026")
      .replace(/{{invoice_no}}/g, "GC/26-27/1041")
      .replace(/{{amount}}/g, "₹45,000")
      .replace(/{{staff_name}}/g, "CA. Milind Gothal");

    sendDemoWhatsApp({
      clientId: rClient,
      templateType: rTpl,
      recipientPhone: client?.phone || "+91 98220 00000",
      body: rNote.trim() ? `${tpl}\n\nNote: ${rNote.trim()}` : tpl,
      triggeredBy: "CA. Milind Gothal (Quick Action)",
    });
    setRNote("");
    close();
  };

  return (
    <>
      <Modal
        open={quickAction === "add-client"}
        onClose={close}
        title="Add New Client"
        subtitle="Onboard a client into Gothal & Co. CRM (use fictional demo PAN/GSTIN)"
      >
        <form onSubmit={handleAddClient} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Full Name / Business Name" required error={cError.name}>
              <Input
                value={cName}
                onChange={(e) => setCName(e.target.value)}
                placeholder="e.g., Deccan Precision Tools Pvt. Ltd."
              />
            </Field>
            <Field label="Primary Contact Person" required error={cError.contactPerson}>
              <Input
                value={cContact}
                onChange={(e) => setCContact(e.target.value)}
                placeholder="e.g., Sanjay Kulkarni"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Demo PAN" required error={cError.pan}>
              <Input value={cPan} onChange={(e) => setCPan(e.target.value)} placeholder="DEMONEW01A" />
            </Field>
            <Field label="Demo GSTIN (Optional)">
              <Input value={cGstin} onChange={(e) => setCGstin(e.target.value)} placeholder="27DEMONEW01A1Z5" />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Email" required error={cError.email}>
              <Input value={cEmail} onChange={(e) => setCEmail(e.target.value)} placeholder="accounts@company.demo" />
            </Field>
            <Field label="Phone / WhatsApp" required error={cError.phone}>
              <Input value={cPhone} onChange={(e) => setCPhone(e.target.value)} />
            </Field>
            <Field label="City" required error={cError.city}>
              <Input value={cCity} onChange={(e) => setCCity(e.target.value)} />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client Type">
              <Select value={cType} onChange={(e) => setCType(e.target.value as ClientType)}>
                <option value="Private Limited">Private Limited</option>
                <option value="LLP">LLP</option>
                <option value="Partnership">Partnership</option>
                <option value="Proprietorship">Proprietorship</option>
                <option value="Individual / HUF">Individual / HUF</option>
                <option value="Trust / NGO">Trust / NGO</option>
              </Select>
            </Field>
            <Field label="Assigned Accountant">
              <Select value={cStaff} onChange={(e) => setCStaff(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} — {s.role}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Services">
            <div className="flex flex-wrap gap-1.5">
              {SERVICE_OPTIONS.map((svc) => {
                const active = cServices.includes(svc);
                return (
                  <button
                    type="button"
                    key={svc}
                    onClick={() =>
                      setCServices((prev) =>
                        prev.includes(svc) ? prev.filter((x) => x !== svc) : [...prev, svc]
                      )
                    }
                    className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-navy-900 bg-navy-900 text-white"
                        : "border-surface-border bg-white text-ink-secondary hover:bg-slate-50"
                    }`}
                  >
                    {svc}
                  </button>
                );
              })}
            </div>
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Save Client</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickAction === "upload-document"}
        onClose={close}
        title="Upload Document"
        subtitle="Add a client file directly into the Smart Document Center"
      >
        <form onSubmit={handleUploadDoc} className="space-y-3.5">
          <Field label="Client" required>
            <Select value={dClient} onChange={(e) => setDClient(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Document Title" required>
            <Input
              required
              value={dTitle}
              onChange={(e) => setDTitle(e.target.value)}
              placeholder="e.g., Bank Statement Dec 2026"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Category">
              <Select value={dCat} onChange={(e) => setDCat(e.target.value as DocumentCategory)}>
                {DOC_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Financial Year">
              <Select value={dFy} onChange={(e) => setDFy(e.target.value)}>
                <option value="FY 2026-27">FY 2026-27</option>
                <option value="FY 2025-26">FY 2025-26</option>
                <option value="Permanent">Permanent KYC</option>
              </Select>
            </Field>
          </div>
          <Field label="Select Local File (Optional Demo Attachment)">
            <input
              type="file"
              onChange={(e) => setDFileName(e.target.files?.[0]?.name || "")}
              className="block w-full text-xs text-ink-secondary file:mr-3 file:rounded-lg file:border file:border-surface-border file:bg-slate-50 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-ink"
            />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Upload to Vault</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickAction === "assign-task"}
        onClose={close}
        title="Assign Task to Staff"
        subtitle="Creates a task card on the Staff Kanban board"
      >
        <form onSubmit={handleAssignTask} className="space-y-3.5">
          <Field label="Task Title" required>
            <Input
              required
              value={tTitle}
              onChange={(e) => setTTitle(e.target.value)}
              placeholder="e.g., Verify Q3 GST Input Tax Credit ledger"
            />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client (Optional)">
              <Select value={tClient} onChange={(e) => setTClient(e.target.value)}>
                <option value="">Internal Firm Task</option>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Assign To">
              <Select value={tStaff} onChange={(e) => setTStaff(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.role})
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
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
          </div>
          <Field label="Instructions">
            <Textarea
              rows={2}
              value={tDesc}
              onChange={(e) => setTDesc(e.target.value)}
              placeholder="Add specific checklist notes for the accountant..."
            />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Assign Task</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickAction === "generate-invoice"}
        onClose={close}
        title="Generate Fee Invoice"
        subtitle="Creates a demo invoice downloadable as PDF"
      >
        <form onSubmit={handleGenerateInvoice} className="space-y-3.5">
          <Field label="Select Client" required>
            <Select value={iClient} onChange={(e) => setIClient(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Service Description" required>
            <Input required value={iDesc} onChange={(e) => setIDesc(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Professional Fee (₹)" required>
              <Input
                type="number"
                min={500}
                required
                value={iAmount}
                onChange={(e) => setIAmount(e.target.value)}
              />
            </Field>
            <Field label="Due Date" required>
              <Input type="date" required value={iDue} onChange={(e) => setIDue(e.target.value)} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Generate Invoice</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickAction === "book-appointment"}
        onClose={close}
        title="Book Client Appointment"
        subtitle="Schedule consultation with CA Milind or team"
      >
        <form onSubmit={handleBookAppointment} className="space-y-3.5">
          <Field label="Client" required>
            <Select value={aClient} onChange={(e) => setAClient(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Appointment Type">
              <Select value={aType} onChange={(e) => setAType(e.target.value as AppointmentType)}>
                <option value="Tax Consultation">Tax Consultation</option>
                <option value="GST Review">GST Review</option>
                <option value="Audit Planning">Audit Planning</option>
                <option value="Notice & Scrutiny">Notice & Scrutiny</option>
                <option value="Onboarding Call">Onboarding Call</option>
                <option value="Investment Review">Investment Review</option>
              </Select>
            </Field>
            <Field label="Assigned CA / Staff">
              <Select value={aStaff} onChange={(e) => setAStaff(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Date">
              <Input type="date" value={aDate} onChange={(e) => setADate(e.target.value)} />
            </Field>
            <Field label="Time">
              <Input type="time" value={aTime} onChange={(e) => setATime(e.target.value)} />
            </Field>
          </div>
          <Field label="Agenda / Notes">
            <Textarea
              rows={2}
              value={aNotes}
              onChange={(e) => setANotes(e.target.value)}
              placeholder="Meeting agenda..."
            />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit">Confirm Appointment</Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={quickAction === "send-reminder"}
        onClose={close}
        title="Send Demo WhatsApp Reminder"
        subtitle="Simulated preview — live delivery requires approved WhatsApp Business API"
      >
        <form onSubmit={handleSendReminder} className="space-y-3.5">
          <Field label="Client">
            <Select value={rClient} onChange={(e) => setRClient(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.phone})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Reminder Template">
            <Select value={rTpl} onChange={(e) => setRTpl(e.target.value as WhatsAppTemplateType)}>
              {(Object.keys(DEMO_WHATSAPP_TEMPLATES) as WhatsAppTemplateType[]).map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Optional Custom Note">
            <Input
              value={rNote}
              onChange={(e) => setRNote(e.target.value)}
              placeholder="Add custom follow-up line..."
            />
          </Field>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-800">
            Demo Simulation: Message will be logged in WhatsApp Automation History. No external SMS/WhatsApp message is dispatched.
          </div>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Trigger Demo Send
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
