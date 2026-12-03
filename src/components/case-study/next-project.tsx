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
        className="relative overflow-hidden border-t-2 border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)]"
      >
        <Link href="/archive" className="next-project-rail group relative z-10 block">
          <div className="mx-auto max-w-7xl px-6 py-[90px] lg:px-12 lg:py-[120px]">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p
                  className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)] mb-3"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  ARCHIVE INDEX
                </p>
                <h2
                  className="flex items-center gap-4 font-normal uppercase leading-[0.96] tracking-[0.02em] text-[var(--foreground)]"
                  style={{
                    fontFamily: "var(--font-manga-heading)",
                    fontSize: "clamp(2.75rem, 7vw, 5.25rem)",
                  }}
                >
                  <span>Back to Archive</span>
                  <span
                    className="next-project-arrow inline-flex items-center text-[var(--primary)] transition-transform duration-200 group-hover:translate-x-3"
                    aria-hidden="true"
                  >
                    <ArrowRight strokeWidth={3} className="h-9 w-9 sm:h-12 sm:w-12" />
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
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
      className="relative overflow-hidden border-t-2 border-[var(--border)] bg-[var(--secondary)] text-[var(--foreground)]"
    >
      <Link href={`/projects/${next.slug}`} className="next-project-rail group relative z-10 block">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-12 lg:py-24">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px] md:items-center">
            <div className="min-w-0">
              <p
                className="text-xs font-bold uppercase tracking-[0.2em] text-[var(--primary)] mb-3"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                NEXT CASE STUDY
              </p>
              <h2
                className="flex flex-wrap items-center gap-4 font-normal uppercase leading-[0.96] tracking-[0.02em] text-[var(--foreground)]"
                style={{
                  fontFamily: "var(--font-manga-heading)",
                  fontSize: "clamp(2.75rem, 7vw, 5.25rem)",
                }}
              >
                <span>{next.title}</span>
                <span
                  className="next-project-arrow inline-flex items-center text-[var(--primary)] transition-transform duration-200 group-hover:translate-x-3"
                  aria-hidden="true"
                >
                  <ArrowRight strokeWidth={3} className="h-9 w-9 sm:h-12 sm:w-12" />
                </span>
              </h2>
              <p
                className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {next.meta.industry} · {year}
              </p>
            </div>

            <div className="border-2 border-[var(--border)] bg-[var(--card)] p-1.5 shadow-[5px_5px_0_var(--border)]">
              <div className="overflow-hidden">
                <Image
                  src={next.cardImage}
                  alt={`${next.title} — ${next.cardDescription}`}
                  width={next.cardWidth}
                  height={next.cardHeight}
                  sizes="(max-width: 768px) 100vw, 340px"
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
