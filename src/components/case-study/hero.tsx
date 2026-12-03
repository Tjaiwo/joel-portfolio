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
    <section className="cs-hero relative w-full min-h-[560px] lg:min-h-[680px] border-b-2 border-[var(--border)] pt-[68px] md:pt-[76px] overflow-hidden bg-[var(--secondary)]">
      {/* Subtle monochrome architectural backdrop */}
      <figure className="cs-hero-frame absolute inset-0 w-full h-full bg-[var(--secondary)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={cs.heroImage}
          alt={cs.heroImageAlt}
          className="cs-hero-splash-img block h-full w-full object-cover object-top"
          loading="eager"
          fetchPriority="high"
        />
      </figure>

      {/* Light paper veil over cover image */}
      <div aria-hidden="true" className="absolute inset-0 bg-[#FAFAF8]/78 pointer-events-none" />

      {/* Overlapping foreground studio overview card */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 py-[90px] sm:px-8 lg:px-12 lg:py-[120px]">
        <div className="manga-panel relative overflow-hidden">
          <div className="relative z-10">
            <p className="lp-section-label mb-4">
              Case Study // {year}
            </p>

            <h1
              className="inline-block max-w-full break-words uppercase tracking-[0.02em] leading-[0.94] text-[var(--foreground)]"
              style={{
                fontFamily: "var(--font-manga-heading)",
                fontSize: "clamp(3.5rem, 9vw, 7.25rem)",
              }}
            >
              {cs.title}
            </h1>

            <p className="cs-hero-subtitle mt-6 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              {cs.tagline}
            </p>

            {/* Project Metadata Grid */}
            <dl
              className="mt-8 grid grid-cols-2 gap-5 border-t-2 border-[var(--border)] pt-6 sm:grid-cols-3 lg:grid-cols-5"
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
