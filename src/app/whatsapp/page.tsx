"use client";

import React, { useEffect, useState } from "react";
import {
  MessageSquare,
  Send,
  CheckCheck,
  Info,
  Clock,
  Sparkles,
} from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import { DEMO_WHATSAPP_TEMPLATES } from "@/data/seed";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  PageHeader,
  Select,
  Textarea,
  statusToVariant,
} from "@/components/ui/Primitives";
import { WhatsAppTemplateType } from "@/types/caflow";
import { formatDateTime, formatINR } from "@/lib/utils";

const TEMPLATE_KEYS = Object.keys(DEMO_WHATSAPP_TEMPLATES) as WhatsAppTemplateType[];

export default function WhatsAppAutomationPage() {
  const { state, sendDemoWhatsApp } = useCAFlow();

  const [selectedClientId, setSelectedClientId] = useState(state.clients[0]?.id || "cli-1");
  const [selectedTemplate, setSelectedTemplate] = useState<WhatsAppTemplateType>(
    "Document Pending Reminder"
  );
  const [messageBody, setMessageBody] = useState("");

  const selectedClient = state.clients.find((c) => c.id === selectedClientId);
  const assignedStaff = state.staff.find((s) => s.id === selectedClient?.assignedStaffId);
  const clientUnpaid = state.invoices.find(
    (i) => i.clientId === selectedClientId && (i.status === "Unpaid" || i.status === "Overdue")
  );

  // Hydrate template variables whenever client or template changes
  useEffect(() => {
    const raw = DEMO_WHATSAPP_TEMPLATES[selectedTemplate].body;
    const populated = raw
      .replace(/{{client_name}}/g, selectedClient?.name || "Client")
      .replace(/{{service_name}}/g, selectedClient?.services[0] || "GST filing")
      .replace(/{{due_date}}/g, "28 Dec 2026")
      .replace(/{{invoice_no}}/g, clientUnpaid?.invoiceNumber || "GC/26-27/1041")
      .replace(/{{amount}}/g, formatINR(clientUnpaid?.totalAmount || 45000))
      .replace(/{{staff_name}}/g, assignedStaff?.name || "CA. Milind Gothal");
    setMessageBody(populated);
  }, [selectedClientId, selectedTemplate, selectedClient, assignedStaff, clientUnpaid]);

  const handleDemoSend = () => {
    if (!selectedClient || !messageBody.trim()) return;
    sendDemoWhatsApp({
      clientId: selectedClient.id,
      templateType: selectedTemplate,
      recipientPhone: selectedClient.phone,
      body: messageBody.trim(),
      triggeredBy: "CA. Milind Gothal",
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="WhatsApp Automation Center"
        subtitle="Preview, personalize, and simulate automated client reminders for documents, payments, and compliance."
      />

      {/* Explicit Demo Integration Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
        <div className="flex items-center gap-2.5">
          <Info className="h-4 w-4 shrink-0 text-amber-700" />
          <span>
            <strong>Simulated Demo Mode:</strong> Clicking &ldquo;Trigger Demo Send&rdquo; logs a realistic message preview in history. Actual WhatsApp delivery requires an approved{" "}
            <strong>WhatsApp Business API</strong> integration.
          </span>
        </div>
        <Badge variant="warning">API Status: Demo Simulation</Badge>
      </div>

      {/* Main Composer & WhatsApp Phone Preview */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Left: Template Selector + Composer */}
        <Card className="lg:col-span-7">
          <CardHeader
            title="Automated Message Composer"
            subtitle="Choose a Gothal & Co. template and personalize before sending"
          />
          <div className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="1. Select Client">
                <Select
                  value={selectedClientId}
                  onChange={(e) => setSelectedClientId(e.target.value)}
                >
                  {state.clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.phone})
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="2. Select Message Template">
                <Select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value as WhatsAppTemplateType)}
                >
                  {TEMPLATE_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {key}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            {/* Template Quick Pills */}
            <div className="flex flex-wrap gap-1.5">
              {TEMPLATE_KEYS.map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedTemplate(key)}
                  className={`rounded-lg border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                    selectedTemplate === key
                      ? "border-navy-900 bg-navy-900 text-white"
                      : "border-surface-border bg-white text-ink-secondary hover:bg-slate-50"
                  }`}
                >
                  {key}
                </button>
              ))}
            </div>

            <Field label="3. Edit Message Content">
              <Textarea
                rows={8}
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                className="font-sans text-[13px] leading-relaxed"
              />
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-surface-border pt-3">
              <div className="flex items-center gap-1.5 text-[11px] text-ink-muted">
                <Sparkles className="h-3.5 w-3.5 text-brand-600" />
                Variables auto-filled for {selectedClient?.name}
              </div>
              <Button variant="secondary" onClick={handleDemoSend}>
                <Send className="h-4 w-4" />
                Trigger Demo Send
              </Button>
            </div>
          </div>
        </Card>

        {/* Right: WhatsApp Phone Live Preview */}
        <Card className="overflow-hidden lg:col-span-5">
          <CardHeader
            title="Live Client Preview"
            subtitle={`Recipient: ${selectedClient?.phone || "—"}`}
            action={<Badge variant="success">WhatsApp Business Style</Badge>}
          />
          <div className="bg-[#ECE5DD] p-5">
            <div className="mx-auto max-w-sm overflow-hidden rounded-2xl border border-slate-300 bg-[#EFEAE2] shadow-md">
              {/* WA Header */}
              <div className="flex items-center gap-3 bg-[#075E54] px-4 py-3 text-white">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                  GC
                </div>
                <div>
                  <div className="text-xs font-semibold">Gothal &amp; Co. CA</div>
                  <div className="text-[10px] text-emerald-100">Official Practice Desk (Demo)</div>
                </div>
              </div>

              {/* Chat Bubble */}
              <div className="p-4">
                <div className="rounded-xl rounded-tl-none bg-white p-3.5 text-xs leading-relaxed text-[#111B21] shadow-sm">
                  <p className="whitespace-pre-line">{messageBody}</p>
                  <div className="mt-2 flex items-center justify-end gap-1 text-[10px] text-slate-400">
                    <span>Just now</span>
                    <CheckCheck className="h-3.5 w-3.5 text-[#53BDEB]" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {/* Message History */}
      <Card className="overflow-hidden">
        <CardHeader
          title="Simulated WhatsApp Message History"
          subtitle={`${state.whatsappMessages.length} logged notifications`}
        />
        <div className="divide-y divide-surface-border">
          {state.whatsappMessages.map((msg) => {
            const client = state.clients.find((c) => c.id === msg.clientId);
            return (
              <div key={msg.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <MessageSquare className="h-4 w-4 text-emerald-600" />
                    <span className="text-xs font-semibold text-ink">{client?.name || "Client"}</span>
                    <span className="text-[11px] text-ink-muted">({msg.recipientPhone})</span>
                    <Badge variant="blue">{msg.templateType}</Badge>
                    <Badge variant={statusToVariant(msg.status)}>{msg.status}</Badge>
                  </div>
                  <p className="whitespace-pre-line text-xs text-ink-secondary">{msg.body}</p>
                </div>
                <div className="shrink-0 text-right text-[11px] text-ink-muted">
                  <div className="inline-flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {formatDateTime(msg.sentAt)}
                  </div>
                  <div className="mt-0.5">By {msg.triggeredBy}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
