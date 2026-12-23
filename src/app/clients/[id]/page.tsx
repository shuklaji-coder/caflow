"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Building2,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Send,
  FileText,
  CheckCircle2,
  Clock,
  ReceiptIndianRupee,
  MessageSquare,
  ShieldCheck,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  statusToVariant,
} from "@/components/ui/Primitives";
import { formatDate, formatDateTime, formatINR } from "@/lib/utils";
import { downloadInvoicePDF } from "@/lib/pdf";

type ProfileTab = "Overview" | "Documents" | "Compliance" | "Invoices" | "Activity";

export default function ClientProfilePage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    state,
    updateDocumentStatus,
    updateCompliance,
    updateInvoiceStatus,
    sendDemoWhatsApp,
    setPortalClient,
  } = useCAFlow();

  const [tab, setTab] = useState<ProfileTab>("Overview");

  const client = state.clients.find((c) => c.id === params.id);
  const staff = state.staff.find((s) => s.id === client?.assignedStaffId);

  const clientDocs = useMemo(
    () => state.documents.filter((d) => d.clientId === params.id),
    [state.documents, params.id]
  );
  const clientCompliances = useMemo(
    () => state.compliances.filter((c) => c.clientId === params.id),
    [state.compliances, params.id]
  );
  const clientInvoices = useMemo(
    () => state.invoices.filter((i) => i.clientId === params.id),
    [state.invoices, params.id]
  );
  const clientComms = useMemo(
    () => state.whatsappMessages.filter((m) => m.clientId === params.id),
    [state.whatsappMessages, params.id]
  );
  const clientActivities = useMemo(
    () => state.activities.filter((a) => a.clientId === params.id),
    [state.activities, params.id]
  );

  if (!client) {
    return (
      <Card className="p-8">
        <EmptyState
          icon={Building2}
          title="Client record not found"
          description="This client may have been deleted or the URL identifier is invalid."
          action={<Button onClick={() => router.push("/clients")}>Back to Clients</Button>}
        />
      </Card>
    );
  }

  const pendingDocs = clientDocs.filter((d) => d.status === "Pending" || d.status === "Rejected");
  const verifiedDocs = clientDocs.filter((d) => d.status === "Verified").length;
  const docPct = clientDocs.length ? Math.round((verifiedDocs / clientDocs.length) * 100) : 100;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link
          href="/clients"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Client Directory
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setPortalClient(client.id);
              router.push("/portal");
            }}
          >
            Preview in Client Portal
          </Button>
          <Button
            size="sm"
            variant="secondary"
            onClick={() =>
              sendDemoWhatsApp({
                clientId: client.id,
                templateType: "Document Pending Reminder",
                recipientPhone: client.phone,
                body: `Namaste ${client.name},\n\nThis is a reminder from Gothal & Co. regarding your ${pendingDocs.length} pending document(s).\n\nKindly upload them via your CAFlow Client Portal.\n\nRegards,\nGothal & Co.`,
                triggeredBy: "Client Profile",
              })
            }
          >
            <Send className="h-3.5 w-3.5" />
            Send WhatsApp Reminder
          </Button>
        </div>
      </div>

      {/* Profile Header Card */}
      <Card className="p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-navy-900 text-lg font-bold text-white">
              {client.name
                .split(" ")
                .slice(0, 2)
                .map((w) => w[0])
                .join("")}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-semibold text-ink">{client.name}</h1>
                <Badge variant={statusToVariant(client.status)}>{client.status}</Badge>
                <Badge variant="navy">{client.clientType}</Badge>
              </div>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-ink-secondary">
                <span className="inline-flex items-center gap-1">
                  <Mail className="h-3.5 w-3.5 text-ink-muted" /> {client.email}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="h-3.5 w-3.5 text-ink-muted" /> {client.phone}
                </span>
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-ink-muted" /> {client.address}, {client.city}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 rounded-xl border border-surface-border bg-surface-bg px-4 py-3 text-center">
            <div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Retainer</div>
              <div className="tabular-nums mt-0.5 text-sm font-semibold text-ink">
                {formatINR(client.annualRetainer)}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Pending Docs</div>
              <div className="tabular-nums mt-0.5 text-sm font-semibold text-amber-700">
                {pendingDocs.length}
              </div>
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase text-ink-muted">Assigned To</div>
              <div className="mt-0.5 text-sm font-semibold text-navy-900">
                {staff?.name.split(" ")[0] || "—"}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mt-6 flex flex-wrap gap-1 border-b border-surface-border">
          {(["Overview", "Documents", "Compliance", "Invoices", "Activity"] as ProfileTab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
                tab === t
                  ? "border-brand-600 text-brand-600"
                  : "border-transparent text-ink-muted hover:text-ink"
              }`}
            >
              {t}
              {t === "Documents" && ` (${clientDocs.length})`}
              {t === "Compliance" && ` (${clientCompliances.length})`}
              {t === "Invoices" && ` (${clientInvoices.length})`}
            </button>
          ))}
        </div>
      </Card>

      {/* Tab Content */}
      {tab === "Overview" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="lg:col-span-7">
            <CardHeader title="Entity & Registration Details" subtitle="Demo statutory & onboarding identifiers" />
            <div className="grid gap-4 p-5 sm:grid-cols-2 text-xs">
              <div>
                <div className="text-ink-muted">Primary Contact Person</div>
                <div className="mt-1 font-semibold text-ink">{client.contactPerson}</div>
              </div>
              <div>
                <div className="text-ink-muted">Onboarding Date</div>
                <div className="mt-1 inline-flex items-center gap-1 font-semibold text-ink">
                  <Calendar className="h-3.5 w-3.5 text-ink-muted" />
                  {formatDate(client.onboardingDate)}
                </div>
              </div>
              <div>
                <div className="text-ink-muted">PAN (Fictional Demo)</div>
                <div className="mt-1 font-mono font-semibold text-ink">{client.pan}</div>
              </div>
              <div>
                <div className="text-ink-muted">GSTIN (Fictional Demo)</div>
                <div className="mt-1 font-mono font-semibold text-ink">
                  {client.gstin || "Not Registered / N/A"}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-ink-muted">Active Services</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {client.services.map((s) => (
                    <Badge key={s} variant="navy">
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2">
                <div className="text-ink-muted">Engagement Notes</div>
                <div className="mt-1 rounded-lg border border-surface-border bg-surface-bg p-3 text-ink-secondary">
                  {client.notes || "Standard annual compliance & advisory retainer."}
                </div>
              </div>
            </div>
          </Card>

          <div className="space-y-5 lg:col-span-5">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-ink">Document Readiness</span>
                <span className="tabular-nums text-xs font-bold text-brand-600">{docPct}% Verified</span>
              </div>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                <div className="h-full rounded-full bg-emerald-600 transition-all" style={{ width: `${docPct}%` }} />
              </div>
              <div className="mt-3 text-xs text-ink-muted">
                {pendingDocs.length > 0
                  ? `${pendingDocs.length} document(s) pending client action.`
                  : "All requested documents verified for current cycle."}
              </div>
            </Card>

            <Card>
              <CardHeader title="Communication History" subtitle="Recent WhatsApp & portal alerts" />
              <div className="divide-y divide-surface-border">
                {clientComms.length === 0 ? (
                  <div className="p-5 text-xs text-ink-muted">No messages logged for this client yet.</div>
                ) : (
                  clientComms.slice(0, 4).map((msg) => (
                    <div key={msg.id} className="p-4">
                      <div className="flex items-center justify-between">
                        <Badge variant="blue">{msg.templateType}</Badge>
                        <span className="text-[11px] text-ink-muted">{formatDateTime(msg.sentAt)}</span>
                      </div>
                      <p className="mt-2 line-clamp-3 whitespace-pre-line text-xs text-ink-secondary">
                        {msg.body}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === "Documents" && (
        <Card className="overflow-hidden">
          <CardHeader
            title="Client Document Vault"
            subtitle="Received, Pending, Verified & Rejected items"
            action={
              <Link
                href="/documents"
                className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-white px-3 text-xs font-medium text-ink shadow-sm hover:bg-slate-50"
              >
                Open Smart Checklist
              </Link>
            }
          />
          {clientDocs.length === 0 ? (
            <div className="p-6">
              <EmptyState
                icon={FileText}
                title="No documents yet"
                description="Generate a document checklist from the Smart Document Center."
              />
            </div>
          ) : (
            <div className="divide-y divide-surface-border">
              {clientDocs.map((doc) => (
                <div key={doc.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-brand-600" />
                      <span className="text-xs font-semibold text-ink">{doc.title}</span>
                      <Badge variant="neutral">{doc.category}</Badge>
                    </div>
                    <div className="mt-1 text-[11px] text-ink-muted">
                      {doc.financialYear} {doc.fileName ? `• ${doc.fileName} (${doc.fileSize})` : "• Awaiting upload"}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusToVariant(doc.status)}>{doc.status}</Badge>
                    {doc.status !== "Verified" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateDocumentStatus(doc.id, "Verified")}
                      >
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        Verify
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === "Compliance" && (
        <Card className="overflow-hidden">
          <CardHeader title="Compliance & Service Schedule" subtitle="Editable demo compliance records" />
          <div className="divide-y divide-surface-border">
            {clientCompliances.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">No compliance tasks scheduled for this client.</div>
            ) : (
              clientCompliances.map((cmp) => (
                <div key={cmp.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="text-xs font-semibold text-ink">{cmp.title}</div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">
                      {cmp.category} • {cmp.financialYear} • Due {formatDate(cmp.dueDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={statusToVariant(cmp.priority)}>{cmp.priority}</Badge>
                    <Badge variant={statusToVariant(cmp.status)}>{cmp.status}</Badge>
                    {cmp.status !== "Completed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateCompliance(cmp.id, { status: "Completed" })}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                        Complete
                      </Button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {tab === "Invoices" && (
        <Card className="overflow-hidden">
          <CardHeader title="Client Billing & Invoices" subtitle="Fee history & downloadable demo PDFs" />
          <div className="divide-y divide-surface-border">
            {clientInvoices.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">No invoices generated for this client yet.</div>
            ) : (
              clientInvoices.map((inv) => (
                <div key={inv.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <ReceiptIndianRupee className="h-4 w-4 text-navy-900" />
                      <span className="font-mono text-xs font-semibold text-ink">{inv.invoiceNumber}</span>
                      <span className="text-xs text-ink-secondary">{inv.serviceDescription}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">
                      Issued {formatDate(inv.issueDate)} • Due {formatDate(inv.dueDate)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="tabular-nums text-sm font-semibold text-ink">
                      {formatINR(inv.totalAmount)}
                    </span>
                    <Badge variant={statusToVariant(inv.status)}>{inv.status}</Badge>
                    {inv.status !== "Paid" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateInvoiceStatus(inv.id, "Paid", "NEFT")}
                      >
                        Mark Paid
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => downloadInvoicePDF(inv, client, state.settings)}
                    >
                      PDF
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      )}

      {tab === "Activity" && (
        <Card>
          <CardHeader title="Client Activity & Service Timeline" />
          <div className="divide-y divide-surface-border">
            {clientActivities.length === 0 && clientComms.length === 0 ? (
              <div className="p-6 text-xs text-ink-muted">No activity events recorded yet.</div>
            ) : (
              clientActivities.map((act) => (
                <div key={act.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="navy">{act.category}</Badge>
                      <span className="text-xs font-medium text-ink">{act.action}</span>
                    </div>
                    <div className="mt-0.5 text-[11px] text-ink-muted">By {act.actor}</div>
                  </div>
                  <div className="inline-flex items-center gap-1 text-[11px] text-ink-muted">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(act.timestamp)}
                  </div>
                </div>
              ))
            )}
            {clientComms.map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-3 px-5 py-3.5">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-emerald-600" />
                  <span className="text-xs text-ink">
                    WhatsApp ({m.templateType}) • {m.status}
                  </span>
                </div>
                <span className="text-[11px] text-ink-muted">{formatDateTime(m.sentAt)}</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
