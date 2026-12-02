import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/case-studies";

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

function getRole(cs: CaseStudy): string {
  if (cs.slug === "diamond-source") return "Catalog Migration";
  return cs.designer ? "Development" : "Design & Build";
}

export function CaseStudyHero({ cs }: { cs: CaseStudy }) {
  const year = extractYear(cs.meta.date);
  const role = getRole(cs);
  const stack = cs.cardTags.slice(0, 2).join(", ");

  return (
    <section className="cs-hero relative w-full min-h-[560px] lg:min-h-[680px] border-b-4 border-[var(--border)] pt-[68px] md:pt-[76px] overflow-hidden bg-[#1C1C20]">
      {/* Full-bleed manga monochrome background layer */}
      <figure className="cs-hero-frame absolute inset-0 w-full h-full bg-[#1C1C20]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cs.heroImage}
          alt={cs.heroImageAlt}
          className="cs-hero-splash-img block h-full w-full object-cover object-top"
          loading="eager"
          fetchPriority="high"
        />
      </figure>

      {/* Atmospheric halftone + dark scrim over full-bleed cover */}
      <div
        aria-hidden="true"
        className="halftone"
        style={{
          backgroundImage: "radial-gradient(rgba(250, 250, 248, 0.25) 1.25px, transparent 1.25px)",
          backgroundSize: "7px 7px",
          opacity: 0.28,
        }}
      />
      <div aria-hidden="true" className="absolute inset-0 bg-[#0A0A0A]/45 pointer-events-none" />

      {/* Overlapping foreground Manga Splash Cover Panel */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-[90px] sm:px-8 lg:px-12 lg:py-[120px]">
        <div className="manga-panel relative overflow-hidden">
          {/* Massive JP Case File Watermark */}
          <span
            aria-hidden="true"
            className="jp-accent pointer-events-none select-none absolute right-3 top-2 sm:right-8 sm:top-4 text-[5.5rem] sm:text-[9rem] lg:text-[12rem] font-black leading-none text-[var(--primary)] opacity-20"
            style={{ fontFamily: "var(--font-manga-jp)" }}
          >
            事件簿
          </span>

          <div className="relative z-10">
            <p className="lp-section-label mb-4">
              Case Study{" "}
              <span className="jp-accent ml-2 font-black text-[var(--primary)]" aria-hidden="true">
                事例研究
              </span>
            </p>

            <h1
              className="inline-block max-w-full break-words uppercase tracking-[0.02em] leading-[0.92] text-[var(--foreground)]"
              style={{
                fontFamily: "var(--font-manga-heading)",
                fontSize: "clamp(4rem, 10vw, 8rem)",
                transform: "rotate(-2deg)",
              }}
            >
              {cs.title}
            </h1>

            <p className="cs-hero-subtitle mt-6 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              {cs.tagline}
            </p>

            {/* Anime Stat Block */}
            <dl
              className="mt-8 grid grid-cols-2 gap-5 border-t-4 border-[var(--border)] pt-6 sm:grid-cols-3 lg:grid-cols-5"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              <div className="min-w-0 border-l-4 border-[var(--primary)] pl-3">
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Client
                </dt>
                <dd className="mt-1 text-xs font-bold uppercase tracking-[0.04em] text-[var(--foreground)] sm:text-sm">
                  {cs.title}
                </dd>
              </div>
              <div className="min-w-0 border-l-4 border-[var(--primary)] pl-3">
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Role
                </dt>
                <dd className="mt-1 text-xs font-bold uppercase tracking-[0.04em] text-[var(--foreground)] sm:text-sm">
                  {role}
                </dd>
              </div>
              <div className="min-w-0 border-l-4 border-[var(--primary)] pl-3">
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Stack
                </dt>
                <dd className="mt-1 text-xs font-bold uppercase tracking-[0.04em] text-[var(--foreground)] sm:text-sm">
                  {stack}
                </dd>
              </div>
              <div className="min-w-0 border-l-4 border-[var(--primary)] pl-3">
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Year
                </dt>
                <dd className="mt-1 text-xs font-bold uppercase tabular-nums tracking-[0.04em] text-[var(--foreground)] sm:text-sm">
                  {year}
                </dd>
              </div>
              <div className="col-span-2 min-w-0 border-l-4 border-[var(--primary)] pl-3 sm:col-span-1">
                <dt className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                  Duration
                </dt>
                <dd className="mt-1 text-xs font-bold uppercase tracking-[0.04em] text-[var(--foreground)] sm:text-sm">
                  {cs.meta.duration}
                </dd>
              </div>
            </dl>

            {cs.liveUrl && (
              <div className="mt-8">
                <a
                  href={cs.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-live-cta manga-button text-sm"
                >
                  View live site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
