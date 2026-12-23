"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Compass, X } from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import { Button } from "@/components/ui/Primitives";

export const GUIDED_TOUR_STEPS = [
  {
    title: "1. Owner Dashboard",
    route: "/",
    note: "Executive pulse for CA Milind: 1,248 clients, ₹2,45,000 outstanding, CAFlow Insights, and compliance alerts.",
  },
  {
    title: "2. Open a Client Profile",
    route: "/clients/cli-1",
    note: "360° profile for Sahyadri Precision Engineering: Overview, Documents, Compliance, Invoices & Activity tabs.",
  },
  {
    title: "3. Show Pending Documents",
    route: "/documents?status=Pending",
    note: "Centralized Document Center tracking Received, Pending, Verified & Rejected client files.",
  },
  {
    title: "4. Generate a Document Request",
    route: "/documents?workflow=request",
    note: "5-step Smart Checklist wizard: pick client, select missing categories, generate checklist & send reminder.",
  },
  {
    title: "5. Show a Compliance Reminder",
    route: "/compliance",
    note: "Track GST, ITR, TDS, Advance Tax, Tax Audit & ROC deadlines with Calendar + List views and WhatsApp alerts.",
  },
  {
    title: "6. Assign a Task to Staff",
    route: "/staff",
    note: "Drag-and-drop Kanban board (To Do → Completed) across Amit, Priya, Rahul & Neha with workload metrics.",
  },
  {
    title: "7. Switch to Client Portal",
    route: "/portal",
    note: "Simple self-service portal where clients upload documents, track filings, download invoices & raise queries.",
  },
  {
    title: "8. Owner Analytics Dashboard",
    route: "/reports",
    note: "Revenue realization, client growth, staff productivity, compliance completion rate & downloadable PDF reports.",
  },
];

export function GuidedTourBar() {
  const router = useRouter();
  const { state, setGuidedTour } = useCAFlow();

  if (!state.guidedTourOpen) return null;

  const stepIndex = Math.max(0, Math.min(state.guidedTourStep, GUIDED_TOUR_STEPS.length - 1));
  const current = GUIDED_TOUR_STEPS[stepIndex];

  const goToStep = (idx: number) => {
    const clamped = Math.max(0, Math.min(idx, GUIDED_TOUR_STEPS.length - 1));
    setGuidedTour(true, clamped);
    router.push(GUIDED_TOUR_STEPS[clamped].route);
  };

  return (
    <div className="fixed bottom-20 left-3 right-3 z-40 rounded-xl border border-navy-700 bg-navy-900 p-4 text-white shadow-2xl sm:left-auto sm:right-4 sm:w-[calc(100vw-2rem)] sm:max-w-md lg:bottom-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600">
            <Compass className="h-4 w-4 text-white" />
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-300">
              Guided Demo Sequence • Step {stepIndex + 1} of {GUIDED_TOUR_STEPS.length}
            </div>
            <div className="text-sm font-semibold">{current.title}</div>
          </div>
        </div>
        <button
          onClick={() => setGuidedTour(false)}
          className="rounded-md p-1 text-navy-200 hover:bg-navy-800 hover:text-white"
          aria-label="Close guided tour"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <p className="mt-2.5 text-xs leading-relaxed text-navy-100">{current.note}</p>

      {/* Progress dots */}
      <div className="mt-3 flex items-center gap-1">
        {GUIDED_TOUR_STEPS.map((s, idx) => (
          <button
            key={s.title}
            onClick={() => goToStep(idx)}
            title={s.title}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              idx === stepIndex ? "bg-brand-400" : idx < stepIndex ? "bg-emerald-400" : "bg-navy-700"
            }`}
          />
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2">
        <Button
          size="sm"
          variant="outline"
          className="border-navy-700 bg-navy-800 text-white hover:bg-navy-700"
          onClick={() => goToStep(stepIndex - 1)}
          disabled={stepIndex === 0}
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Previous
        </Button>

        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            if (stepIndex < GUIDED_TOUR_STEPS.length - 1) {
              goToStep(stepIndex + 1);
            } else {
              setGuidedTour(false);
            }
          }}
        >
          {stepIndex < GUIDED_TOUR_STEPS.length - 1 ? (
            <>
              Next Step
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          ) : (
            "Finish Tour"
          )}
        </Button>
      </div>
    </div>
  );
}
