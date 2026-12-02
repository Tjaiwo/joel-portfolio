import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function EditorialHero() {
  return (
    <section id="home" className="editorial-hero bg-[var(--background)]">
      <div className="grid grid-cols-1 md:grid-cols-[1.35fr_0.95fr] w-full items-stretch">
        <div className="manga-hero-slash-left relative isolate z-10 flex flex-col justify-center bg-[var(--background)] px-5 py-[90px] md:px-12 md:pr-24 lg:py-[120px] overflow-hidden">
          <div className="anime-focus-lines" aria-hidden="true" />
          <div className="halftone" aria-hidden="true" />
          <div className="relative z-10">
            <div className="mb-6 flex flex-wrap items-center gap-3">
              <span
                className="inline-block bg-[var(--primary)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary-foreground)] border-2 border-[var(--border)] shadow-[4px_4px_0_var(--border)]"
                aria-hidden="true"
              >
                CH.01 // OVERDRIVE
              </span>
              <span
                className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted-foreground)]"
                aria-hidden="true"
              >
                LAGOS · NEXT.JS · WORDPRESS
              </span>
            </div>
            <h1 className="origin-left -rotate-2 inline-block">
              WEB DEV FOR HUMANS WHO SHIP*
            </h1>
            <p className="hero-subtitle mt-6">
              * Coded &amp; Designed by Hand, Backed by Coffee &amp; Instinct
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

        <div className="manga-hero-slash-right relative isolate z-0 flex flex-col justify-between border-t-4 border-[var(--border)] bg-[#1C1C20] px-6 py-[90px] text-[#EDEAE2] md:-ml-16 md:border-t-0 md:border-l-4 md:px-16 md:pl-24 lg:py-[120px] overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(#EDEAE2 1.4px, transparent 1.4px)",
              backgroundSize: "7px 7px",
            }}
            aria-hidden="true"
          />
          <div className="relative z-10 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8B5AD]" aria-hidden="true">
            <span>SYS.EDITION_26</span>
            <span className="text-[#E06B56] font-bold">ACTION // 構築</span>
          </div>

          <div
            className="relative z-20 my-10 self-center border-4 border-[#EDEAE2] bg-[#242429] px-8 py-6 shadow-[8px_8px_0_#E06B56]"
            aria-hidden="true"
          >
            <span
              className="jp-accent absolute -top-6 -right-5 md:-right-10 z-30 border-4 border-[#FAFAF8] bg-[#9A3221] px-3 py-1 text-2xl md:text-4xl font-black leading-none tracking-[0.12em] text-[#FAFAF8] -rotate-3 shadow-[6px_6px_0_#0A0A0A]"
            >
              自己紹介
            </span>
            <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#E06B56] mb-1">
              STUDIO MONOGRAM
            </div>
            <div
              className="leading-none tracking-[0.04em] text-[#FAFAF8]"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(4rem, 6.5vw, 6rem)" }}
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
