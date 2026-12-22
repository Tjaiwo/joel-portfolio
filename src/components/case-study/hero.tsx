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
    <section className="relative isolate overflow-hidden w-full pt-[68px] md:pt-[76px] border-b-4 border-[var(--border)] bg-[var(--background)]">
      <div className="halftone" aria-hidden="true" />
      <div className="relative z-10 mx-auto max-w-6xl px-5 pt-14 pb-12 sm:px-8 lg:px-12 lg:pt-20 lg:pb-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
          <span>Case Study — {cs.meta.industry}</span>
          <span className="tabular-nums">{year}</span>
        </div>

        <h1
          className="uppercase tracking-[0.025em] leading-[0.94] text-[var(--foreground)] max-w-4xl"
          style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(3rem, 7.2vw, 6rem)" }}
        >
          {cs.title}
        </h1>

        <p className="mt-6 max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--muted-foreground)]">
          {cs.tagline}
        </p>

        {cs.liveUrl && (
          <div className="mt-8">
            <a
              href={cs.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              View live site <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        )}

        <dl className="mt-12 grid grid-cols-2 gap-6 border-t-4 border-[var(--border)] pt-7 sm:grid-cols-3 lg:grid-cols-5">
          <div className="border-l-4 border-[var(--primary)] pl-3">
            <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              Client
            </dt>
            <dd className="mt-1.5 text-sm font-bold text-[var(--foreground)]">
              {cs.title}
            </dd>
          </div>
          <div className="border-l-4 border-[var(--primary)] pl-3">
            <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              Role
            </dt>
            <dd className="mt-1.5 text-sm font-bold text-[var(--foreground)]">
              {role}
            </dd>
          </div>
          <div className="border-l-4 border-[var(--primary)] pl-3">
            <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              Stack
            </dt>
            <dd className="mt-1.5 text-sm font-bold text-[var(--foreground)]">
              {stack}
            </dd>
          </div>
          <div className="border-l-4 border-[var(--primary)] pl-3">
            <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              Year
            </dt>
            <dd className="mt-1.5 text-sm font-bold tabular-nums text-[var(--foreground)]">
              {year}
            </dd>
          </div>
          <div className="col-span-2 sm:col-span-1 border-l-4 border-[var(--primary)] pl-3">
            <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
              Duration
            </dt>
            <dd className="mt-1.5 text-sm font-bold text-[var(--foreground)]">
              {cs.meta.duration}
            </dd>
          </div>
        </dl>
      </div>

      {/* Exhibition Cover Frame */}
      <div className="relative z-10 mx-auto max-w-6xl px-5 pb-14 sm:px-8 lg:px-12 lg:pb-20">
        <figure className="editorial-image-frame bg-[var(--obsidian)]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={cs.heroImage}
            alt={cs.heroImageAlt}
            className="block w-full max-h-[680px] object-cover object-top"
            loading="eager"
            fetchPriority="high"
          />
        </figure>
      </div>
    </section>
  );
}
