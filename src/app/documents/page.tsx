"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  UploadCloud,
  Search,
  FileText,
  CheckCircle2,
  XCircle,
  Eye,
  Download,
  ListChecks,
  AlertTriangle,
  Send,
  ArrowRight,
  FolderOpen,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  Field,
  Input,
  Modal,
  PageHeader,
  Select,
  statusToVariant,
} from "@/components/ui/Primitives";
import { DocumentCategory, DocumentItem, DocumentStatus } from "@/types/caflow";
import { formatDate } from "@/lib/utils";

const CATEGORIES: DocumentCategory[] = [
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

export default function DocumentCenterPage() {
  const { state, addDocument, updateDocumentStatus, generateDocumentRequest } = useCAFlow();

  const [search, setSearch] = useState("");
  const [clientFilter, setClientFilter] = useState("All");
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  // Drag & drop upload state
  const [dragActive, setDragActive] = useState(false);
  const [uploadClient, setUploadClient] = useState(state.clients[0]?.id || "cli-1");
  const [uploadCategory, setUploadCategory] = useState<DocumentCategory>("Bank Statements");
  const [uploadFy, setUploadFy] = useState("FY 2026-27");

  // Preview Modal
  const [previewDoc, setPreviewDoc] = useState<DocumentItem | null>(null);

  // Smart 5-Step Document Request Workflow Modal
  const [wizardOpen, setWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [reqClientId, setReqClientId] = useState(state.clients[0]?.id || "cli-1");
  const [reqFy, setReqFy] = useState("FY 2026-27");
  const [reqCategories, setReqCategories] = useState<DocumentCategory[]>([
    "Bank Statements",
    "GST Returns",
    "TDS Documents",
  ]);
  const [wizardCompleted, setWizardCompleted] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    const st = params.get("status");
    const wf = params.get("workflow");
    if (st) setStatusFilter(st);
    if (wf === "request") {
      setWizardStep(1);
      setWizardCompleted(false);
      setWizardOpen(true);
    }
  }, []);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.documents.filter((doc) => {
      const client = state.clients.find((c) => c.id === doc.clientId);
      const matchesQ =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        (client?.name.toLowerCase().includes(q) ?? false);
      const matchesClient = clientFilter === "All" || doc.clientId === clientFilter;
      const matchesCat = categoryFilter === "All" || doc.category === categoryFilter;
      const matchesStatus = statusFilter === "All" || doc.status === statusFilter;
      return matchesQ && matchesClient && matchesCat && matchesStatus;
    });
  }, [state.documents, state.clients, search, clientFilter, categoryFilter, statusFilter]);

  const stats = useMemo(() => {
    const total = state.documents.length;
    const verified = state.documents.filter((d) => d.status === "Verified").length;
    const received = state.documents.filter((d) => d.status === "Received").length;
    const pending = state.documents.filter((d) => d.status === "Pending").length;
    const rejected = state.documents.filter((d) => d.status === "Rejected").length;
    const pct = total ? Math.round(((verified + received) / total) * 100) : 100;
    return { total, verified, received, pending, rejected, pct };
  }, [state.documents]);

  // Missing document identification by client
  const missingClients = useMemo(() => {
    return state.clients
      .map((client) => {
        const missing = state.documents.filter(
          (d) => d.clientId === client.id && (d.status === "Pending" || d.status === "Rejected")
        );
        return { client, missing };
      })
      .filter((x) => x.missing.length > 0);
  }, [state.clients, state.documents]);

  const handleFiles = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    Array.from(files).forEach((file) => {
      const kb = Math.max(12, Math.round(file.size / 1024));
      addDocument({
        clientId: uploadClient,
        title: file.name.replace(/\.[^/.]+$/, "").replace(/[_-]+/g, " "),
        category: uploadCategory,
        financialYear: uploadFy,
        status: "Received",
        fileName: file.name,
        fileSize: kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`,
        fileType: file.type || "application/pdf",
        uploadedAt: new Date().toISOString().slice(0, 10),
        previewSummary: `Uploaded via Smart Document Center dropzone (${file.name}).`,
      });
    });
  };

  const handleDownloadDemo = (doc: DocumentItem) => {
    const client = state.clients.find((c) => c.id === doc.clientId);
    const content = [
      "CAFLOW BY TECHLIFA TECHNOLOGIES — GOTHAL & CO. DEMO DOCUMENT",
      "============================================================",
      `Title: ${doc.title}`,
      `Client: ${client?.name || doc.clientId}`,
      `Category: ${doc.category}`,
      `Financial Year: ${doc.financialYear}`,
      `Status: ${doc.status}`,
      `File Name: ${doc.fileName || "Demo_Placeholder.txt"}`,
      "",
      `Summary: ${doc.previewSummary || "Stored in Gothal & Co. CAFlow Vault."}`,
    ].join("\n");
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(doc.fileName || doc.title).replace(/[^a-zA-Z0-9._-]+/g, "_")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const openChecklistWizard = () => {
    setWizardStep(1);
    setWizardCompleted(false);
    setWizardOpen(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Smart Document Center"
        subtitle="Centralized client vault, missing document tracking, and automated 5-step checklist requests."
        actions={
          <Button onClick={openChecklistWizard}>
            <ListChecks className="h-4 w-4" />
            Smart Document Request Workflow
          </Button>
        }
      />

      {/* Document Completion Progress Indicator + Drag & Drop Uploader */}
      <div className="grid gap-5 lg:grid-cols-12">
        <Card className="p-5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-ink">Document Completion Progress</h2>
              <p className="text-xs text-ink-muted">Firm-wide filing readiness across active client requests</p>
            </div>
            <div className="tabular-nums text-2xl font-bold text-navy-900">{stats.pct}%</div>
          </div>

          {/* Segmented Progress Bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="bg-emerald-600 transition-all"
              style={{ width: `${(stats.verified / Math.max(1, stats.total)) * 100}%` }}
              title="Verified"
            />
            <div
              className="bg-brand-600 transition-all"
              style={{ width: `${(stats.received / Math.max(1, stats.total)) * 100}%` }}
              title="Received"
            />
            <div
              className="bg-amber-500 transition-all"
              style={{ width: `${(stats.pending / Math.max(1, stats.total)) * 100}%` }}
              title="Pending"
            />
            <div
              className="bg-rose-500 transition-all"
              style={{ width: `${(stats.rejected / Math.max(1, stats.total)) * 100}%` }}
              title="Rejected"
            />
          </div>

          <div className="mt-4 grid grid-cols-4 gap-2 text-center text-xs">
            <div className="rounded-lg bg-emerald-50 p-2">
              <div className="tabular-nums font-bold text-emerald-700">{stats.verified}</div>
              <div className="text-[11px] text-emerald-800">Verified</div>
            </div>
            <div className="rounded-lg bg-brand-50 p-2">
              <div className="tabular-nums font-bold text-brand-700">{stats.received}</div>
              <div className="text-[11px] text-brand-800">Received</div>
            </div>
            <div className="rounded-lg bg-amber-50 p-2">
              <div className="tabular-nums font-bold text-amber-700">{stats.pending}</div>
              <div className="text-[11px] text-amber-800">Pending</div>
            </div>
            <div className="rounded-lg bg-rose-50 p-2">
              <div className="tabular-nums font-bold text-rose-700">{stats.rejected}</div>
              <div className="text-[11px] text-rose-800">Rejected</div>
            </div>
          </div>

          {missingClients.length > 0 && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50/70 p-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                Missing Document Identification ({missingClients.length} Clients)
              </div>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {missingClients.slice(0, 4).map(({ client, missing }) => (
                  <button
                    key={client.id}
                    onClick={() => setClientFilter(client.id)}
                    className="rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[11px] font-medium text-ink hover:bg-amber-100"
                  >
                    {client.name.split(" ")[0]} ({missing.length})
                  </button>
                ))}
              </div>
            </div>
          )}
        </Card>

        {/* Drag & Drop Upload Zone */}
        <Card className="p-5 lg:col-span-7">
          <div className="mb-3 grid gap-2.5 sm:grid-cols-3">
            <Field label="Target Client">
              <Select value={uploadClient} onChange={(e) => setUploadClient(e.target.value)}>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Document Category">
              <Select
                value={uploadCategory}
                onChange={(e) => setUploadCategory(e.target.value as DocumentCategory)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Financial Year">
              <Select value={uploadFy} onChange={(e) => setUploadFy(e.target.value)}>
                <option value="FY 2026-27">FY 2026-27</option>
                <option value="FY 2025-26">FY 2025-26</option>
                <option value="Permanent">Permanent KYC</option>
              </Select>
            </Field>
          </div>

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragActive(true);
            }}
            onDragLeave={() => setDragActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragActive(false);
              handleFiles(e.dataTransfer.files);
            }}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-7 text-center transition-colors ${
              dragActive
                ? "border-brand-600 bg-brand-50/70"
                : "border-surface-border bg-surface-bg hover:border-brand-400 hover:bg-slate-50"
            }`}
          >
            <input
              type="file"
              multiple
              className="hidden"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-brand-600 shadow-sm">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div className="mt-2.5 text-sm font-semibold text-ink">
              Drag &amp; drop client documents here, or click to browse
            </div>
            <p className="mt-1 text-xs text-ink-muted">
              Supports PDF, Excel, CSV, JPG/PNG — files are auto-indexed under{" "}
              <span className="font-medium text-ink">{uploadCategory}</span>
            </p>
          </label>
        </Card>
      </div>

      {/* Filters & Search */}
      <Card className="p-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-4">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents or clients..."
              className="pl-9"
            />
          </div>
          <div className="md:col-span-3">
            <Select value={clientFilter} onChange={(e) => setClientFilter(e.target.value)}>
              <option value="All">All Clients</option>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-3">
            <Select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              <option value="All">All 10 Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
          <div className="md:col-span-2">
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="All">All Statuses</option>
              <option value="Pending">Pending</option>
              <option value="Received">Received</option>
              <option value="Verified">Verified</option>
              <option value="Rejected">Rejected</option>
            </Select>
          </div>
        </div>
      </Card>

      {/* Documents Table */}
      <Card className="overflow-hidden">
        {filteredDocs.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={FolderOpen}
              title="No documents match your filter"
              description="Reset filters or upload a new document above."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch("");
                    setClientFilter("All");
                    setCategoryFilter("All");
                    setStatusFilter("All");
                  }}
                >
                  Reset Filters
                </Button>
              }
            />
          </div>
        ) : (
          <>
            {/* Mobile Card List */}
            <div className="divide-y divide-surface-border md:hidden">
              {filteredDocs.map((doc) => {
                const client = state.clients.find((c) => c.id === doc.clientId);
                return (
                  <div key={doc.id} className="space-y-2.5 p-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <FileText className="h-3.5 w-3.5 shrink-0 text-brand-600" />
                          <span className="truncate text-xs font-semibold text-ink">{doc.title}</span>
                        </div>
                        <div className="mt-0.5 truncate text-[11px] text-ink-muted">
                          {client?.name} • {doc.category} • {doc.financialYear}
                        </div>
                      </div>
                      <Badge variant={statusToVariant(doc.status)}>{doc.status}</Badge>
                    </div>
                    <div className="flex items-center justify-between border-t border-surface-border pt-2 text-[11px]">
                      <span className="text-ink-muted">
                        {formatDate(doc.uploadedAt || doc.requestedAt || "")}
                      </span>
                      <div className="inline-flex items-center gap-1">
                        <Button size="sm" variant="outline" onClick={() => setPreviewDoc(doc)}>
                          <Eye className="h-3.5 w-3.5" />
                          Preview
                        </Button>
                        <button
                          onClick={() => handleDownloadDemo(doc)}
                          className="rounded-md border border-surface-border p-1.5 text-ink-secondary"
                          title="Download"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        {doc.status !== "Verified" && (
                          <button
                            onClick={() => updateDocumentStatus(doc.id, "Verified")}
                            className="rounded-md border border-emerald-200 bg-emerald-50 p-1.5 text-emerald-700"
                            title="Verify"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          </button>
                        )}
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
                  <th className="px-5 py-3">Document</th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">FY</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredDocs.map((doc) => {
                  const client = state.clients.find((c) => c.id === doc.clientId);
                  return (
                    <tr key={doc.id} className="hover:bg-slate-50/80">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 shrink-0 text-brand-600" />
                          <div>
                            <div className="font-semibold text-ink">{doc.title}</div>
                            <div className="text-[11px] text-ink-muted">
                              {doc.fileName ? `${doc.fileName} • ${doc.fileSize}` : "Requested from client"}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-navy-900">
                        {client?.name || "Client"}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant="neutral">{doc.category}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-ink-secondary">{doc.financialYear}</td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusToVariant(doc.status)}>{doc.status}</Badge>
                      </td>
                      <td className="px-4 py-3.5 text-ink-muted">
                        {formatDate(doc.uploadedAt || doc.requestedAt || "")}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setPreviewDoc(doc)}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100 hover:text-brand-600"
                            title="Preview Document"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDownloadDemo(doc)}
                            className="rounded-md p-1.5 text-ink-secondary hover:bg-slate-100 hover:text-ink"
                            title="Download"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          {doc.status !== "Verified" && (
                            <button
                              onClick={() => updateDocumentStatus(doc.id, "Verified")}
                              className="rounded-md p-1.5 text-emerald-700 hover:bg-emerald-50"
                              title="Mark Verified"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {doc.status !== "Rejected" && (
                            <button
                              onClick={() =>
                                updateDocumentStatus(doc.id, "Rejected", {
                                  rejectionReason: "Scan unclear or missing signature — please re-upload.",
                                })
                              }
                              className="rounded-md p-1.5 text-rose-600 hover:bg-rose-50"
                              title="Flag / Reject"
                            >
                              <XCircle className="h-4 w-4" />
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
          </>
        )}
      </Card>

      {/* Document Preview Modal */}
      <Modal
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        title={previewDoc?.title || "Document Preview"}
        subtitle="CAFlow Vault Inspection Sheet (Demo Preview)"
      >
        {previewDoc && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-surface-border bg-surface-bg p-4">
              <div>
                <div className="text-xs font-semibold text-ink">
                  {state.clients.find((c) => c.id === previewDoc.clientId)?.name}
                </div>
                <div className="text-[11px] text-ink-muted">
                  {previewDoc.category} • {previewDoc.financialYear}
                </div>
              </div>
              <Badge variant={statusToVariant(previewDoc.status)}>{previewDoc.status}</Badge>
            </div>

            <div className="rounded-xl border border-surface-border bg-white p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Document Inspection Summary
              </div>
              <p className="mt-2 text-sm leading-relaxed text-ink">
                {previewDoc.previewSummary ||
                  "Verified digital copy stored in Gothal & Co. document repository."}
              </p>
              {previewDoc.rejectionReason && (
                <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700">
                  Rejection Reason: {previewDoc.rejectionReason}
                </div>
              )}
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-surface-border pt-3 text-xs text-ink-secondary">
                <div>File: {previewDoc.fileName || "Pending Upload"}</div>
                <div>Size: {previewDoc.fileSize || "—"}</div>
                <div>Uploaded: {formatDate(previewDoc.uploadedAt || "")}</div>
                <div>Verified By: {previewDoc.verifiedBy || "Pending Review"}</div>
              </div>
            </div>

            <div className="flex flex-wrap justify-between gap-2">
              <Button variant="outline" onClick={() => handleDownloadDemo(previewDoc)}>
                <Download className="h-4 w-4" />
                Download Copy
              </Button>
              <div className="flex gap-2">
                {(["Received", "Verified", "Rejected"] as DocumentStatus[]).map((st) => (
                  <Button
                    key={st}
                    size="sm"
                    variant={previewDoc.status === st ? "primary" : "outline"}
                    onClick={() => {
                      updateDocumentStatus(previewDoc.id, st);
                      setPreviewDoc({ ...previewDoc, status: st });
                    }}
                  >
                    {st}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* 5-Step Smart Document Request Workflow Modal */}
      <Modal
        open={wizardOpen}
        onClose={() => setWizardOpen(false)}
        title="Smart Document Request Workflow"
        subtitle="5-step automated checklist & WhatsApp reminder flow"
        maxWidth="max-w-2xl"
      >
        {/* Stepper Header */}
        <div className="mb-5 grid grid-cols-2 gap-1.5 sm:grid-cols-5">
          {[
            "1. Select Client",
            "2. Required Docs",
            "3. Checklist",
            "4. Send Reminder",
            "5. Track",
          ].map((label, idx) => {
            const stepNum = (idx + 1) as 1 | 2 | 3 | 4 | 5;
            const active = wizardStep === stepNum;
            const done = wizardStep > stepNum || wizardCompleted;
            return (
              <button
                key={label}
                type="button"
                onClick={() => setWizardStep(stepNum)}
                className={`rounded-lg px-2 py-2 text-center text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-navy-900 text-white"
                    : done
                    ? "bg-emerald-50 text-emerald-700"
                    : "bg-slate-100 text-ink-muted"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {wizardStep === 1 && (
          <div className="space-y-4">
            <Field label="Select Client for Document Request">
              <Select value={reqClientId} onChange={(e) => setReqClientId(e.target.value)}>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.contactPerson}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Assessment / Financial Year">
              <Select value={reqFy} onChange={(e) => setReqFy(e.target.value)}>
                <option value="FY 2026-27">FY 2026-27</option>
                <option value="FY 2025-26">FY 2025-26</option>
              </Select>
            </Field>
            <div className="flex justify-end">
              <Button onClick={() => setWizardStep(2)}>
                Next: Select Documents <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {wizardStep === 2 && (
          <div className="space-y-4">
            <div className="text-xs font-medium text-ink-secondary">
              Select all required document categories:
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {CATEGORIES.map((cat) => {
                const checked = reqCategories.includes(cat);
                return (
                  <button
                    type="button"
                    key={cat}
                    onClick={() =>
                      setReqCategories((prev) =>
                        prev.includes(cat) ? prev.filter((x) => x !== cat) : [...prev, cat]
                      )
                    }
                    className={`flex items-center justify-between rounded-lg border px-3 py-2.5 text-left text-xs font-medium ${
                      checked
                        ? "border-brand-600 bg-brand-50 text-brand-800"
                        : "border-surface-border bg-white text-ink hover:bg-slate-50"
                    }`}
                  >
                    <span>{cat}</span>
                    {checked && <CheckCircle2 className="h-4 w-4 text-brand-600" />}
                  </button>
                );
              })}
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setWizardStep(1)}>
                Back
              </Button>
              <Button disabled={reqCategories.length === 0} onClick={() => setWizardStep(3)}>
                Next: Generate Checklist <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {wizardStep === 3 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-surface-border bg-surface-bg p-4">
              <div className="text-xs font-semibold text-ink">
                Generated Checklist for {state.clients.find((c) => c.id === reqClientId)?.name} ({reqFy})
              </div>
              <ul className="mt-2.5 space-y-1.5 text-xs text-ink-secondary">
                {reqCategories.map((cat, idx) => (
                  <li key={cat} className="flex items-center gap-2">
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-navy-900 text-[10px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span>{cat} — Portal Upload Required</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setWizardStep(2)}>
                Back
              </Button>
              <Button onClick={() => setWizardStep(4)}>
                Next: Preview Reminder <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}

        {wizardStep === 4 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4 text-xs leading-relaxed text-ink">
              <div className="mb-1.5 font-semibold text-emerald-900">
                WhatsApp Reminder Preview (Demo Simulation)
              </div>
              <p className="whitespace-pre-line">
                {`Namaste ${state.clients.find((c) => c.id === reqClientId)?.name},\n\nGothal & Co. has generated a document checklist for ${reqFy}:\n• ${reqCategories.join(
                  "\n• "
                )}\n\nKindly upload them via your CAFlow Client Portal.\n\nRegards,\nGothal & Co.`}
              </p>
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={() => setWizardStep(3)}>
                Back
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  generateDocumentRequest(reqClientId, reqCategories, reqFy);
                  setWizardCompleted(true);
                  setWizardStep(5);
                }}
              >
                <Send className="h-4 w-4" />
                Generate Checklist &amp; Send Reminder
              </Button>
            </div>
          </div>
        )}

        {wizardStep === 5 && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
              <div className="mt-2 text-sm font-semibold text-emerald-950">
                Checklist Created &amp; Tracking Active
              </div>
              <p className="mt-1 text-xs text-emerald-800">
                {reqCategories.length} pending item(s) added to the Document Center &amp; Client Portal for{" "}
                {state.clients.find((c) => c.id === reqClientId)?.name}.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setClientFilter(reqClientId);
                  setStatusFilter("Pending");
                  setWizardOpen(false);
                }}
              >
                Filter Table to Track Submissions
              </Button>
              <Button onClick={() => setWizardOpen(false)}>Done</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
