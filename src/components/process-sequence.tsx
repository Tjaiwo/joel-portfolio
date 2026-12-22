import { ProcessSpreadClient } from "@/components/process-spread-client";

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
          <div className="max-w-xl">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#B0AFA9] mb-1.5">
              CH.02 // PROCESS SEQUENCE
            </p>
            <div className="relative inline-flex items-center gap-3 flex-wrap">
              <h2 id="how-i-work-heading" className="lp-heading !mb-0 text-[#FAFAF8]">
                How I <em>work.</em>
              </h2>
              <span
                className="inline-flex items-center px-2 py-0.5 border-2 border-[#DCD8CE] bg-[#9A3221] text-[#FAFAF8] text-xs font-black tracking-[0.12em] -rotate-3 shadow-[3px_3px_0_#0A0A0A] select-none"
                style={{ fontFamily: "var(--font-manga-jp)" }}
                aria-hidden="true"
              >
                工程
              </span>
            </div>
          </div>
          <span
            className="font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#E06B56]"
            aria-hidden="true"
          >
            4-PANEL SPREAD // INTERACTIVE TRACE
          </span>
        </div>

        <ProcessSpreadClient />
      </div>
    </section>
  );
}
