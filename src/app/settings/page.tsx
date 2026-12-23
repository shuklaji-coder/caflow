"use client";

import React, { useState } from "react";
import { RotateCcw, Compass, Sparkles, Save, ShieldCheck } from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import {
  Badge,
  Button,
  Card,
  CardHeader,
  Field,
  Input,
  PageHeader,
  Textarea,
} from "@/components/ui/Primitives";

export default function SettingsPage() {
  const { state, updateSettings, resetDemoData, setGuidedTour, reopenWelcome } = useCAFlow();

  const [firmName, setFirmName] = useState(state.settings.firmName);
  const [partnerName, setPartnerName] = useState(state.settings.partnerName);
  const [email, setEmail] = useState(state.settings.email);
  const [phone, setPhone] = useState(state.settings.phone);
  const [address, setAddress] = useState(state.settings.address);
  const [gstin, setGstin] = useState(state.settings.gstin);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      firmName,
      partnerName,
      email,
      phone,
      address,
      gstin,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Practice & Demo Settings"
        subtitle="Configure Gothal & Co. firm details, automation preferences, and live presentation controls."
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Firm Profile */}
        <Card className="lg:col-span-7">
          <CardHeader title="Firm Identity & Billing Profile" subtitle="Appears on invoices and client portal" />
          <form onSubmit={handleSave} className="space-y-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Firm Name">
                <Input value={firmName} onChange={(e) => setFirmName(e.target.value)} />
              </Field>
              <Field label="Managing Partner">
                <Input value={partnerName} onChange={(e) => setPartnerName(e.target.value)} />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Official Email">
                <Input value={email} onChange={(e) => setEmail(e.target.value)} />
              </Field>
              <Field label="Office Phone">
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </Field>
            </div>
            <Field label="Office Address">
              <Textarea rows={2} value={address} onChange={(e) => setAddress(e.target.value)} />
            </Field>
            <Field label="Firm GSTIN (Demo Identifier)">
              <Input value={gstin} onChange={(e) => setGstin(e.target.value)} className="font-mono" />
            </Field>
            <div className="flex justify-end border-t border-surface-border pt-3">
              <Button type="submit">
                <Save className="h-4 w-4" />
                Save Firm Settings
              </Button>
            </div>
          </form>
        </Card>

        {/* Automation & Demo Controls */}
        <div className="space-y-5 lg:col-span-5">
          <Card>
            <CardHeader title="Automation & Integration Status" subtitle="Demo vs live API separation" />
            <div className="space-y-3 p-5 text-xs">
              <div className="flex items-center justify-between rounded-lg border border-surface-border p-3">
                <div>
                  <div className="font-semibold text-ink">Auto Compliance &amp; Document Reminders</div>
                  <div className="text-[11px] text-ink-muted">Queues follow-ups in CAFlow Insights</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.settings.autoRemindersEnabled}
                  onChange={(e) => updateSettings({ autoRemindersEnabled: e.target.checked })}
                  className="h-4 w-4 accent-navy-900"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-surface-border p-3">
                <div>
                  <div className="font-semibold text-ink">Client Self-Service Portal</div>
                  <div className="text-[11px] text-ink-muted">Allow demo client logins &amp; uploads</div>
                </div>
                <input
                  type="checkbox"
                  checked={state.settings.clientPortalEnabled}
                  onChange={(e) => updateSettings({ clientPortalEnabled: e.target.checked })}
                  className="h-4 w-4 accent-navy-900"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-amber-200 bg-amber-50/70 p-3">
                <div>
                  <div className="font-semibold text-amber-950">WhatsApp Business API</div>
                  <div className="text-[11px] text-amber-800">
                    Simulated in Demo Mode; requires Meta-approved BSP credentials in production.
                  </div>
                </div>
                <Badge variant="warning">Simulated</Badge>
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Live Meeting Presentation Controls"
              subtitle="Techlifa Technologies Demo Toolkit"
            />
            <div className="space-y-2.5 p-5">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => setGuidedTour(true, 0)}
              >
                <Compass className="h-4 w-4 text-brand-600" />
                Launch 8-Step Guided Demo Walkthrough
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={reopenWelcome}
              >
                <Sparkles className="h-4 w-4 text-brand-600" />
                Show Executive Welcome Screen
              </Button>
              <Button
                variant="danger"
                className="w-full justify-start"
                onClick={resetDemoData}
              >
                <RotateCcw className="h-4 w-4" />
                Reset All Demo Data to Initial State
              </Button>
              <div className="flex items-center gap-2 pt-2 text-[11px] text-ink-muted">
                <ShieldCheck className="h-4 w-4 text-emerald-600" />
                Local persistence active — zero external API keys or credentials exposed.
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
