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
        className="relative overflow-hidden border-t-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2]"
      >
        <div
          aria-hidden="true"
          className="halftone"
          style={{
            backgroundImage: "radial-gradient(rgba(250, 250, 248, 0.22) 1.25px, transparent 1.25px)",
            backgroundSize: "8px 8px",
            opacity: 0.2,
          }}
        />
        <Link href="/archive" className="next-project-rail group relative z-10 block">
          <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-12 lg:py-24">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="min-w-0">
                <p
                  className="jp-accent text-4xl sm:text-6xl font-black leading-none text-[#E06B56] mb-3"
                  style={{ fontFamily: "var(--font-manga-jp)" }}
                >
                  終幕
                </p>
                <p
                  className="text-xs font-bold uppercase tracking-[0.26em] text-[#B0AFA9] mb-4"
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  THE END · ARCHIVED CHAPTER
                </p>
                <h2
                  className="flex items-center gap-4 font-normal uppercase leading-[0.94] tracking-[0.02em] text-[#FAFAF8]"
                  style={{
                    fontFamily: "var(--font-manga-heading)",
                    fontSize: "clamp(3rem, 8vw, 6rem)",
                  }}
                >
                  <span>Back to Archive</span>
                  <span
                    className="next-project-arrow inline-flex items-center text-[#E06B56] transition-transform duration-200 group-hover:translate-x-4"
                    aria-hidden="true"
                  >
                    <ArrowRight strokeWidth={4} className="h-10 w-10 sm:h-14 sm:w-14" />
                  </span>
                </h2>
              </div>
              <p className="font-mono text-xs uppercase tracking-[0.1em] text-[#B0AFA9]">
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
      className="relative overflow-hidden border-t-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2]"
    >
      <div
        aria-hidden="true"
        className="halftone"
        style={{
          backgroundImage: "radial-gradient(rgba(250, 250, 248, 0.22) 1.25px, transparent 1.25px)",
          backgroundSize: "8px 8px",
          opacity: 0.2,
        }}
      />
      <Link href={`/projects/${next.slug}`} className="next-project-rail group relative z-10 block">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20 lg:px-12 lg:py-24">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_300px] lg:grid-cols-[minmax(0,1fr)_340px] md:items-center">
            <div className="min-w-0">
              <p
                className="jp-accent text-4xl sm:text-6xl font-black leading-none text-[#E06B56] mb-3"
                style={{ fontFamily: "var(--font-manga-jp)" }}
              >
                次回予告
              </p>
              <p
                className="text-xs font-bold uppercase tracking-[0.26em] text-[#B0AFA9] mb-4"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                NEXT CHAPTER
              </p>
              <h2
                className="flex flex-wrap items-center gap-4 font-normal uppercase leading-[0.94] tracking-[0.02em] text-[#FAFAF8]"
                style={{
                  fontFamily: "var(--font-manga-heading)",
                  fontSize: "clamp(3rem, 8vw, 6rem)",
                }}
              >
                <span>{next.title}</span>
                <span
                  className="next-project-arrow inline-flex items-center text-[#E06B56] transition-transform duration-200 group-hover:translate-x-4"
                  aria-hidden="true"
                >
                  <ArrowRight strokeWidth={4} className="h-10 w-10 sm:h-14 sm:w-14" />
                </span>
              </h2>
              <p
                className="mt-4 text-xs font-bold uppercase tracking-[0.12em] text-[#B0AFA9]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                {next.meta.industry} · {year}
              </p>
            </div>

            <div className="border-4 border-[#FAFAF8] bg-[#121212] p-1.5 shadow-[8px_8px_0_#9A3221]">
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
