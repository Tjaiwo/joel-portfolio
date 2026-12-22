import { ProcessSpreadClient } from "@/components/process-spread-client";

export function ProcessSequence() {
  return (
    <section
      className="process-sequence relative isolate overflow-hidden bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-b-4 border-[var(--border)]"
      aria-labelledby="how-i-work-heading"
    >
      <div className="halftone-dark" aria-hidden="true" />
      <div className="lp-section relative z-10">
        <div className="mb-12 lg:mb-14 flex flex-wrap items-end justify-between gap-6 border-b-4 border-[var(--obsidian-rule)] pb-7">
          <div className="max-w-xl">
            <h2
              id="how-i-work-heading"
              className="uppercase tracking-[0.025em] leading-[1] text-[var(--obsidian-ink)]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(2.25rem, 4.6vw, 3.85rem)" }}
            >
              How I <em className="text-[var(--obsidian-accent)]">work.</em>
            </h2>
          </div>
          <p className="text-sm text-[var(--obsidian-muted)] max-w-[40ch] leading-relaxed">
            Four deliberate stages from first discovery call to production launch and documented handover. Select a stage to inspect its deliverables.
          </p>
        </div>

        <ProcessSpreadClient />
      </div>
    </section>
  );
}
