import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function EditorialHero() {
  return (
    <section id="home" className="editorial-hero bg-[var(--background)]">
      <div className="grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] w-full items-stretch">
        <div className="relative isolate z-10 flex flex-col justify-center bg-[var(--background)] px-5 py-[90px] md:px-12 lg:py-[120px] overflow-hidden">
          <div className="relative z-10">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span
                className="inline-block bg-[var(--primary)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary-foreground)] border-2 border-[var(--border)] shadow-[3px_3px_0_var(--border)]"
                aria-hidden="true"
              >
                DIGITAL STUDIO // LAGOS
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted-foreground)]"
                aria-hidden="true"
              >
                NEXT.JS · WORDPRESS · WOOCOMMERCE
              </span>
            </div>
            <h1 className="inline-block">
              WEB DEV FOR BRANDS THAT SHIP
            </h1>
            <p className="hero-subtitle mt-6">
              Engineered by hand for clarity, speed, and measurable results
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <Link href="/contact" className="manga-button text-sm md:text-base">
                Start a project <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a href="#selected-work" className="manga-button-secondary text-sm md:text-base">
                Explore 9 shipped builds
              </a>
            </div>
          </div>
        </div>

        <div className="relative isolate z-0 flex flex-col justify-between border-t-2 border-[var(--border)] bg-[var(--secondary)] px-6 py-[90px] text-[var(--foreground)] md:border-t-0 md:border-l-2 md:px-12 lg:py-[120px] overflow-hidden">
          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--muted-foreground)]" aria-hidden="true">
            <span>STUDIO EDITION // 2026</span>
            <span className="text-[var(--primary)] font-bold">WEB ARCHITECTURE</span>
          </div>

          <div
            className="relative z-20 my-10 self-center border-2 border-[var(--border)] bg-[var(--card)] px-10 py-8 shadow-[6px_6px_0_var(--border)]"
            aria-hidden="true"
          >
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--primary)] mb-2">
              STUDIO MONOGRAM
            </div>
            <div
              className="leading-none tracking-[0.04em] text-[var(--foreground)]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(4rem, 6.5vw, 5.75rem)" }}
            >
              [JA]
            </div>
            <div className="mt-3 font-mono text-xs font-bold uppercase tracking-[0.14em] text-[var(--muted-foreground)]">
              Design &amp; Engineering
            </div>
          </div>

          <div className="relative z-10 flex items-center justify-between border-t border-dashed border-[var(--border)]/35 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--foreground)]" aria-hidden="true">
            <span>50+ SITES SHIPPED</span>
            <span>95% CLIENT RETENTION</span>
          </div>
        </div>
      </div>
    </section>
  );
}
