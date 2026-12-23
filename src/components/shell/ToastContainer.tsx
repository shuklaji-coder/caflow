"use client";

import React from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { useCAFlow } from "@/context/CAFlowContext";

export function ToastContainer() {
  const { toasts, dismissToast } = useCAFlow();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-20 left-3 right-3 z-50 flex flex-col gap-2 sm:right-auto sm:max-w-sm lg:bottom-4 lg:left-4">
      {toasts.map((t) => {
        const Icon =
          t.variant === "warning" || t.variant === "error"
            ? AlertTriangle
            : t.variant === "info"
            ? Info
            : CheckCircle2;
        const iconColor =
          t.variant === "warning"
            ? "text-amber-600"
            : t.variant === "error"
            ? "text-rose-600"
            : t.variant === "info"
            ? "text-brand-600"
            : "text-emerald-600";

        return (
          <div
            key={t.id}
            className="animate-fade-slide flex items-start gap-3 rounded-xl border border-surface-border bg-white px-4 py-3 shadow-elevated"
          >
            <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${iconColor}`} />
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-ink">{t.title}</div>
              {t.description && (
                <div className="mt-0.5 text-[11px] leading-snug text-ink-muted">{t.description}</div>
              )}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="rounded p-0.5 text-ink-muted hover:bg-slate-100 hover:text-ink"
              aria-label="Dismiss notification"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
