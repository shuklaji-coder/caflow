"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  FileWarning,
  CalendarClock,
  MessageCircleQuestion,
  ReceiptIndianRupee,
  UploadCloud,
  LogOut,
  Lock,
  Send,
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
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import { AppointmentType, DocumentCategory, DocumentItem } from "@/types/caflow";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { downloadInvoicePDF } from "@/lib/pdf";

export default function ClientPortalPage() {
  const {
    state,
    setPortalClient,
    addDocument,
    updateDocumentStatus,
    addAppointment,
    addClientQuery,
    pushToast,
  } = useCAFlow();

  const [loggedIn, setLoggedIn] = useState(true);
  const [loginClientId, setLoginClientId] = useState(state.portalClientId || "cli-1");
  const [loginPasscode, setLoginPasscode] = useState("DEMO-2026");

  // Upload state
  const [uploadCat, setUploadCat] = useState<DocumentCategory>("GST Returns");
  const [uploadTitle, setUploadTitle] = useState("");
  const [uploadModalDoc, setUploadModalDoc] = useState<DocumentItem | null>(null);

  // Appointment Request state
  const [aptType, setAptType] = useState<AppointmentType>("GST Review");
  const [aptDate, setAptDate] = useState("2026-12-26");
  const [aptTime, setAptTime] = useState("11:30");
  const [aptNotes, setAptNotes] = useState("");

  // Query state
  const [qSubject, setQSubject] = useState("");
  const [qMessage, setQMessage] = useState("");

  const client = state.clients.find((c) => c.id === state.portalClientId) || state.clients[0];

  const clientDocs = useMemo(
    () => state.documents.filter((d) => d.clientId === client?.id),
    [state.documents, client?.id]
  );
  const pendingDocs = useMemo(
    () => clientDocs.filter((d) => d.status === "Pending" || d.status === "Rejected"),
    [clientDocs]
  );
  const availableDocs = useMemo(
    () => clientDocs.filter((d) => d.status === "Verified" || d.status === "Received"),
    [clientDocs]
  );
  const clientCompliances = useMemo(
    () => state.compliances.filter((c) => c.clientId === client?.id),
    [state.compliances, client?.id]
  );
  const clientInvoices = useMemo(
    () => state.invoices.filter((i) => i.clientId === client?.id),
    [state.invoices, client?.id]
  );
  const clientQueries = useMemo(
    () => state.clientQueries.filter((q) => q.clientId === client?.id),
    [state.clientQueries, client?.id]
  );

  if (!loggedIn) {
    return (
      <div className="mx-auto max-w-md py-10">
        <Card className="overflow-hidden">
          <div className="bg-navy-900 px-6 py-6 text-white">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-300">
                Client Self-Service Portal
              </span>
              <Lock className="h-4 w-4 text-navy-200" />
            </div>
            <h1 className="mt-2 text-xl font-semibold">Gothal &amp; Co. Client Sign In</h1>
            <p className="mt-1 text-xs text-navy-200">
              Select any demo client account to preview their self-service workspace.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setPortalClient(loginClientId);
              setLoggedIn(true);
              pushToast({ title: "Signed in to Client Portal (Demo)", variant: "success" });
            }}
            className="space-y-4 p-6"
          >
            <Field label="Select Demo Client Account">
              <Select value={loginClientId} onChange={(e) => setLoginClientId(e.target.value)}>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.pan})
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Demo OTP / Access Code">
              <Input
                value={loginPasscode}
                onChange={(e) => setLoginPasscode(e.target.value)}
                placeholder="DEMO-2026"
              />
            </Field>
            <Button type="submit" className="w-full" variant="secondary">
              Enter Client Portal
            </Button>
            <div className="text-center">
              <Link href="/" className="text-xs font-medium text-ink-muted hover:text-ink">
                ← Return to Owner Dashboard
              </Link>
            </div>
          </form>
        </Card>
      </div>
    );
  }

  const handlePortalFileUpload = (file: File | null, targetPendingDoc?: DocumentItem) => {
    const fileName = file?.name || `${uploadCat.replace(/\s+/g, "_")}_ClientUpload.pdf`;
    if (targetPendingDoc) {
      updateDocumentStatus(targetPendingDoc.id, "Received", {
        fileName,
        fileSize: file ? `${Math.max(20, Math.round(file.size / 1024))} KB` : "1.1 MB",
        uploadedAt: new Date().toISOString().slice(0, 10),
        previewSummary: `Uploaded by ${client.contactPerson} via Client Portal.`,
      });
      setUploadModalDoc(null);
      return;
    }

    addDocument({
      clientId: client.id,
      title: uploadTitle.trim() || fileName.replace(/\.[^/.]+$/, ""),
      category: uploadCat,
      financialYear: "FY 2026-27",
      status: "Received",
      fileName,
      fileSize: file ? `${Math.max(20, Math.round(file.size / 1024))} KB` : "940 KB",
      uploadedAt: new Date().toISOString().slice(0, 10),
      previewSummary: `Submitted by ${client.contactPerson} via CAFlow Client Portal.`,
    });
    setUploadTitle("");
  };

  const handleDownloadSampleDoc = (doc: DocumentItem) => {
    const text = `GOTHAL & CO. — CLIENT PORTAL DOCUMENT\nClient: ${client.name}\nDocument: ${doc.title}\nCategory: ${doc.category}\nStatus: ${doc.status}\n`;
    const blob = new Blob([text], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${doc.fileName || doc.title}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Portal Banner & Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-navy-200 bg-navy-900 p-4 text-white shadow-sm sm:p-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="border-brand-400/40 bg-brand-600 text-white">
              CLIENT SELF-SERVICE PORTAL (DEMO)
            </Badge>
            <span className="text-xs text-navy-200">PAN: {client.pan}</span>
          </div>
          <h1 className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
            Namaste, {client.contactPerson}
          </h1>
          <p className="mt-0.5 text-sm text-navy-200">{client.name}</p>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2 sm:w-auto sm:gap-2.5">
          <Select
            value={client.id}
            onChange={(e) => setPortalClient(e.target.value)}
            className="h-9 w-full border-navy-700 bg-navy-800 text-xs text-white sm:w-64"
          >
            {state.clients.map((c) => (
              <option key={c.id} value={c.id}>
                Switch Demo Client: {c.name}
              </option>
            ))}
          </Select>
          <Button
            size="sm"
            variant="outline"
            className="border-navy-700 bg-navy-800 text-white hover:bg-navy-700"
            onClick={() => setLoggedIn(false)}
          >
            <LogOut className="h-3.5 w-3.5" />
            Demo Login
          </Button>
          <Link
            href="/"
            className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-brand-600 px-3 text-xs font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Owner Dashboard
          </Link>
        </div>
      </div>

      {/* Simple 4-Metric Client Summary */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Pending Uploads</span>
            <FileWarning className="h-4 w-4 text-amber-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">{pendingDocs.length}</div>
          <div className="mt-1 text-[11px] text-ink-muted">Requested by Gothal &amp; Co.</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Active Filings</span>
            <CalendarClock className="h-4 w-4 text-brand-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {clientCompliances.filter((c) => c.status !== "Completed").length}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">Tracked in real time</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Verified Documents</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">{availableDocs.length}</div>
          <div className="mt-1 text-[11px] text-ink-muted">Ready to download</div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Open Invoices</span>
            <ReceiptIndianRupee className="h-4 w-4 text-navy-900" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {formatINR(
              clientInvoices
                .filter((i) => i.status !== "Paid")
                .reduce((s, i) => s + i.totalAmount, 0)
            )}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">View &amp; download PDFs</div>
        </Card>
      </div>

      {/* Pending Documents + Quick Upload */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <CardHeader
            title="Action Required: Pending Documents"
            subtitle="Upload requested files directly to your CA team"
          />
          <div className="divide-y divide-surface-border">
            {pendingDocs.length === 0 ? (
              <div className="p-6 text-center text-xs text-emerald-700 font-medium">
                All requested documents have been submitted! Thank you.
              </div>
            ) : (
              pendingDocs.map((doc) => (
                <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-amber-600" />
                      <span className="text-xs font-semibold text-ink">{doc.title}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">
                      {doc.category} • {doc.financialYear}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusToVariant(doc.status)}>{doc.status}</Badge>
                    <Button size="sm" variant="secondary" onClick={() => setUploadModalDoc(doc)}>
                      <UploadCloud className="h-3.5 w-3.5" />
                      Upload Now
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-5">
          <CardHeader title="Upload Additional Document" subtitle="Share any statement or voucher anytime" />
          <div className="space-y-3 p-5">
            <Field label="Document Title">
              <Input
                value={uploadTitle}
                onChange={(e) => setUploadTitle(e.target.value)}
                placeholder="e.g., Dec 2026 Sales Invoices"
              />
            </Field>
            <Field label="Category">
              <Select
                value={uploadCat}
                onChange={(e) => setUploadCat(e.target.value as DocumentCategory)}
              >
                <option value="Bank Statements">Bank Statements</option>
                <option value="GST Returns">GST Returns</option>
                <option value="Income Tax Returns">Income Tax Returns</option>
                <option value="TDS Documents">TDS Documents</option>
                <option value="Audit Documents">Audit Documents</option>
                <option value="Other Documents">Other Documents</option>
              </Select>
            </Field>
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-border bg-surface-bg p-5 text-center hover:border-brand-500">
              <input
                type="file"
                className="hidden"
                onChange={(e) => handlePortalFileUpload(e.target.files?.[0] || null)}
              />
              <UploadCloud className="h-6 w-6 text-brand-600" />
              <span className="mt-1.5 text-xs font-semibold text-ink">
                Click to select file &amp; submit
              </span>
            </label>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => handlePortalFileUpload(null)}
            >
              Simulate Quick Upload
            </Button>
          </div>
        </Card>
      </div>

      {/* Service Status + Invoices + Available Downloads */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-4">
          <CardHeader title="Service & Filing Status" subtitle="Live progress from Gothal & Co." />
          <div className="divide-y divide-surface-border">
            {clientCompliances.length === 0 ? (
              <div className="p-5 text-xs text-ink-muted">No active filings scheduled.</div>
            ) : (
              clientCompliances.map((c) => (
                <div key={c.id} className="flex items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <div className="text-xs font-semibold text-ink">{c.title}</div>
                    <div className="text-[11px] text-ink-muted">Due {formatDate(c.dueDate)}</div>
                  </div>
                  <Badge variant={statusToVariant(c.status)}>{c.status}</Badge>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader title="Your Invoices" subtitle="Download PDF fee statements" />
          <div className="divide-y divide-surface-border">
            {clientInvoices.length === 0 ? (
              <div className="p-5 text-xs text-ink-muted">No invoices issued yet.</div>
            ) : (
              clientInvoices.map((inv) => (
                <div key={inv.id} className="flex items-center justify-between gap-2 px-5 py-3">
                  <div>
                    <div className="font-mono text-xs font-semibold text-ink">{inv.invoiceNumber}</div>
                    <div className="text-[11px] text-ink-muted">{inv.serviceDescription}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right">
                      <div className="tabular-nums text-xs font-semibold text-ink">
                        {formatINR(inv.totalAmount)}
                      </div>
                      <Badge variant={statusToVariant(inv.status)}>{inv.status}</Badge>
                    </div>
                    <button
                      onClick={() => downloadInvoicePDF(inv, client, state.settings)}
                      className="rounded-lg border border-surface-border p-1.5 text-ink-secondary hover:bg-slate-50"
                      title="Download Invoice PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader title="Available Vault Documents" subtitle="Verified copies ready to download" />
          <div className="divide-y divide-surface-border">
            {availableDocs.length === 0 ? (
              <div className="p-5 text-xs text-ink-muted">No verified files available yet.</div>
            ) : (
              availableDocs.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between gap-2 px-5 py-3">
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">{doc.title}</div>
                    <div className="text-[11px] text-ink-muted">{doc.category}</div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleDownloadSampleDoc(doc)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Get
                  </Button>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Request Appointment + Submit Queries */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="lg:col-span-5">
          <CardHeader title="Request an Appointment" subtitle="Book a slot with your assigned CA team" />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              addAppointment({
                clientId: client.id,
                type: aptType,
                date: aptDate,
                time: aptTime,
                durationMinutes: 30,
                assignedStaffId: client.assignedStaffId,
                mode: "Video Call",
                status: "Pending",
                notes: aptNotes.trim() || "Requested via Client Self-Service Portal.",
              });
              setAptNotes("");
            }}
            className="space-y-3 p-5"
          >
            <Field label="Consultation Topic">
              <Select value={aptType} onChange={(e) => setAptType(e.target.value as AppointmentType)}>
                <option value="Tax Consultation">Tax Consultation</option>
                <option value="GST Review">GST Review</option>
                <option value="Audit Planning">Audit Planning</option>
                <option value="Notice & Scrutiny">Notice &amp; Scrutiny</option>
                <option value="Investment Review">Investment Review</option>
              </Select>
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Preferred Date">
                <Input type="date" value={aptDate} onChange={(e) => setAptDate(e.target.value)} />
              </Field>
              <Field label="Preferred Time">
                <Input type="time" value={aptTime} onChange={(e) => setAptTime(e.target.value)} />
              </Field>
            </div>
            <Field label="Discussion Notes">
              <Textarea
                rows={2}
                value={aptNotes}
                onChange={(e) => setAptNotes(e.target.value)}
                placeholder="Briefly describe what you want to discuss..."
              />
            </Field>
            <Button type="submit" className="w-full">
              Request Appointment Slot
            </Button>
          </form>
        </Card>

        <Card className="lg:col-span-7">
          <CardHeader title="Ask Gothal & Co. (Client Queries)" subtitle="Direct Q&A thread with your CA desk" />
          <div className="grid gap-4 p-5 md:grid-cols-2">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!qSubject.trim() || !qMessage.trim()) return;
                addClientQuery(client.id, qSubject.trim(), qMessage.trim());
                setQSubject("");
                setQMessage("");
              }}
              className="space-y-3"
            >
              <Field label="Query Subject" required>
                <Input
                  required
                  value={qSubject}
                  onChange={(e) => setQSubject(e.target.value)}
                  placeholder="e.g., Advance Tax Q3 payment challan"
                />
              </Field>
              <Field label="Message" required>
                <Textarea
                  required
                  rows={3}
                  value={qMessage}
                  onChange={(e) => setQMessage(e.target.value)}
                  placeholder="Write your question for CA Milind's team..."
                />
              </Field>
              <Button type="submit" variant="secondary">
                <Send className="h-3.5 w-3.5" />
                Submit Query
              </Button>
            </form>

            <div className="space-y-2.5">
              <div className="text-xs font-semibold text-ink">Recent Queries</div>
              {clientQueries.length === 0 ? (
                <div className="rounded-lg border border-dashed border-surface-border p-4 text-xs text-ink-muted">
                  No queries submitted yet.
                </div>
              ) : (
                clientQueries.map((q) => (
                  <div key={q.id} className="rounded-xl border border-surface-border bg-surface-bg p-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink">
                        <MessageCircleQuestion className="h-3.5 w-3.5 text-brand-600" />
                        {q.subject}
                      </span>
                      <Badge variant={statusToVariant(q.status)}>{q.status}</Badge>
                    </div>
                    <p className="mt-1 text-[11px] text-ink-secondary">{q.message}</p>
                    {q.reply && (
                      <div className="mt-2 rounded-lg border border-emerald-200 bg-white p-2 text-[11px] text-emerald-900">
                        <strong>Gothal &amp; Co. Reply:</strong> {q.reply}
                      </div>
                    )}
                    <div className="mt-1 text-[10px] text-ink-muted">{formatDateTime(q.createdAt)}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        </Card>
      </div>

      {/* Fulfill Pending Document Modal */}
      <Modal
        open={Boolean(uploadModalDoc)}
        onClose={() => setUploadModalDoc(null)}
        title={`Upload: ${uploadModalDoc?.title}`}
        subtitle="Submit requested file directly to Gothal & Co."
        maxWidth="max-w-md"
      >
        {uploadModalDoc && (
          <div className="space-y-4">
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-surface-border bg-surface-bg p-6 text-center hover:border-brand-600">
              <input
                type="file"
                className="hidden"
                onChange={(e) => handlePortalFileUpload(e.target.files?.[0] || null, uploadModalDoc)}
              />
              <UploadCloud className="h-7 w-7 text-brand-600" />
              <span className="mt-2 text-xs font-semibold text-ink">Choose file from device</span>
            </label>
            <Button
              variant="secondary"
              className="w-full"
              onClick={() => handlePortalFileUpload(null, uploadModalDoc)}
            >
              Simulate Instant Demo Upload
            </Button>
          </div>
        )}
      </Modal>
    </div>
  );
}
