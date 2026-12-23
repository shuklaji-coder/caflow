"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, ShieldCheck } from "lucide-react";

const BOOT_STEPS = [
  { threshold: 0, label: "Initializing Gothal & Co. Digital Office..." },
  { threshold: 30, label: "Loading 1,248 Client Records & Document Vault..." },
  { threshold: 62, label: "Syncing Compliance Calendar & Staff Kanban..." },
  { threshold: 88, label: "Workspace Ready for CA. Milind G. Gothal" },
];

export function Preloader({
  forceShowToken = 0,
}: {
  forceShowToken?: number;
}) {
  const [visible, setVisible] = useState(true);
  const [fadingOut, setFadingOut] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setVisible(true);
    setFadingOut(false);
    setProgress(0);

    const start = performance.now();
    const duration = 2100; // 2.1s smooth boot sequence
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const ratio = Math.min(1, elapsed / duration);
      // Smooth easeOutCubic curve
      const eased = 1 - Math.pow(1 - ratio, 3);
      setProgress(Math.round(eased * 100));

      if (ratio < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          setFadingOut(true);
          setTimeout(() => setVisible(false), 450);
        }, 220);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [forceShowToken]);

  if (!visible) return null;

  const activeStepIndex = BOOT_STEPS.reduce(
    (acc, step, idx) => (progress >= step.threshold ? idx : acc),
    0
  );

  const handleSkip = () => {
    setProgress(100);
    setFadingOut(true);
    setTimeout(() => setVisible(false), 300);
  };

  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col items-center justify-between overflow-y-auto bg-navy-950 px-4 py-5 text-white transition-opacity duration-500 sm:px-6 sm:py-8 ${
        fadingOut ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
    >
      {/* Subtle architectural grid background */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(to right, #9FB3C8 1px, transparent 1px), linear-gradient(to bottom, #9FB3C8 1px, transparent 1px)",
          backgroundSize: "48px 48px",
        }}
      />

      {/* Top Subtle Status Pill */}
      <div className="relative z-10 flex w-full max-w-2xl items-center justify-between text-[11px] text-navy-300">
        <div className="inline-flex items-center gap-1.5 rounded-full border border-navy-800 bg-navy-900/90 px-3 py-1">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
          <span className="font-medium tracking-wide text-navy-100">
            CAFLOW PRACTICE OS • v1.0
          </span>
        </div>
        <button
          onClick={handleSkip}
          className="rounded-md px-2.5 py-1 text-[11px] font-medium text-navy-300 transition-colors hover:bg-navy-900 hover:text-white"
        >
          Skip Intro →
        </button>
      </div>

      {/* Center Animated Emblem & Progress */}
      <div className="relative z-10 flex w-full max-w-md flex-col items-center text-center">
        {/* Orbital Monogram */}
        <div className="animate-float-slow relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          {/* Outer dashed orbital ring */}
          <svg
            className="animate-orbit absolute inset-0 h-full w-full"
            viewBox="0 0 120 120"
            fill="none"
          >
            <circle
              cx="60"
              cy="60"
              r="54"
              stroke="#2563EB"
              strokeWidth="1.5"
              strokeDasharray="10 8"
              strokeOpacity="0.65"
            />
            <circle cx="60" cy="6" r="3" fill="#60A5FA" />
          </svg>

          {/* Inner counter-rotating arc */}
          <svg
            className="animate-orbit-reverse absolute inset-2 h-24 w-24"
            viewBox="0 0 100 100"
            fill="none"
          >
            <circle
              cx="50"
              cy="50"
              r="44"
              stroke="#334E68"
              strokeWidth="1.5"
            />
            <path
              d="M50 6 A44 44 0 0 1 94 50"
              stroke="#10B981"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>

          {/* Core CF Monogram */}
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-brand-500/40 bg-navy-900 shadow-elevated">
            <span className="text-xl font-bold tracking-tight text-white">CF</span>
          </div>
        </div>

        {/* Brand Wordmark */}
        <div className="mt-6">
          <h1 className="text-2xl font-semibold tracking-[0.16em] text-white sm:text-3xl">
            CAFLOW
          </h1>
          <p className="mt-1 text-xs font-medium tracking-widest text-brand-300 uppercase">
            Automate. Organize. Grow.
          </p>
        </div>

        {/* Client Firm Callout */}
        <div className="mt-5 rounded-xl border border-navy-800 bg-navy-900/80 px-5 py-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-navy-300">
            Prepared Exclusively For
          </div>
          <div className="mt-0.5 text-sm font-semibold text-white">
            GOTHAL &amp; CO. — CHARTERED ACCOUNTANTS
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-7 w-full">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-medium text-navy-100">
              {BOOT_STEPS[activeStepIndex].label}
            </span>
            <span className="tabular-nums font-mono font-semibold text-brand-300">
              {progress}%
            </span>
          </div>
          <div className="relative h-2 w-full overflow-hidden rounded-full bg-navy-800">
            <div
              className="relative h-full rounded-full bg-brand-600 transition-all duration-100"
              style={{ width: `${progress}%` }}
            >
              <div className="animate-shimmer absolute inset-0 w-1/2 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
            </div>
          </div>
        </div>

        {/* Step Checkmarks */}
        <div className="mt-5 grid w-full grid-cols-2 gap-2 text-left text-[11px]">
          {[
            "Client CRM (1,248)",
            "Smart Document Vault",
            "Compliance & Kanban",
            "Client Portal & Billing",
          ].map((item, idx) => {
            const done = progress >= (idx + 1) * 24;
            return (
              <div
                key={item}
                className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 transition-colors duration-200 ${
                  done
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-200"
                    : "border-navy-800 bg-navy-900/50 text-navy-400"
                }`}
              >
                <CheckCircle2
                  className={`h-3.5 w-3.5 shrink-0 ${
                    done ? "text-emerald-400" : "text-navy-600"
                  }`}
                />
                <span className="truncate">{item}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer Attribution */}
      <div className="relative z-10 flex items-center gap-2 text-[11px] text-navy-300">
        <ShieldCheck className="h-3.5 w-3.5 text-brand-400" />
        <span>
          Powered by <strong className="font-semibold text-white">Techlifa Technologies</strong>
        </span>
      </div>
    </div>
  );
}
