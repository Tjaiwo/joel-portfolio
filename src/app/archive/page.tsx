import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
        <div className="mb-12 lg:mb-14 pb-10 border-b border-[var(--border)] flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h1
              className="uppercase tracking-[0.025em] leading-[0.95] text-[var(--foreground)] mb-4"
              style={{ fontFamily: "var(--font-manga-heading)", fontSize: "clamp(2.85rem, 6.2vw, 5rem)" }}
            >
              Project <em className="text-[var(--primary)]">archive.</em>
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed max-w-[54ch]">
              All {CASE_STUDIES.length} documented launches — client builds, archived sites, and playable R&amp;D systems — grouped into {PROJECT_CATEGORIES.length} categories with card and index views.
            </p>
          </div>

          <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 shrink-0">
            {PROJECT_CATEGORIES.map((cat) => {
              const count = CASE_STUDIES.filter((cs) => cs.projectCategory === cat.id).length;
              return (
                <div
                  key={cat.id}
                  className="border-[3px] border-[var(--border)] bg-[var(--card)] px-4 py-3 shadow-[4px_4px_0_var(--border)]"
                >
                  <dd className="text-2xl font-normal leading-none tabular-nums text-[var(--foreground)]" style={{ fontFamily: "var(--font-manga-heading)" }}>
                    {String(count).padStart(2, "0")}
                  </dd>
                  <dt className="mt-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)] whitespace-nowrap">
                    {cat.shortLabel}
                  </dt>
                </div>
              );
            })}
          </dl>
        </div>

        <ArchiveCatalog projects={catalogProjects} />

        <div className="mt-16 pt-8 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.08em] text-[var(--muted-foreground)] hover:text-[var(--primary)] transition-colors"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Back to home
          </Link>
          <Link href="/contact" className="btn-primary !py-2.5 !px-5 text-xs">
            Start a project <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  );
}
