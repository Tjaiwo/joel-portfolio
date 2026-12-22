import type { Metadata } from "next";
import Link from "next/link";
import { CASE_STUDIES, PROJECT_CATEGORIES } from "@/data/case-studies";
import { ArchiveCatalog, type CatalogProject } from "@/components/archive-catalog";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  PERSON_ID,
  SITE_URL,
  buildBreadcrumb,
} from "@/lib/seo";

const archiveTitle = "Project Archive — 14 Shipped Projects by Joel Akinlosotu";
const archiveDescription =
  "Browse the complete archive of 14 shipped projects by Joel Akinlosotu across industrial, aviation, e-commerce, architecture, media, custom WASM compilers, distributed Raft consensus, and WebGPU engines.";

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
  const catalogProjects: CatalogProject[] = CASE_STUDIES.map((cs) => ({
    slug: cs.slug,
    featured: cs.featured,
    status: cs.status,
    category: cs.category,
    projectCategory: cs.projectCategory,
    title: cs.title,
    industry: cs.meta.industry,
    date: cs.meta.date,
    year: extractYear(cs.meta.date),
    duration: cs.meta.duration,
    liveUrl: cs.liveUrl,
    cardImage: cs.cardImage,
    cardWidth: cs.cardWidth,
    cardHeight: cs.cardHeight,
    cardDescription: cs.cardDescription,
    cardResults: cs.cardResults,
    cardTags: cs.cardTags,
    designer: cs.designer,
  }));

  return (
    <main className="pt-[68px] md:pt-[76px]">
      <JsonLd schema={archiveCollectionSchema} />
      <JsonLd schema={archiveBreadcrumbSchema} />
      <section className="lp-section overflow-x-clip" aria-label="All shipped projects">
        <div className="mb-10 lg:mb-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="lp-section-label !mb-2.5">Complete Index // {CASE_STUDIES.length} Shipped Builds</p>
            <div className="relative inline-flex items-center gap-3 flex-wrap mb-3">
              <h1 className="lp-heading !mb-0">
                Project <em>archive.</em>
              </h1>
              <span
                className="inline-flex items-center px-2 py-0.5 border-2 border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-black tracking-[0.12em] -rotate-2 shadow-[3px_3px_0_var(--border)] select-none"
                style={{ fontFamily: "var(--font-manga-jp)" }}
                aria-hidden="true"
              >
                全集
              </span>
            </div>
            <p className="text-sm sm:text-base text-muted-foreground leading-relaxed">
              Every shipped client site, archived launch, and playable R&amp;D system — grouped into {PROJECT_CATEGORIES.length} categories with card and index views.
            </p>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {PROJECT_CATEGORIES.map((cat) => {
              const count = CASE_STUDIES.filter((cs) => cs.projectCategory === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="border-[3px] border-[var(--border)] bg-[var(--card)] px-3.5 py-2.5 shadow-[4px_4px_0_var(--border)]"
                >
                  <div className="text-xl font-bold leading-none tabular-nums text-[var(--foreground)]">
                    {String(count).padStart(2, "0")}
                  </div>
                  <div className="mt-1 text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)] whitespace-nowrap">
                    {cat.shortLabel}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <ArchiveCatalog projects={catalogProjects} />

        <div className="mt-14 pt-6 pb-8 sm:pr-20 border-t border-dashed border-[var(--border)]/40 flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="text-xs font-bold uppercase tracking-[0.08em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
          >
            ← Back to featured work
          </Link>
          <Link
            href="/contact"
            className="manga-button-secondary !py-2.5 !px-4 text-xs"
          >
            Start a project →
          </Link>
        </div>
      </section>
    </main>
  );
}
