"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarClock,
  Plus,
  Video,
  Building2,
  Phone,
  Send,
  CheckCircle2,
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
import { AppointmentStatus, AppointmentType } from "@/types/caflow";
import { formatDate } from "@/lib/utils";

export default function AppointmentsPage() {
  const { state, addAppointment, updateAppointmentStatus, sendDemoWhatsApp } = useCAFlow();

  const [modalOpen, setModalOpen] = useState(false);
  const [clientId, setClientId] = useState(state.clients[0]?.id || "cli-1");
  const [type, setType] = useState<AppointmentType>("Tax Consultation");
  const [date, setDate] = useState("2026-12-24");
  const [time, setTime] = useState("11:00");
  const [staffId, setStaffId] = useState(state.staff[0]?.id || "stf-1");
  const [mode, setMode] = useState<"In-Office" | "Video Call" | "Phone Call">("In-Office");
  const [notes, setNotes] = useState("");

  const sortedAppointments = useMemo(() => {
    return [...state.appointments].sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));
  }, [state.appointments]);

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    addAppointment({
      clientId,
      type,
      date,
      time,
      durationMinutes: 45,
      assignedStaffId: staffId,
      mode,
      status: "Confirmed",
      notes: notes.trim() || "Scheduled consultation.",
    });
    setNotes("");
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointment Management"
        subtitle="Coordinate client consultations, GST reviews, and audit meetings for CA Milind & staff."
        actions={
          <Button onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Book Appointment
          </Button>
        }
      />

      <div className="grid gap-5 lg:grid-cols-12">
        {/* Upcoming Slots Schedule */}
        <Card className="lg:col-span-8">
          <CardHeader
            title="Scheduled Consultations"
            subtitle={`${sortedAppointments.length} active appointments`}
          />
          <div className="divide-y divide-surface-border">
            {sortedAppointments.map((apt) => {
              const client = state.clients.find((c) => c.id === apt.clientId);
              const staff = state.staff.find((s) => s.id === apt.assignedStaffId);
              const ModeIcon =
                apt.mode === "Video Call" ? Video : apt.mode === "Phone Call" ? Phone : Building2;

              return (
                <div
                  key={apt.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="flex h-11 w-14 shrink-0 flex-col items-center justify-center rounded-xl border border-surface-border bg-surface-bg text-center">
                      <span className="text-[10px] font-semibold uppercase text-brand-600">
                        {formatDate(apt.date).split(" ")[1]}
                      </span>
                      <span className="tabular-nums text-sm font-bold text-ink">
                        {formatDate(apt.date).split(" ")[0]}
                      </span>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-ink">{client?.name || "Client"}</span>
                        <Badge variant="navy">{apt.type}</Badge>
                        <Badge variant={statusToVariant(apt.status)}>{apt.status}</Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-ink-secondary">
                        <span className="tabular-nums font-medium">{apt.time} ({apt.durationMinutes} min)</span>
                        <span className="inline-flex items-center gap-1">
                          <ModeIcon className="h-3.5 w-3.5 text-ink-muted" />
                          {apt.mode}
                        </span>
                        <span>With {staff?.name || "CA Milind"}</span>
                      </div>
                      <p className="mt-1 text-xs text-ink-muted">{apt.notes}</p>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <Select
                      value={apt.status}
                      onChange={(e) =>
                        updateAppointmentStatus(apt.id, e.target.value as AppointmentStatus)
                      }
                      className="h-8 w-32 text-xs"
                    >
                      <option value="Confirmed">Confirmed</option>
                      <option value="Pending">Pending</option>
                      <option value="Completed">Completed</option>
                      <option value="Rescheduled">Rescheduled</option>
                    </Select>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        sendDemoWhatsApp({
                          clientId: apt.clientId,
                          templateType: "Appointment Confirmation",
                          recipientPhone: client?.phone || "+91 98220 00000",
                          body: `Namaste ${client?.name},\n\nYour ${apt.type} (${apt.mode}) with ${
                            staff?.name || "CA Milind"
                          } at Gothal & Co. is confirmed for ${formatDate(apt.date)} at ${
                            apt.time
                          }.\n\nRegards,\nGothal & Co.`,
                          triggeredBy: "Appointments Desk",
                        })
                      }
                      title="Send Confirmation Reminder"
                    >
                      <Send className="h-3.5 w-3.5 text-brand-600" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </Card>

        {/* Quick Reminder Summary */}
        <Card className="lg:col-span-4">
          <CardHeader title="Upcoming Reminders" subtitle="Today & next 48 hours" />
          <div className="space-y-3 p-5">
            {sortedAppointments
              .filter((a) => a.status === "Confirmed" || a.status === "Pending")
              .slice(0, 4)
              .map((apt) => {
                const client = state.clients.find((c) => c.id === apt.clientId);
                return (
                  <div key={apt.id} className="rounded-xl border border-surface-border bg-surface-bg p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
                        <CalendarClock className="h-3.5 w-3.5 text-brand-600" />
                        {formatDate(apt.date)} • {apt.time}
                      </span>
                      <Badge variant={statusToVariant(apt.status)}>{apt.status}</Badge>
                    </div>
                    <div className="mt-1.5 text-xs font-medium text-navy-900">{client?.name}</div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-[11px] text-ink-muted">{apt.type}</span>
                      {apt.status !== "Confirmed" && (
                        <button
                          onClick={() => updateAppointmentStatus(apt.id, "Confirmed")}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline"
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          Confirm
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      </div>

      {/* Book Appointment Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Book Client Appointment"
        subtitle="Add consultation to Gothal & Co. calendar"
      >
        <form onSubmit={handleBook} className="space-y-3.5">
          <Field label="Client">
            <Select value={clientId} onChange={(e) => setClientId(e.target.value)}>
              {state.clients.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Appointment Type">
              <Select value={type} onChange={(e) => setType(e.target.value as AppointmentType)}>
                <option value="Tax Consultation">Tax Consultation</option>
                <option value="GST Review">GST Review</option>
                <option value="Audit Planning">Audit Planning</option>
                <option value="Notice & Scrutiny">Notice &amp; Scrutiny</option>
                <option value="Onboarding Call">Onboarding Call</option>
                <option value="Investment Review">Investment Review</option>
              </Select>
            </Field>
            <Field label="Mode">
              <Select
                value={mode}
                onChange={(e) => setMode(e.target.value as "In-Office" | "Video Call" | "Phone Call")}
              >
                <option value="In-Office">In-Office (FC Road, Pune)</option>
                <option value="Video Call">Video Call</option>
                <option value="Phone Call">Phone Call</option>
              </Select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Date">
              <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </Field>
            <Field label="Time">
              <Input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </Field>
            <Field label="Assigned CA / Staff">
              <Select value={staffId} onChange={(e) => setStaffId(e.target.value)}>
                {state.staff.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
          <Field label="Meeting Notes">
            <Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
          </Field>
          <div className="flex justify-end gap-2 border-t border-surface-border pt-3">
            <Button type="button" variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit">Save Appointment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
