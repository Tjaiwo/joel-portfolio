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
    <section className="cs-hero w-full border-b-4 border-[var(--border)] pt-[68px] md:pt-[76px] overflow-x-clip">
      <div className="grid w-full grid-cols-1 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-stretch">
        <div className="relative flex min-w-0 flex-col justify-center px-6 py-12 lg:px-14 lg:py-16">
          <div className="halftone" aria-hidden="true" />
          <div className="relative z-10">
            <p className="lp-section-label mb-3">
              Case Study{" "}
              <span className="jp-accent ml-2 font-black text-[var(--primary)]" aria-hidden="true">
                事例研究
              </span>
            </p>
            <h1 className="text-5xl font-normal uppercase tracking-[0.02em] leading-[0.94] text-[var(--foreground)] sm:text-6xl lg:text-7xl">
              {cs.title}
            </h1>
            <p className="cs-hero-subtitle mt-5 max-w-2xl text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg">
              {cs.tagline}
            </p>

            <dl className="mt-8 grid grid-cols-2 gap-x-5 gap-y-4 border-y-2 border-[var(--border)] py-5 sm:grid-cols-3 lg:grid-cols-5">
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
              <div className="mt-8">
                <a
                  href={cs.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="cs-live-cta inline-flex items-center gap-2 border-2 border-[var(--border)] bg-[var(--primary)] px-6 py-3 text-xs font-bold uppercase tracking-[0.08em] text-[var(--primary-foreground)] shadow-[6px_6px_0_var(--border)] transition-opacity hover:opacity-90"
                >
                  View live site <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="min-w-0 flex items-stretch bg-[#0A0A0A] lg:border-l-4 border-t-4 lg:border-t-0 border-[var(--border)]">
          <figure className="cs-hero-frame manga-cs-diagonal w-full !border-0 !shadow-none bg-[#0A0A0A]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={cs.heroImage}
              alt={cs.heroImageAlt}
              className="block h-full min-h-[280px] lg:min-h-[540px] w-full object-cover object-top"
              loading="eager"
              fetchPriority="high"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
