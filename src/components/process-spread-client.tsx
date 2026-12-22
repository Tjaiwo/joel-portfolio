"use client";

import { useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { HOW_I_WORK_STEPS } from "@/data/how-i-work";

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
    <div className="space-y-8">
      {/* 4-stage manga grid */}
      <div
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5"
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
              className={`group relative text-left p-6 lg:p-7 border-[3px] cursor-pointer transition-[transform,box-shadow,border-color,background-color] duration-150 focus-visible:outline-2 focus-visible:outline-[var(--obsidian-accent)] focus-visible:outline-offset-2 ${
                isActive
                  ? "bg-[var(--obsidian-elevated)] text-[var(--obsidian-ink)] border-[var(--obsidian-accent)] shadow-[7px_7px_0_var(--obsidian-accent)] -translate-x-0.5 -translate-y-0.5"
                  : "bg-[var(--obsidian-surface)] text-[var(--obsidian-ink)] border-[var(--obsidian-rule)] shadow-[5px_5px_0_var(--primary)] hover:border-[var(--obsidian-accent)] hover:-translate-x-0.5 hover:-translate-y-0.5"
              }`}
            >

              <div className="flex items-center justify-between gap-2 mb-6 font-mono text-[11px] uppercase tracking-[0.12em]">
                <span
                  className={`tabular-nums ${
                    isActive ? "text-[var(--obsidian-accent)]" : "text-[var(--obsidian-muted)]"
                  }`}
                >
                  {step.number}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] text-[var(--obsidian-muted)] tabular-nums">
                  {isCompleted && (
                    <Check size={11} className="text-[var(--obsidian-accent)]" aria-hidden="true" />
                  )}
                  {step.duration}
                </span>
              </div>

              <h3 className="text-3xl font-normal uppercase tracking-[0.03em] leading-[1.05] text-[var(--obsidian-ink)] mb-3" style={{ fontFamily: "var(--font-manga-heading)" }}>
                {step.title}
              </h3>

              <p className="text-sm leading-relaxed text-[var(--obsidian-muted)]">
                {step.body}
              </p>
            </button>
          );
        })}
      </div>

      {/* Delivery Trace Panel */}
      <div
        id={`process-trace-${activeStep.number}`}
        role="tabpanel"
        aria-labelledby={`process-tab-${activeStep.number}`}
        className="border-4 border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] shadow-[8px_8px_0_var(--primary)] overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-3.5 bg-[var(--primary)] text-[var(--primary-foreground)] border-b-4 border-[var(--obsidian-rule)] font-mono text-[11px] font-bold uppercase tracking-[0.1em]">
          <span>
            Delivery Trace // {activeStep.title}
          </span>
          <span className="tabular-nums">
            Stage {activeIndex + 1} of {HOW_I_WORK_STEPS.length} · {activeStep.duration}
          </span>
        </div>

        <div className="h-1.5 w-full bg-[var(--obsidian)]" aria-hidden="true">
          <div
            className="h-full bg-[var(--obsidian-accent)] transition-[width] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto] gap-8 p-6 sm:p-8 items-center">
          <ol className="space-y-4" aria-label={`Trace outputs for ${activeStep.title}`}>
            {activeStep.trace.map((event, idx) => (
              <li
                key={event.tag}
                className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 pb-4 last:pb-0 border-b border-[var(--obsidian-rule)] last:border-b-0"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <span
                    className={`inline-flex h-5 w-5 items-center justify-center shrink-0 border-2 text-[10px] font-mono font-bold ${
                      event.state === "done"
                        ? "border-[var(--obsidian-accent)] bg-[var(--obsidian-accent)] text-[#111214]"
                        : "border-[var(--obsidian-rule)] text-[var(--obsidian-ink)]"
                    }`}
                    aria-hidden="true"
                  >
                    {event.state === "done" ? (
                      <Check size={11} strokeWidth={2.5} />
                    ) : (
                      <span className="tabular-nums">{idx + 1}</span>
                    )}
                  </span>
                  <span className="text-sm sm:text-[15px] text-[var(--obsidian-ink)] leading-snug">
                    {event.label}
                  </span>
                </div>
                <code className="px-2.5 py-1 border border-[var(--obsidian-rule)] bg-[var(--obsidian)] font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--obsidian-muted)] rounded-[2px] shrink-0">
                  {event.artifact}
                </code>
              </li>
            ))}
          </ol>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-center lg:items-end justify-between gap-4 pt-5 lg:pt-0 lg:pl-8 border-t lg:border-t-0 lg:border-l border-[var(--obsidian-rule)] shrink-0">
            <div className="lg:text-right">
              <div className="font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]">
                Handover
              </div>
              <div className="text-xl uppercase tracking-[0.03em] text-[var(--obsidian-ink)] mt-0.5" style={{ fontFamily: "var(--font-manga-heading)" }}>
                {activeStep.outputLabel}
              </div>
            </div>

            {activeIndex < HOW_I_WORK_STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => setActiveIndex((i) => Math.min(HOW_I_WORK_STEPS.length - 1, i + 1))}
                className="btn-ghost-dark"
              >
                <span>Next stage</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            ) : (
              <Link href="/contact" className="btn-vermilion">
                <span>Start a brief</span>
                <ArrowRight size={14} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
