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
    <section className="cs-hero border-b border-dashed border-[var(--primary)] pt-28 pb-12 lg:pt-32 lg:pb-16">
      <div className="mx-auto max-w-7xl px-6 lg:px-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-12">
          <div className="min-w-0">
            <p className="lp-section-label mb-3">Case Study</p>
            <h1
              className="font-sans text-4xl font-medium tracking-tight leading-[1.06] text-[var(--foreground)] sm:text-5xl lg:text-6xl"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {cs.title}
            </h1>
            <p className="cs-hero-subtitle mt-4 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg lg:text-xl">
              {cs.tagline}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-5 gap-y-4 border-y border-dashed border-[var(--border)]/60 py-5 sm:grid-cols-3 lg:grid-cols-5">
              <div className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                  Client
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-sm">
                  {cs.title}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                  Role
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-sm">
                  {role}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                  Stack
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-sm">
                  {stack}
                </dd>
              </div>
              <div className="min-w-0">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                  Year
                </dt>
                <dd className="mt-1 text-xs font-medium tabular-nums text-[var(--foreground)] sm:text-sm">
                  {year}
                </dd>
              </div>
              <div className="col-span-2 min-w-0 sm:col-span-1">
                <dt className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
                  Duration
                </dt>
                <dd className="mt-1 text-xs font-medium text-[var(--foreground)] sm:text-sm">
                  {cs.meta.duration}
                </dd>
              </div>
            </dl>

            {cs.liveUrl && (
              <div className="mt-7">
                <a
                  href={cs.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-live-cta inline-flex items-center gap-2 bg-[var(--primary)] px-5 py-2.5 text-xs font-medium uppercase tracking-[0.06em] text-[var(--primary-foreground)] transition-opacity hover:opacity-90"
                >
                  View live site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>

          <div className="min-w-0 lg:mt-2">
            <figure className="cs-hero-frame">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cs.heroImage}
                alt={cs.heroImageAlt}
                className="block aspect-[16/10] w-full object-cover object-top"
                loading="eager"
                fetchPriority="high"
              />
            </figure>
          </div>
        </div>
      </div>
    </section>
  );
}
