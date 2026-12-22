import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { CaseStudy } from "@/data/case-studies";

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

export function NextProject({
  next,
  isArchived = false,
}: {
  next: CaseStudy | undefined;
  isArchived?: boolean;
}) {
  if (isArchived || !next) {
    return (
      <section
        aria-label="Archive navigation"
        className="relative isolate overflow-hidden border-t-4 border-[var(--border)] bg-[var(--obsidian)] text-[var(--obsidian-ink)]"
      >
        <div className="halftone-dark" aria-hidden="true" />
        <Link href="/archive" className="next-project-rail group relative z-10 block">
          <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--obsidian-accent)] mb-3">
                  Archive
                </p>
                <h2
                  className="flex items-center gap-4 font-serif font-normal tracking-[-0.032em] leading-[0.98] text-[var(--obsidian-ink)]"
                  style={{ fontSize: "clamp(2.5rem, 6vw, 4.75rem)" }}
                >
                  <span>Back to archive</span>
                  <span className="next-project-arrow inline-flex items-center text-[var(--obsidian-accent)]" aria-hidden="true">
                    <ArrowRight strokeWidth={1.75} className="h-9 w-9 sm:h-12 sm:w-12" />
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--obsidian-muted)]">
                All 14 shipped builds
              </p>
            </div>
          </div>
        </Link>
      </section>
    );
  }

  const year = extractYear(next.meta.date);

  return (
    <section
      aria-label="Next project"
      className="relative isolate overflow-hidden border-t-4 border-[var(--border)] bg-[var(--obsidian)] text-[var(--obsidian-ink)]"
    >
      <div className="halftone-dark" aria-hidden="true" />
      <Link href={`/projects/${next.slug}`} className="next-project-rail group relative z-10 block">
        <div className="mx-auto max-w-6xl px-5 py-20 sm:px-8 lg:px-12 lg:py-24">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-[minmax(0,1fr)_320px] md:items-center">
            <div className="min-w-0">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--obsidian-accent)] mb-3">
                Next project
              </p>
              <h2
                className="flex flex-wrap items-center gap-4 font-serif font-normal tracking-[-0.032em] leading-[0.98] text-[var(--obsidian-ink)]"
                style={{ fontSize: "clamp(2.5rem, 6vw, 4.75rem)" }}
              >
                <span>{next.title}</span>
                <span className="next-project-arrow inline-flex items-center text-[var(--obsidian-accent)]" aria-hidden="true">
                  <ArrowRight strokeWidth={1.75} className="h-9 w-9 sm:h-12 sm:w-12" />
                </span>
              </h2>
              <p className="mt-4 font-mono text-xs uppercase tracking-[0.1em] text-[var(--obsidian-muted)] tabular-nums">
                {next.meta.industry} · {year}
              </p>
            </div>

            <div className="overflow-hidden border-4 border-[var(--obsidian-rule)] bg-[#0A0A0A] shadow-[8px_8px_0_var(--primary)]">
              <Image
                src={next.cardImage}
                alt={`${next.title} — ${next.cardDescription}`}
                width={next.cardWidth}
                height={next.cardHeight}
                sizes="(max-width: 768px) 100vw, 320px"
                className="next-project-thumb block aspect-[16/10] w-full object-cover object-top"
              />
            </div>
          </div>
        </div>
      </Link>
    </section>
  );
}
