export function EditorialHero() {
  return (
    <section id="home" className="editorial-hero bg-[var(--background)]">
      <div className="grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] w-full items-stretch">
        <div className="manga-hero-slash-left relative z-10 flex flex-col justify-center bg-[var(--background)] px-5 py-12 md:px-12 md:py-20 md:pr-24">
          <div className="halftone" aria-hidden="true" />
          <div className="relative z-10">
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span
                className="inline-block bg-[var(--primary)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary-foreground)]"
                aria-hidden="true"
              >
                CH.01 // 自己紹介
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted-foreground)]"
                aria-hidden="true"
              >
                LAGOS · NEXT.JS · WORDPRESS
              </span>
            </div>
            <h1>
              WEB DEV FOR HUMANS WHO SHIP*
            </h1>
            <p className="hero-subtitle">
              * Coded &amp; Designed by Hand, Backed by Coffee &amp; Instinct
            </p>
          </div>
        </div>

        <div className="manga-hero-slash-right relative z-0 flex flex-col justify-between border-t-4 border-[var(--border)] bg-[#0A0A0A] px-6 py-12 text-[#FAFAF8] md:-ml-16 md:border-t-0 md:border-l-4 md:px-16 md:py-20 md:pl-24 overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#FAFAF8 1.4px, transparent 1.4px)",
              backgroundSize: "7px 7px",
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#B0AFA9]" aria-hidden="true">
            <span>SYS.EDITION_26</span>
            <span className="text-[#E06B56]">ACTION // 構築</span>
          </div>

          <div
            className="relative z-20 my-8 self-center border-4 border-[#FAFAF8] bg-[#0A0A0A] px-7 py-5 shadow-[8px_8px_0_#E06B56]"
            aria-hidden="true"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E06B56] mb-1">
              STUDIO MONOGRAM
            </div>
            <div
              className="leading-none tracking-tight text-[#FAFAF8]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(3.75rem, 6vw, 5.5rem)" }}
            >
              [JA]
            </div>
            <div className="jp-accent mt-2 text-lg font-black tracking-[0.18em] text-[#FAFAF8]">
              設計と実装
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-dashed border-[#FAFAF8]/40 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FAFAF8]" aria-hidden="true">
            <span>50+ SITES SHIPPED</span>
            <span>95% CLIENT RETENTION</span>
          </div>
        </div>
      </div>
    </section>
  );
}
