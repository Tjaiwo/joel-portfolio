import { HOW_I_WORK_STEPS } from "@/data/how-i-work";

export function ProcessSequence() {
  return (
    <section
      className="process-sequence relative isolate overflow-hidden border-t-2 border-b-2 border-[var(--border)] bg-[var(--secondary)] px-5 py-[90px] text-[var(--foreground)] md:px-12 lg:py-[120px]"
      aria-labelledby="how-i-work-heading"
    >
      <div className="relative z-10 isolate mx-auto w-full max-w-6xl">
        <div className="mb-12 lg:mb-14 flex flex-wrap items-end justify-between gap-4 border-b-2 border-[var(--border)] pb-5">
          <div className="relative inline-block">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--muted-foreground)] mb-1">
              WORKFLOW // 01 – 04
            </p>
            <h2 id="how-i-work-heading" className="lp-heading !mb-0 text-[var(--foreground)]">
              How I <em>work.</em>
            </h2>
          </div>
          <span
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--primary)]"
            aria-hidden="true"
          >
            4-STAGE DELIVERY PROCESS
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {HOW_I_WORK_STEPS.map((step) => (
            <article
              key={step.number}
              className="manga-panel relative bg-[var(--card)] text-[var(--foreground)] border-[var(--border)] shadow-[4px_4px_0_var(--border)]"
            >
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-dashed border-[var(--border)]/30 pb-2 font-mono text-xs uppercase tracking-[0.12em]">
                <span className="font-bold text-[var(--primary)]">{step.code}</span>
                <span className="text-[var(--muted-foreground)]" aria-hidden="true">
                  STAGE {step.number}
                </span>
              </div>
              <div className="flex items-baseline gap-4">
                <span
                  className="font-mono text-3xl font-bold leading-none text-[var(--primary)] tabular-nums"
                  aria-hidden="true"
                >
                  {step.number}
                </span>
                <h3 className="text-3xl sm:text-4xl font-normal uppercase tracking-[0.04em] text-[var(--foreground)]">
                  {step.title}
                </h3>
              </div>
              <p className="mt-4 text-sm sm:text-base leading-relaxed text-[var(--muted-foreground)]">
                {step.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
