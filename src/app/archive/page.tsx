import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CASE_STUDIES } from "@/data/case-studies";

export const metadata: Metadata = {
  title: "Archive — Joel Akinlosotu",
  description:
    "Complete index of shipped WordPress, WooCommerce, and headless web projects.",
  alternates: { canonical: "https://www.joelakinlosotu.xyz/archive" },
};

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

export default function ArchivePage() {
  return (
    <main style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
      <section className="lp-content pt-8 pb-10">
        <p className="lp-section-label">Index</p>
        <h1 className="lp-heading mb-4">
          Project <em>archive.</em>
        </h1>
        <p className="text-sm text-muted-foreground max-w-xl">
          Complete index of shipped case studies — featured and archived.
        </p>
      </section>

      <section className="lp-content pb-16" aria-label="All shipped projects">
        <div
          className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_72px_minmax(0,2fr)_32px] gap-4 pb-3 border-b border-dashed border-primary text-[11px] uppercase tracking-[0.06em] text-muted-foreground"
          aria-hidden="true"
        >
          <span>Project</span>
          <span>Client</span>
          <span>Year</span>
          <span>Stack</span>
          <span className="text-right">→</span>
        </div>

        <ul>
          {CASE_STUDIES.map((cs) => (
            <li key={cs.slug}>
              <Link
                href={`/projects/${cs.slug}`}
                className="group grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_72px_minmax(0,2fr)_32px] items-center gap-x-4 gap-y-1 py-4 min-h-[48px] border-b border-dashed border-border/50 hover:bg-secondary/60 transition-colors px-2 -mx-2"
              >
                <span className="font-sans text-base font-medium text-foreground group-hover:text-primary transition-colors">
                  {cs.title}
                  {!cs.featured && (
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.06em] text-muted-foreground">
                      [Archived]
                    </span>
                  )}
                </span>

                <span className="text-xs text-muted-foreground col-span-2 md:col-span-1">
                  {cs.meta.industry}
                </span>

                <span className="text-xs text-muted-foreground tabular-nums row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start">
                  {extractYear(cs.meta.date)}
                </span>

                <span className="text-xs text-muted-foreground col-span-2 md:col-span-1">
                  {cs.cardTags.slice(0, 3).join(" / ")}
                </span>

                <span
                  className="hidden md:inline-flex justify-self-end text-muted-foreground group-hover:text-primary transition-colors"
                  aria-hidden="true"
                >
                  <ArrowUpRight size={14} />
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-10">
          <Link
            href="/"
            className="text-xs uppercase tracking-[0.05em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
          >
            ← Back to featured work
          </Link>
        </div>
      </section>
    </main>
  );
}
