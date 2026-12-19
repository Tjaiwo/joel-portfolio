import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CASE_STUDIES } from "@/data/case-studies";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  PERSON_ID,
  SITE_URL,
  buildBreadcrumb,
} from "@/lib/seo";

const archiveTitle = "Project Archive — 12 Shipped Projects by Joel Akinlosotu";
const archiveDescription =
  "Browse the complete archive of 12 shipped projects by Joel Akinlosotu across industrial, aviation, e-commerce, architecture, media, and real-time WebGPU engines.";

export const metadata: Metadata = {
  title: archiveTitle,
  description: archiveDescription,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  alternates: { canonical: `${SITE_URL}/archive` },
  openGraph: {
    title: archiveTitle,
    description: archiveDescription,
    url: `${SITE_URL}/archive`,
    type: "website",
    images: [
      {
        url: `${SITE_URL}/og/archive.png`,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: archiveTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: archiveTitle,
    description: archiveDescription,
    images: [`${SITE_URL}/og/archive.png`],
  },
};

const archiveCollectionSchema = {
  "@context": "https://schema.org",
  "@type": "CollectionPage",
  url: `${SITE_URL}/archive`,
  name: "Project Archive",
  creator: {
    "@id": PERSON_ID,
  },
  mainEntity: {
    "@type": "ItemList",
    numberOfItems: CASE_STUDIES.length,
    itemListElement: CASE_STUDIES.map((cs, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${SITE_URL}/projects/${cs.slug}`,
      name: cs.title,
    })),
  },
};

const archiveBreadcrumbSchema = buildBreadcrumb([
  { name: "Home", path: "/" },
  { name: "Archive", path: "/archive" },
]);

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

export default function ArchivePage() {
  return (
    <main className="pt-[68px] md:pt-[76px]">
      <JsonLd schema={archiveCollectionSchema} />
      <JsonLd schema={archiveBreadcrumbSchema} />
      <section className="lp-section" aria-label="All shipped projects">
        <div className="mb-12 lg:mb-16">
          <p className="lp-section-label">Index</p>
          <h1 className="lp-heading mb-4">
            Project <em>archive.</em>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground max-w-xl">
            Complete index of shipped case studies — featured and archived.
          </p>
        </div>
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
                data-archive-row="true"
                className="group grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_72px_minmax(0,2fr)_32px] items-center gap-x-4 gap-y-1 py-4 min-h-[48px] border-b border-dashed border-border/50 hover:bg-secondary/60 transition-colors px-2 -mx-2"
              >
                <span className="font-sans text-base font-medium text-foreground group-hover:text-primary transition-colors">
                  {cs.title}
                  {cs.category === "lab" ? (
                    <span className="ml-2 font-mono text-[10px] uppercase tracking-[0.06em] text-primary">
                      [Live Lab]
                    </span>
                  ) : !cs.featured && (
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

        <div className="mt-12">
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
