import { ProcessSpreadClient } from "@/components/process-spread-client";

export function ProcessSequence() {
  return (
    <section
      className="process-sequence relative bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-b border-[var(--obsidian-rule)]"
      aria-labelledby="how-i-work-heading"
    >
      <div className="lp-section">
        <div className="mb-12 lg:mb-14 flex flex-wrap items-end justify-between gap-6 border-b border-[var(--obsidian-rule)] pb-7">
          <div className="max-w-xl">
            <h2
              id="how-i-work-heading"
              className="font-serif font-normal tracking-[-0.03em] leading-[1.02] text-[var(--obsidian-ink)]"
              style={{ fontSize: "clamp(2.15rem, 4.4vw, 3.6rem)" }}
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
