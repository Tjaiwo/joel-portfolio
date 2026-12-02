import { HOW_I_WORK_STEPS } from "@/data/how-i-work";

const STEP_OFFSETS = [
  "md:-translate-x-4 md:-rotate-[1deg]",
  "md:translate-x-6 md:translate-y-8 md:rotate-[1deg]",
  "md:-translate-x-6 md:-translate-y-2 md:rotate-[1deg]",
  "md:translate-x-4 md:translate-y-6 md:-rotate-[1deg]",
] as const;

const STEP_JP = ["傾聴", "構想", "設計", "実装"] as const;

export function ProcessSequence() {
  return (
    <section
      className="process-sequence relative isolate overflow-hidden border-t-4 border-b-4 border-[var(--border)] bg-[#1C1C20] px-5 py-[90px] text-[#EDEAE2] md:px-12 lg:py-[120px]"
      style={
        {
          "--background": "#1C1C20",
          "--foreground": "#EDEAE2",
          "--card": "#242429",
          "--primary": "#E06B56",
          "--primary-foreground": "#18181B",
          "--muted-foreground": "#B8B5AD",
          "--border": "#DCD8CE",
        } as React.CSSProperties
      }
      aria-labelledby="how-i-work-heading"
    >
      <div className="relative z-10 isolate mx-auto w-full max-w-6xl">
        <div className="anime-focus-lines" aria-hidden="true" />

        <div className="mb-12 lg:mb-14 flex flex-wrap items-end justify-between gap-4 border-b-4 border-[#FAFAF8] pb-5">
          <div className="relative inline-block">
            <span
              className="jp-sticker jp-accent -top-4 -right-10 -rotate-3"
              aria-hidden="true"
            >
              工程
            </span>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#B0AFA9] mb-1">
              CH.02 // PROCESS SEQUENCE
            </p>
            <h2 id="how-i-work-heading" className="lp-heading !mb-0 text-[#FAFAF8]">
              How I <em>work.</em>
            </h2>
          </div>
          <span
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E06B56]"
            aria-hidden="true"
          >
            4-PANEL ACTION SPREAD
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 pb-8">
          {HOW_I_WORK_STEPS.map((step, i) => (
            <article
              key={step.number}
              className={`manga-panel relative bg-[#242429] text-[#EDEAE2] border-[#DCD8CE] shadow-[8px_8px_0_#E06B56] ${STEP_OFFSETS[i] ?? ""}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b-2 border-dashed border-[#FAFAF8]/35 pb-2 font-mono text-xs uppercase tracking-[0.12em]">
                <span className="font-bold text-[#E06B56]">{step.code}</span>
                <span className="jp-accent font-black text-[#FAFAF8]/75" aria-hidden="true">
                  {STEP_JP[i]}
                </span>
              </div>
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
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#B0AFA9]">
                {step.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
