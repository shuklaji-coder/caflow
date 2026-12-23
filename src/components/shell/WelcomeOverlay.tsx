"use client";

import React from "react";
import { ArrowRight, Building2, CheckCircle2, PlayCircle, ShieldCheck, Sparkles } from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";
import { Button } from "@/components/ui/Primitives";

export function WelcomeOverlay() {
  const { state, hydrated, dismissWelcome, setGuidedTour } = useCAFlow();

  if (!hydrated || state.hasDismissedWelcome) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy-950/85 p-3 backdrop-blur-sm sm:p-4">
      <div className="animate-fade-slide relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-navy-700/40 bg-white shadow-2xl">
        {/* Top Navy Executive Header */}
        <div className="border-b border-navy-800 bg-navy-900 px-5 py-5 text-white sm:px-8 sm:py-7">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold tracking-tight text-white">
                CF
              </div>
              <div>
                <div className="text-sm font-semibold tracking-wide">CAFLOW</div>
                <div className="text-[11px] text-navy-200">Automate. Organize. Grow.</div>
              </div>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-navy-600 bg-navy-800 px-3 py-1 text-[11px] font-medium text-navy-100">
              <Sparkles className="h-3 w-3 text-brand-400" />
              Interactive Executive Demo
            </span>
          </div>

          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-white">
            Welcome to CAFlow
          </h1>
          <p className="mt-1.5 text-base text-navy-100">
            Your practice. One intelligent workspace.
          </p>
        </div>

        {/* Body */}
        <div className="px-5 py-5 sm:px-8 sm:py-7">
          <div className="grid gap-4 rounded-xl border border-surface-border bg-surface-bg p-5 sm:grid-cols-2">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Prepared exclusively for
              </div>
              <div className="mt-1.5 flex items-center gap-2 text-base font-bold text-navy-900">
                <Building2 className="h-4 w-4 text-brand-600" />
                GOTHAL &amp; CO.
              </div>
              <div className="text-xs font-medium text-ink-secondary">
                Chartered Accountants • CA. Milind G. Gothal
              </div>
            </div>
            <div className="border-t border-surface-border pt-3 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Technology Partner
              </div>
              <div className="mt-1.5 text-base font-bold text-ink">
                TECHLIFA TECHNOLOGIES
              </div>
              <div className="text-xs text-ink-secondary">
                CA Practice Management &amp; Automation Ecosystem
              </div>
            </div>
          </div>

          <div className="mt-5 grid gap-2.5 text-xs text-ink-secondary sm:grid-cols-3">
            <div className="flex items-center gap-2 rounded-lg border border-surface-border px-3 py-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>1,248 Clients &amp; Smart CRM</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-surface-border px-3 py-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>Docs, Compliance &amp; Kanban</span>
            </div>
            <div className="flex items-center gap-2 rounded-lg border border-surface-border px-3 py-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-brand-600" />
              <span>Client Self-Service Portal</span>
            </div>
          </div>

          <p className="mt-5 text-xs leading-relaxed text-ink-muted">
            &ldquo;Your team focuses on professional accounting work. CAFlow handles repetitive operational work.&rdquo; — Preloaded with fictional demo data for live presentation.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-surface-border pt-5">
            <button
              onClick={() => {
                dismissWelcome();
                setGuidedTour(true, 0);
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-600 hover:text-brand-700"
            >
              <PlayCircle className="h-4 w-4" />
              Launch 8-Step Guided Meeting Tour
            </button>

            <Button size="lg" onClick={dismissWelcome}>
              Explore Your Digital Office
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
