"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldPlus,
  Plus,
  Bell,
  Calendar,
  Info,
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
  PageHeader,
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import { FollowUpStatus, InvestmentType } from "@/types/caflow";
import { formatDate, formatINR } from "@/lib/utils";

export default function InvestmentsPage() {
  const { state, addInvestment, updateInvestmentStatus, sendDemoWhatsApp } = useCAFlow();

  const [modalOpen, setModalOpen] = useState(false);
  const [clientId, setClientId] = useState(state.clients[0]?.id || "cli-1");
  const [invType, setInvType] = useState<InvestmentType>("Term Life Insurance");
  const [policyName, setPolicyName] = useState("");
  const [provider, setProvider] = useState("");
  const [amount, setAmount] = useState("50000");
  const [renewalDate, setRenewalDate] = useState("2027-01-10");
  const [maturityDate, setMaturityDate] = useState("2037-01-10");
  const [reminderDate, setReminderDate] = useState("2027-01-02");
  const [staffId, setStaffId] = useState(state.staff[0]?.id || "stf-2");
  const [notes, setNotes] = useState("");

  const upcomingRenewals = useMemo(() => {
    return [...state.investments]
      .filter((r) => r.followUpStatus !== "Renewed")
      .sort((a, b) => a.renewalDate.localeCompare(b.renewalDate));
  }, [state.investments]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!policyName.trim()) return;
    addInvestment({
      clientId,
      investmentType: invType,
      policyName: policyName.trim(),
      provider: provider.trim() || "Partner Provider",
      premiumOrValue: Number(amount) || 25000,
      renewalDate,
      maturityDate,
      reminderDate,
      followUpStatus: "Scheduled",
      assignedStaffId: staffId,
      notes: notes.trim() || undefined,
    });
    setPolicyName("");
    setProvider("");
    setNotes("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Investment & Insurance Follow-up CRM"
        subtitle="Relationship tracking for client policy renewals, maturity dates, and tax-saving documentation."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add Follow-up Record
          </Button>
        }
      />

      {/* Explicit Scope Banner */}
      <div className="flex items-center gap-2.5 rounded-xl border border-navy-200 bg-navy-50 px-4 py-3 text-xs text-navy-900">
        <Info className="h-4 w-4 shrink-0 text-brand-600" />
        <span>
          <strong>Relationship &amp; Documentation Tracker:</strong> This module helps Gothal &amp; Co. track renewal reminders and Sec 80C/80D tax receipts. It is not an investment advisory or transaction execution platform.
        </span>
      </div>

      {/* Upcoming Renewals & Maturity Reminders */}
      <div className="grid gap-4 md:grid-cols-3">
        {upcomingRenewals.slice(0, 3).map((rec) => {
          const client = state.clients.find((c) => c.id === rec.clientId);
          return (
            <Card key={rec.id} className="p-4">
              <div className="flex items-center justify-between">
                <Badge variant="navy">{rec.investmentType}</Badge>
                <Badge variant={statusToVariant(rec.followUpStatus)}>{rec.followUpStatus}</Badge>
              </div>
              <h3 className="mt-2.5 text-sm font-semibold text-ink">{rec.policyName}</h3>
              <div className="mt-1 text-xs text-ink-secondary">{client?.name}</div>
              <div className="mt-3 flex items-center justify-between border-t border-surface-border pt-2.5 text-[11px]">
                <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                  <Bell className="h-3 w-3" />
                  Renewal {formatDate(rec.renewalDate)}
                </span>
                <span className="tabular-nums font-semibold text-ink">
                  {formatINR(rec.premiumOrValue)}
                </span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Full Policy & Investment Follow-up Table */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Policy Renewals & Maturity Register"
          subtitle={`${state.investments.length} tracked client records`}
        />
        {/* Mobile Policy Cards */}
        <div className="divide-y divide-surface-border md:hidden">
          {state.investments.map((rec) => {
            const client = state.clients.find((c) => c.id === rec.clientId);
            return (
              <div key={rec.id} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-semibold text-ink">{rec.policyName}</div>
                    <div className="text-[11px] text-ink-muted">
                      {client?.name} • {rec.investmentType}
                    </div>
                  </div>
                  <span className="tabular-nums text-xs font-bold text-ink">
                    {formatINR(rec.premiumOrValue)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-3 text-[11px] text-ink-secondary">
                  <span>Renewal: {formatDate(rec.renewalDate)}</span>
                  <span>Reminder: {formatDate(rec.reminderDate)}</span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-surface-border pt-2">
                  <Select
                    value={rec.followUpStatus}
                    onChange={(e) =>
                      updateInvestmentStatus(rec.id, e.target.value as FollowUpStatus)
                    }
                    className="h-8 w-36 text-xs"
                  >
                    <option value="Scheduled">Scheduled</option>
                    <option value="Reminder Sent">Reminder Sent</option>
                    <option value="Pending Action">Pending Action</option>
                    <option value="Renewed">Renewed</option>
                  </Select>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      sendDemoWhatsApp({
                        clientId: rec.clientId,
                        templateType: "Work Status Update",
                        recipientPhone: client?.phone || "+91 98220 00000",
                        body: `Namaste ${client?.name},\n\nFriendly reminder from Gothal & Co.: Your ${rec.policyName} renewal is due on ${formatDate(
                          rec.renewalDate
                        )}. Please share the renewal receipt once paid for tax filing records.\n\nRegards,\nGothal & Co.`,
                        triggeredBy: "Investment Follow-up CRM",
                      });
                      updateInvestmentStatus(rec.id, "Reminder Sent");
                    }}
                  >
                    <Send className="h-3.5 w-3.5 text-brand-600" />
                    Remind
                  </Button>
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
                <th className="px-5 py-3">Client</th>
                <th className="px-4 py-3">Type &amp; Policy Name</th>
                <th className="px-4 py-3">Premium / Value</th>
                <th className="px-4 py-3">Renewal Date</th>
                <th className="px-4 py-3">Maturity Date</th>
                <th className="px-4 py-3">Reminder Date</th>
                <th className="px-4 py-3">Assigned</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-5 py-3 text-right">Follow-up</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {state.investments.map((rec) => {
                const client = state.clients.find((c) => c.id === rec.clientId);
                const staff = state.staff.find((s) => s.id === rec.assignedStaffId);
                return (
                  <tr key={rec.id} className="hover:bg-slate-50/80">
                    <td className="px-5 py-3.5 font-semibold text-ink">{client?.name || "Client"}</td>
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-1.5 font-medium text-ink">
                        <ShieldPlus className="h-3.5 w-3.5 text-brand-600" />
                        {rec.policyName}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {rec.investmentType} • {rec.provider}
                      </div>
                    </td>
                    <td className="tabular-nums px-4 py-3.5 font-semibold text-ink">
                      {formatINR(rec.premiumOrValue)}
                    </td>
                    <td className="tabular-nums px-4 py-3.5 text-ink">{formatDate(rec.renewalDate)}</td>
                    <td className="tabular-nums px-4 py-3.5 text-ink-muted">{formatDate(rec.maturityDate)}</td>
                    <td className="tabular-nums px-4 py-3.5">
                      <span className="inline-flex items-center gap-1 text-amber-700 font-medium">
                        <Calendar className="h-3 w-3" />
                        {formatDate(rec.reminderDate)}
                      </span>
                    </td>
                    <td className="px-4 py-3.5 text-ink-secondary">{staff?.name || "—"}</td>
                    <td className="px-4 py-3.5">
                      <Select
                        value={rec.followUpStatus}
                        onChange={(e) =>
                          updateInvestmentStatus(rec.id, e.target.value as FollowUpStatus)
                        }
                        className="h-7 w-36 text-[11px]"
                      >
                        <option value="Scheduled">Scheduled</option>
                        <option value="Reminder Sent">Reminder Sent</option>
                        <option value="Pending Action">Pending Action</option>
                        <option value="Renewed">Renewed</option>
                      </Select>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          sendDemoWhatsApp({
                            clientId: rec.clientId,
                            templateType: "Work Status Update",
                            recipientPhone: client?.phone || "+91 98220 00000",
                            body: `Namaste ${client?.name},\n\nFriendly reminder from Gothal & Co.: Your ${rec.policyName} renewal is due on ${formatDate(
                              rec.renewalDate
                            )}. Please share the renewal receipt once paid for tax filing records.\n\nRegards,\nGothal & Co.`,
                            triggeredBy: "Investment Follow-up CRM",
                          });
                          updateInvestmentStatus(rec.id, "Reminder Sent");
                        }}
                      >
                        <Send className="h-3.5 w-3.5 text-brand-600" />
                        Remind
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Add Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add Investment / Insurance Follow-up"
        subtitle="Track renewal & maturity reminder dates"
      >
        <form onSubmit={handleAdd} className="space-y-3.5">
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Client">
              <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
                {state.clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Investment / Policy Type">
              <Select value={invType} onChange={(e) => setInvType(e.target.value as InvestmentType)}>
                <option value="Term Life Insurance">Term Life Insurance</option>
                <option value="Health Insurance">Health Insurance</option>
                <option value="ELSS / Mutual Fund">ELSS / Mutual Fund</option>
                <option value="Corporate FD">Corporate FD</option>
                <option value="NPS / Retirement">NPS / Retirement</option>
                <option value="Keyman Insurance">Keyman Insurance</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Policy / Instrument Name" required>
              <Input
                required
                value={policyName}
                onChange={(e) => setPolicyName(e.target.value)}
                placeholder="e.g., HDFC Optima Secure Health Plan"
              />
            </Field>
            <Field label="Provider">
              <Input
                value={provider}
                onChange={(e) => setProvider(e.target.value)}
                placeholder="e.g., HDFC ERGO"
              />
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-4">
            <Field label="Premium / Value (₹)">
              <Input type="number" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </Field>
            <Field label="Renewal Date">
              <Input type="date" value={renewalDate} onChange={(e) => setRenewalDate(e.target.value)} />
            </Field>
            <Field label="Maturity Date">
              <Input type="date" value={maturityDate} onChange={(e) => setMaturityDate(e.target.value)} />
            </Field>
            <Field label="Reminder Date">
              <Input type="date" value={reminderDate} onChange={(e) => setReminderDate(e.target.value)} />
            </Field>
          </div>
          <Field label="Assigned Employee">
            <Select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
              {state.staff.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Follow-up Notes">
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Record</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
