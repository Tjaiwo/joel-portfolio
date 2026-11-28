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
        className="border-t border-dashed border-[var(--primary)] bg-[var(--foreground)] text-[var(--background)]"
      >
        <Link href="/archive" className="next-project-rail group block">
          <div className="mx-auto max-w-7xl px-6 py-14 sm:py-16 lg:px-12 lg:py-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--background)] opacity-80 mb-3">
                  <span>Archived case study</span>
                </p>
                <h2
                  className="inline-flex items-center gap-3 font-sans text-[28px] font-medium leading-[1.08] tracking-tight sm:text-[40px] lg:text-[48px]"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <span>Back to archive</span>
                  <span className="next-project-arrow inline-flex items-center" aria-hidden="true">
                    <ArrowRight className="h-7 w-7 sm:h-9 sm:w-9" />
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.06em] text-[var(--background)] opacity-80">
                All 11 shipped builds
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
      className="border-t border-dashed border-[var(--primary)] bg-[var(--foreground)] text-[var(--background)]"
    >
      <Link href={`/projects/${next.slug}`} className="next-project-rail group block">
        <div className="mx-auto max-w-7xl px-6 py-14 sm:py-16 lg:px-12 lg:py-20">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_280px] lg:grid-cols-[minmax(0,1fr)_320px] md:items-center">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.1em] text-[var(--background)] opacity-80 mb-3">
                <span>NEXT PROJECT</span>
                <span className="next-project-arrow inline-flex items-center" aria-hidden="true">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </p>
              <h2
                className="font-sans text-[28px] font-medium leading-[1.08] tracking-tight sm:text-[40px] lg:text-[48px]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {next.title}
              </h2>
              <p className="mt-3 font-mono text-xs uppercase tracking-[0.06em] text-[var(--background)] opacity-80">
                {next.meta.industry} · {year}
              </p>
            </div>

            <div className="overflow-hidden border border-dashed border-[var(--background)]/40 bg-[var(--background)]/10 p-1.5">
              <div className="overflow-hidden">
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
        </div>
      </Link>
    </section>
  );
}
