"use client";

import React, { useMemo, useState } from "react";
import {
  Plus,
  Download,
  CheckCircle2,
  Send,
  IndianRupee,
  AlertTriangle,
  ReceiptIndianRupee,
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
  statusToVariant,
} from "@/components/ui/Primitives";
import { formatDate, formatINR } from "@/lib/utils";
import { downloadInvoicePDF } from "@/lib/pdf";

export default function BillingPage() {
  const { state, addInvoice, updateInvoiceStatus, sendDemoWhatsApp } = useCAFlow();

  const [statusFilter, setStatusFilter] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);

  // New Invoice form
  const [clientId, setClientId] = useState(state.clients[0]?.id || "cli-1");
  const [desc, setDesc] = useState("Monthly GST & Accounting Retainer");
  const [amount, setAmount] = useState("25000");
  const [dueDate, setDueDate] = useState("2027-01-05");

  const stats = useMemo(() => {
    const paid = state.invoices
      .filter((i) => i.status === "Paid")
      .reduce((s, i) => s + i.totalAmount, 0);
    const unpaid = state.invoices
      .filter((i) => i.status === "Unpaid")
      .reduce((s, i) => s + i.totalAmount, 0);
    const overdue = state.invoices
      .filter((i) => i.status === "Overdue")
      .reduce((s, i) => s + i.totalAmount, 0);
    return { paid, unpaid, overdue, totalOutstanding: unpaid + overdue };
  }, [state.invoices]);

  const filtered = useMemo(() => {
    if (statusFilter === "All") return state.invoices;
    return state.invoices.filter((i) => i.status === statusFilter);
  }, [state.invoices, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Math.max(500, Number(amount) || 0);
    addInvoice({
      clientId,
      serviceDescription: desc.trim() || "Professional CA Services",
      items: [{ description: desc.trim() || "Professional CA Services", amount: amt }],
      amount: amt,
      taxAmount: 0,
      totalAmount: amt,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate,
      status: "Unpaid",
    });
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Billing & Payment Management"
        subtitle="Generate professional fee invoices, track outstanding retainers, download PDFs, and send reminders."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Generate Invoice
          </Button>
        }
      />

      {/* Outstanding Amount Dashboard */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Total Outstanding</span>
            <IndianRupee className="h-4 w-4 text-navy-900" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-ink">
            {formatINR(stats.totalOutstanding)}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">Unpaid + Overdue receivables</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Overdue Invoices</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-rose-700">
            {formatINR(stats.overdue)}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">Priority payment follow-up</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Pending (Within Due Date)</span>
            <ReceiptIndianRupee className="h-4 w-4 text-amber-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-amber-700">
            {formatINR(stats.unpaid)}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">Awaiting client remittance</div>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-ink-muted">
            <span>Collected (Recent)</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-2 text-2xl font-semibold text-emerald-700">
            {formatINR(stats.paid)}
          </div>
          <div className="mt-1 text-[11px] text-ink-muted">Settled via NEFT / UPI</div>
        </Card>
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {["All", "Overdue", "Unpaid", "Paid"].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
              statusFilter === st
                ? "border-navy-900 bg-navy-900 text-white"
                : "border-surface-border bg-white text-ink-secondary hover:bg-slate-50"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {/* Invoices Table */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Invoices & Payment History"
          subtitle="Download formatted PDF invoices or trigger simulated WhatsApp payment reminders"
        />
        {/* Mobile Invoice Cards */}
        <div className="divide-y divide-surface-border md:hidden">
          {filtered.map((inv) => {
            const client = state.clients.find((c) => c.id === inv.clientId);
            return (
              <div key={inv.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-semibold text-navy-900">{inv.invoiceNumber}</div>
                    <div className="text-xs font-semibold text-ink">{client?.name || "Client"}</div>
                    <div className="text-[11px] text-ink-muted">{inv.serviceDescription}</div>
                  </div>
                  <Badge variant={statusToVariant(inv.status)}>{inv.status}</Badge>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="tabular-nums text-sm font-bold text-ink">{formatINR(inv.totalAmount)}</span>
                  <span className="text-[11px] text-ink-muted">Due {formatDate(inv.dueDate)}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2 border-t border-surface-border pt-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => downloadInvoicePDF(inv, client, state.settings)}
                  >
                    <Download className="h-3.5 w-3.5" />
                    PDF
                  </Button>
                  {inv.status !== "Paid" && (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          sendDemoWhatsApp({
                            clientId: inv.clientId,
                            templateType: "Payment Reminder",
                            recipientPhone: client?.phone || "+91 98220 00000",
                            body: `Namaste ${client?.name},\n\nGentle reminder from Gothal & Co.: Invoice ${inv.invoiceNumber} for ${formatINR(
                              inv.totalAmount
                            )} (due ${formatDate(inv.dueDate)}) is pending.\n\nWarm regards,\nGothal & Co.`,
                            triggeredBy: "Billing Desk",
                          })
                        }
                      >
                        <Send className="h-3.5 w-3.5 text-brand-600" />
                        Remind
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => updateInvoiceStatus(inv.id, "Paid", "NEFT / UPI")}
                      >
                        Mark Paid
                      </Button>
                    </>
                  )}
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
                <th className="px-5 py-3">Invoice #</th>
                <th className="px-4 py-3">Client</th>
                <th className="px-4 py-3">Service Description</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.map((inv) => {
                const client = state.clients.find((c) => c.id === inv.clientId);
                return (
                  <tr key={inv.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-mono font-semibold text-navy-900">
                      {inv.invoiceNumber}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-ink">{client?.name || "Client"}</td>
                    <td className="px-4 py-3.5 text-ink-secondary">{inv.serviceDescription}</td>
                    <td className="tabular-nums px-4 py-3.5 font-semibold text-ink">
                      {formatINR(inv.totalAmount)}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-ink-secondary">
                      {formatDate(inv.dueDate)}
                      {inv.paidDate && (
                        <div className="text-[10px] text-emerald-700">
                          Paid {formatDate(inv.paidDate)} ({inv.paymentMethod})
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5">
                      <Badge variant={statusToVariant(inv.status)}>{inv.status}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => downloadInvoicePDF(inv, client, state.settings)}
                        >
                          <Download className="h-3.5 w-3.5" />
                          PDF
                        </Button>
                        {inv.status !== "Paid" && (
                          <>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() =>
                                sendDemoWhatsApp({
                                  clientId: inv.clientId,
                                  templateType: "Payment Reminder",
                                  recipientPhone: client?.phone || "+91 98220 00000",
                                  body: `Namaste ${client?.name},\n\nGentle reminder from Gothal & Co.: Invoice ${inv.invoiceNumber} for ${formatINR(
                                    inv.totalAmount
                                  )} (due ${formatDate(inv.dueDate)}) is pending.\n\nWarm regards,\nGothal & Co.`,
                                  triggeredBy: "Billing Desk",
                                })
                              }
                            >
                              <Send className="h-3.5 w-3.5 text-brand-600" />
                              Remind
                            </Button>
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => updateInvoiceStatus(inv.id, "Paid", "NEFT / UPI")}
                            >
                              Mark Paid
                            </Button>
                          </>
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

      {/* Generate Invoice Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Generate Demo Invoice"
        subtitle="Creates a printable PDF invoice in Gothal & Co. ledger"
      >
        <form onSubmit={handleCreate} className="space-y-3.5">
          <Field label="Client" required>
            <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Service Description" required>
            <Input required value={desc} onChange={(e) => setDesc(e.target.value)} />
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Fee Amount (₹)" required>
              <Input
                type="number"
                min={500}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <Field label="Due Date" required>
              <Input type="date" required value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </Field>
          </div>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Generate Invoice</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
