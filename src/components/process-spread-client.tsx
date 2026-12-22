"use client";

import { useState, type KeyboardEvent } from "react";
import { Check, ArrowRight, Terminal } from "lucide-react";
import { HOW_I_WORK_STEPS } from "@/data/how-i-work";

const STEP_JP = ["傾聴", "構想", "設計", "実装"] as const;

export function ProcessSpreadClient() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeStep = HOW_I_WORK_STEPS[activeIndex];
  const progressPct = ((activeIndex + 1) / HOW_I_WORK_STEPS.length) * 100;

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let next: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      next = (idx + 1) % HOW_I_WORK_STEPS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      next = (idx - 1 + HOW_I_WORK_STEPS.length) % HOW_I_WORK_STEPS.length;
    } else if (e.key === "Home") {
      next = 0;
    } else if (e.key === "End") {
      next = HOW_I_WORK_STEPS.length - 1;
    }
    if (next === null) return;
    e.preventDefault();
    setActiveIndex(next);
  };

  return (
    <div className="space-y-8 md:space-y-10">
      {/* 4-Panel Action Spread */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8"
        role="tablist"
        aria-label="Delivery process steps"
      >
        {HOW_I_WORK_STEPS.map((step, i) => {
          const isActive = i === activeIndex;
          const isCompleted = i < activeIndex;
          return (
            <button
              key={step.number}
              id={`process-tab-${step.number}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls={`process-trace-${step.number}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => setActiveIndex(i)}
              onKeyDown={(e) => handleKeyDown(e, i)}
              className={`manga-panel text-left relative cursor-pointer transition-[transform,box-shadow,border-color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-2 focus-visible:outline-[#E06B56] focus-visible:outline-offset-2 ${
                isActive
                  ? "bg-[#2C2C33] text-[#EDEAE2] border-[#E06B56] shadow-[10px_10px_0_#E06B56] -translate-x-0.5 -translate-y-0.5"
                  : "bg-[#242429] text-[#EDEAE2] border-[#DCD8CE] shadow-[6px_6px_0_#9A3221] hover:border-[#E06B56] hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
              }`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b-2 border-dashed border-[#FAFAF8]/30 pb-2 font-mono text-xs uppercase tracking-[0.12em]">
                <span className="inline-flex items-center gap-2 font-bold text-[#E06B56]">
                  <span>{step.code}</span>
                  {isActive && (
                    <span className="px-1.5 py-0.5 text-[9px] bg-[#E06B56] text-[#18181B] font-black leading-none">
                      ACTIVE
                    </span>
                  )}
                  {isCompleted && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] text-[#B8B5AD]">
                      <Check size={10} aria-hidden="true" />
                      PASSED
                    </span>
                  )}
                </span>
                <span className="jp-accent font-black text-[#FAFAF8]/75" aria-hidden="true">
                  {STEP_JP[i]}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <div className="flex items-baseline gap-4">
                  <span
                    className="font-mono text-3xl font-bold leading-none text-[#E06B56] tabular-nums"
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                  <h3 className="text-3xl sm:text-4xl font-normal uppercase tracking-[0.04em] text-[#FAFAF8]">
                    {step.title}
                  </h3>
                </div>
                <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#B8B5AD] tabular-nums shrink-0">
                  {step.duration}
                </span>
              </div>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B0AFA9]">
                {step.body}
              </p>
            </button>
          );
        })}
      </div>

      {/* Compact Delivery Trace Strip (affectui-inspired execution log) */}
      <div
        id={`process-trace-${activeStep.number}`}
        role="tabpanel"
        aria-labelledby={`process-tab-${activeStep.number}`}
        className="border-4 border-[#DCD8CE] bg-[#141418] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3 bg-[#1E1E24] border-b-2 border-[#DCD8CE]/25 font-mono text-[11px] uppercase tracking-[0.1em]">
          <div className="flex items-center gap-2.5 min-w-0">
            <Terminal size={14} className="text-[#E06B56] shrink-0" aria-hidden="true" />
            <span className="font-bold text-[#FAFAF8] truncate">
              DELIVERY_TRACE // {activeStep.code}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-[#B8B5AD] tabular-nums">
              STAGE {activeIndex + 1} / {HOW_I_WORK_STEPS.length}
            </span>
            <span className="px-2 py-0.5 border border-[#E06B56] text-[#E06B56] text-[10px] font-bold">
              {activeStep.duration}
            </span>
          </div>
        </div>

        {/* Crisp progress rail */}
        <div className="h-1.5 w-full bg-[#242429]" aria-hidden="true">
          <div
            className="h-full bg-[#E06B56] transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-6 p-5 sm:p-6 items-center">
          <ol className="space-y-3" aria-label={`Trace outputs for ${activeStep.title}`}>
            {activeStep.trace.map((event, idx) => (
              <li
                key={event.tag}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-4 pb-3 last:pb-0 border-b border-dashed border-[#FAFAF8]/15 last:border-b-0 font-mono text-xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center shrink-0 border ${
                      event.state === "done"
                        ? "border-[#E06B56] bg-[#E06B56] text-[#141418]"
                        : "border-[#FAFAF8] bg-[#242429] text-[#FAFAF8]"
                    }`}
                    aria-hidden="true"
                  >
                    {event.state === "done" ? (
                      <Check size={12} strokeWidth={3} />
                    ) : (
                      <span className="text-[10px] font-bold tabular-nums">{idx + 1}</span>
                    )}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#E06B56] shrink-0">
                    {event.tag}
                  </span>
                  <span className="text-[#EDEAE2] font-sans text-sm leading-snug">
                    {event.label}
                  </span>
                </div>
                <code className="px-2 py-0.5 border border-[#DCD8CE]/25 bg-[#242429] text-[10px] uppercase tracking-[0.08em] text-[#B8B5AD] shrink-0">
                  {event.artifact}
                </code>
              </li>
            ))}
          </ol>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-3 pt-4 lg:pt-0 lg:pl-6 border-t lg:border-t-0 lg:border-l border-dashed border-[#FAFAF8]/20 shrink-0">
            <div className="lg:text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#B8B5AD]">
                Client Handover
              </div>
              <div className="font-sans text-sm font-bold text-[#FAFAF8] mt-0.5">
                {activeStep.outputLabel}
              </div>
            </div>

            {activeIndex < HOW_I_WORK_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(HOW_I_WORK_STEPS.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 border-2 border-[#DCD8CE] bg-[#9A3221] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#FAFAF8] shadow-[3px_3px_0_#DCD8CE] cursor-pointer transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-x-px hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-2 focus-visible:outline-[#E06B56] focus-visible:outline-offset-2"
              >
                <span>Next stage</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            ) : (
              <a
                href="/contact"
                className="inline-flex items-center gap-1.5 border-2 border-[#DCD8CE] bg-[#E06B56] px-3.5 py-2 font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[#141418] shadow-[3px_3px_0_#DCD8CE] transition-[transform,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:-translate-x-px hover:-translate-y-px active:translate-x-[3px] active:translate-y-[3px] active:shadow-none focus-visible:outline-2 focus-visible:outline-[#FAFAF8] focus-visible:outline-offset-2"
              >
                <span>Start a brief</span>
                <ArrowRight size={13} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
