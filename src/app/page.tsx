import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { EditorialHero } from "@/components/editorial-hero";
import { Testimonials } from "@/components/testimonials";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";
import { ProjectViewSwitcher } from "@/components/project-view-switcher";
import { ProjectHoverPreview } from "@/components/project-hover-preview";
import { ProjectWheel, type WheelProject } from "@/components/project-wheel";
import { ProcessSequence } from "@/components/process-sequence";
import { JsonLd } from "@/components/json-ld";
import { AUTHOR_NAME, SITE_URL } from "@/lib/seo";
import { getFeaturedCaseStudies, type CaseStudy } from "@/data/case-studies";
import { ArrowUpRight, ExternalLink, ArrowRight } from "lucide-react";

const homeTitle = "Joel Akinlosotu — Web Developer & Designer in Lagos";
const homeDescription =
  "Lagos-based web developer and designer building fast Next.js, WordPress, and headless CMS sites with motion and design systems. Explore 9 live case studies.";

export const metadata: Metadata = {
  title: homeTitle,
  description: homeDescription,
  authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: SITE_URL,
    type: "website",
    images: [
      {
        url: `${SITE_URL}/og/home.png`,
        width: 1200,
        height: 630,
        alt: homeTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: homeTitle,
    description: homeDescription,
    images: [`${SITE_URL}/og/home.png`],
  },
};

const DESIGNER = { name: "Mayowa Oduntan", url: "https://thisismayor.webflow.io/" };

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

const MOSAIC_SPANS = [
  "md:col-span-2",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-2",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-2",
] as const;

const SFX_LABELS = ["ドン！", "バン！", "ゴゴ！"] as const;

function ProjectCard({ project, index }: { project: CaseStudy; index: number }) {
  const sfxLabel = SFX_LABELS[index % SFX_LABELS.length];
  const spanClass = MOSAIC_SPANS[index] ?? "md:col-span-2";
  const tiltClass = index % 2 === 0 ? "rotate-[1deg]" : "-rotate-[1deg]";
  const cardContent = (
    <>
      <span className="lp-card-halftone" aria-hidden="true" />
      <span className="lp-card-burst" aria-hidden="true" />
      <span className="lp-card-sfx jp-accent" aria-hidden="true">
        {sfxLabel}
      </span>
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-preview={project.cardImage}
        className="block overflow-hidden"
      >
        <Image
          src={project.cardImage}
          alt={`${project.title} — ${project.cardDescription}`}
          width={project.cardWidth}
          height={project.cardHeight}
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index === 0}
          fetchPriority={index === 0 ? "high" : undefined}
          {...(index >= 3 ? { loading: "lazy" } : {})}
          className="lp-card-image"
        />
      </a>
      <div className="lp-card-body">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
            <h3 className="lp-card-title">{project.title}</h3>
          </a>
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label={`Visit ${project.title}`}>
            <ExternalLink size={12} />
          </a>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2 text-[10px] text-muted-foreground">
          {project.cardTags.slice(0, 3).map((tag, i) => (
            <span key={tag}>
              {tag}{i < Math.min(project.cardTags.length, 3) - 1 && <span className="ml-1.5 opacity-40">/</span>}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-primary mb-2 leading-relaxed">{project.cardResults}</p>
        <Link href={`/projects/${project.slug}`} className="lp-card-cta">View Case Study <ArrowUpRight size={11} /></Link>
        {project.designer && (
          <p className="text-[9px] text-muted-foreground mt-2 pt-2 border-t border-dashed border-border">
            UI/UX - <a href={DESIGNER.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">{DESIGNER.name}</a>
          </p>
        )}
      </div>
    </>
  );

  if (index < 3) {
    return <div className={`lp-card group flex flex-col justify-between ${spanClass} ${tiltClass}`}>{cardContent}</div>;
  }

  return (
    <RevealOnScroll
      delayMs={40 * Math.min(index, 6)}
      className={`lp-card group flex flex-col justify-between ${spanClass} ${tiltClass}`}
    >
      {cardContent}
    </RevealOnScroll>
  );
}

function ProjectDenseIndex({ projects }: { projects: CaseStudy[] }) {
  return (
    <div className="manga-gutter p-5 md:p-8">
      <div className="index-table-wrap">
      <div
        className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_56px_minmax(0,1.8fr)_24px] gap-4 pb-3 border-b border-dashed border-[var(--primary)] text-[11px] uppercase tracking-[0.06em] text-[var(--muted-foreground)]"
        aria-hidden="true"
      >
        <span>Project</span>
        <span>Client</span>
        <span>Year</span>
        <span>Stack</span>
        <span className="text-right">→</span>
      </div>

      <ul data-index-rows="">
        {projects.map((cs) => (
          <li key={cs.slug}>
            <Link
              href={`/projects/${cs.slug}`}
              data-index-row=""
              data-preview={cs.cardImage}
              className="group grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_56px_minmax(0,1.8fr)_24px] items-center gap-x-4 gap-y-1 py-3.5 min-h-[48px] border-b border-dashed border-[var(--border)]/50 hover:bg-[var(--secondary)]/60 transition-colors px-2 -mx-2"
            >
              <span className="font-sans text-base font-medium text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                {cs.title}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] col-span-2 md:col-span-1">
                {cs.meta.industry}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] tabular-nums row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start">
                {extractYear(cs.meta.date)}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] col-span-2 md:col-span-1">
                {cs.cardTags.slice(0, 3).join(" / ")}
              </span>
              <span
                className="hidden md:inline-flex justify-self-end text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors"
                aria-hidden="true"
              >
                <ArrowUpRight size={14} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      </div>
    </div>
  );
}

export default function Page() {
  const featuredProjects = getFeaturedCaseStudies();

  const featuredWheelData: WheelProject[] = featuredProjects.map((project) => ({
    slug: project.slug,
    title: project.title,
    industry: project.meta.industry,
    year: extractYear(project.meta.date),
    cardImage: project.cardImage,
    cardWidth: project.cardWidth,
    cardHeight: project.cardHeight,
  }));

  const stageSlot = (
    <div data-stage-grid="" className="grid grid-cols-1 md:grid-cols-4 gap-6 px-1 py-2 overflow-x-clip">
      {featuredProjects.map((project, i) => (
        <ProjectCard key={project.slug} project={project} index={i} />
      ))}
    </div>
  );

  const homeItemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    "@id": `${SITE_URL}/#featured-work`,
    name: "Featured Projects by Joel Akinlosotu",
    numberOfItems: featuredProjects.length,
    itemListElement: featuredProjects.map((project, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@type": "CreativeWork",
        name: project.title,
        url: `${SITE_URL}/projects/${project.slug}`,
      },
    })),
  };

  return (
    <main>
      <JsonLd schema={homeItemListSchema} />
      <EditorialHero />

      <ProcessSequence />

      <section className="lp-section pt-16 lg:pt-24">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-6">
          <div className="relative inline-block">
            <span className="jp-sticker jp-accent -top-4 -right-9 rotate-3" aria-hidden="true">
              実績
            </span>
            <RevealText as="h2" className="lp-heading !mb-0">
              Selected work: 100% shipped by Joel
            </RevealText>
          </div>
          <Link
            href="/archive"
            className="text-xs uppercase tracking-[0.05em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
          >
            Full archive →
          </Link>
        </div>

        <ProjectViewSwitcher
          stage={stageSlot}
          wheel={<ProjectWheel projects={featuredWheelData} />}
          index={<ProjectDenseIndex projects={featuredProjects} />}
        />
        <ProjectHoverPreview />
      </section>

      <Testimonials />

      {/* Post-testimonials CTA */}
      <section className="lp-section border-t border-dashed border-primary">
        <div className="text-center">
          <p className="lp-section-label">Your turn</p>
          <RevealText as="h2" className="lp-heading" style={{ marginBottom: "1.5rem" }}>
            Have a project<br />
            <em>in mind?</em>
          </RevealText>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
            Available for freelance WordPress and Next.js work. Tell me what you&apos;re building and I&apos;ll reply within 24 hours.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-[var(--primary)] text-[var(--primary-foreground)] text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Start a conversation <ArrowRight size={14} />
            </a>
            <a
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 border border-dotted border-border text-sm font-medium hover:bg-secondary transition-colors"
            >
              Read my story <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
