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
import { AUTHOR_NAME, FAQ_ITEMS, SITE_URL } from "@/lib/seo";
import { getFeaturedCaseStudies, type CaseStudy } from "@/data/case-studies";
import { ArrowUpRight, ExternalLink, ArrowRight } from "lucide-react";

const homeTitle = "Joel Akinlosotu — Web Developer & Designer in Lagos";
const homeDescription =
  "Lagos-based web developer Joel Akinlosotu builds custom Next.js & WordPress sites (10+ yrs, 50+ launches, 95% retention). Explore 9 live case studies.";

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
        type: "image/png",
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
        <Link href={`/projects/${project.slug}`} className="lp-card-cta">
          View Case Study <ArrowUpRight size={13} aria-hidden="true" />
        </Link>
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
    <div className="rpg-palette-surface relative overflow-hidden border-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221]">
      <div
        aria-hidden="true"
        className="halftone"
        style={{
          backgroundImage: "radial-gradient(rgba(250, 250, 248, 0.25) 1.25px, transparent 1.25px)",
          backgroundSize: "8px 8px",
          opacity: 0.22,
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-[#9A3221] text-[#FAFAF8] border-b-4 border-[#FAFAF8]">
        <div className="flex items-center gap-3 min-w-0">
          <span
            className="text-sm font-black tracking-[0.16em] whitespace-nowrap"
            style={{ fontFamily: "var(--font-manga-jp)" }}
          >
            実戦目録
          </span>
          <span
            className="hidden sm:inline text-xs uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            // TACTICAL INDEX
          </span>
        </div>
        <span
          className="px-2.5 py-0.5 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.1em] shrink-0"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {String(projects.length).padStart(2, "0")} RECORDS
        </span>
      </div>

      <div className="index-table-wrap relative z-10 p-4 sm:p-6">
        <div
          className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_56px_minmax(0,1.8fr)_24px] gap-4 pb-3 border-b-4 border-[#E06B56] text-xs font-black uppercase tracking-[0.12em] text-[#E06B56]"
          style={{ fontFamily: "var(--font-manga-jp)" }}
          aria-hidden="true"
        >
          <span>案件 Project</span>
          <span>業界 Sector</span>
          <span>年 Year</span>
          <span>技術 Stack</span>
          <span className="text-right">→</span>
        </div>

        <ul data-index-rows="" className="mt-2">
          {projects.map((cs) => (
            <li key={cs.slug}>
              <Link
                href={`/projects/${cs.slug}`}
                data-index-row=""
                data-preview={cs.cardImage}
                className="group rpg-item-active rpg-index-row grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.4fr)_56px_minmax(0,1.8fr)_24px] items-center gap-x-4 gap-y-1 py-3.5 min-h-[48px] border-b-2 border-dashed border-[#FAFAF8]/20 transition-colors px-4 -mx-1 focus-visible:outline-2 focus-visible:outline-[#E06B56] focus-visible:outline-offset-[-2px]"
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="text-base font-bold uppercase tracking-[0.04em] text-[#FAFAF8] transition-colors">
                  {cs.title}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.05em] text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                  {cs.meta.industry}
                </span>
                <span
                  className="text-xs font-bold tabular-nums text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start transition-colors"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {extractYear(cs.meta.date)}
                </span>
                <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                  {cs.cardTags.slice(0, 3).join(" / ")}
                </span>
                <span
                  className="hidden md:inline-flex justify-self-end text-[#E06B56] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] transition-colors"
                  aria-hidden="true"
                >
                  <ArrowUpRight size={15} />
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
    <div data-stage-grid="" className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-10 px-1 py-2 overflow-x-clip">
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

  const homeFaqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "@id": `${SITE_URL}/#faq`,
    mainEntity: FAQ_ITEMS.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <main>
      <JsonLd schema={homeItemListSchema} />
      <JsonLd schema={homeFaqSchema} />
      <EditorialHero />

      <ProcessSequence />

      <section id="selected-work" className="lp-section">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-10 lg:mb-12">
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
            className="text-xs uppercase tracking-[0.06em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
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

      {/* CH.05 // High-Intent Buyer & Agentic FAQ */}
      <section className="lp-section border-t-4 border-[var(--border)] bg-card/30" aria-label="Frequently asked questions">
        <div className="mb-10 lg:mb-12 flex flex-wrap items-end justify-between gap-4">
          <div className="relative inline-block">
            <span className="jp-sticker jp-accent -top-4 -right-9 -rotate-3" aria-hidden="true">
              質問
            </span>
            <p className="lp-section-label">CH.05 // FAQ &amp; HIRING BRIEF</p>
            <RevealText as="h2" className="lp-heading !mb-0">
              Frequently asked <em>questions.</em>
            </RevealText>
          </div>
          <Link
            href="/contact"
            className="text-xs font-bold uppercase tracking-[0.08em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
          >
            Book discovery / Send brief →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
          {FAQ_ITEMS.map((item, i) => {
            const isOddTrailing = FAQ_ITEMS.length % 2 === 1 && i === FAQ_ITEMS.length - 1;
            return (
              <article
                key={item.question}
                className={`manga-panel bg-[var(--card)] text-[var(--foreground)] p-6 sm:p-8 flex flex-col justify-between gap-4 ${
                  isOddTrailing ? "md:col-span-2" : ""
                }`}
              >
                <div>
                  <div
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary mb-3"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    Q.0{i + 1} // DIRECT ANSWER
                  </div>
                  <h3 className="text-xl sm:text-[22px] font-normal leading-[1.35] tracking-[0.06em] text-[var(--foreground)] mb-3">
                    {item.question}
                  </h3>
                  <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-[1.65] max-w-[65ch]">
                    {item.answer}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Post-testimonials CTA */}
      <section className="lp-section border-t border-dashed border-primary">
        <div className="text-center">
          <p className="lp-section-label">Your turn</p>
          <RevealText as="h2" className="lp-heading" style={{ marginBottom: "1.75rem" }}>
            Have a project<br />
            <em>in mind?</em>
          </RevealText>
          <p className="text-base text-muted-foreground max-w-md mx-auto mb-10 leading-relaxed">
            Available for freelance WordPress and Next.js work. Tell me what you&apos;re building and I&apos;ll reply within 24 hours.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="/contact"
              className="manga-button text-base"
            >
              Start a conversation <ArrowRight size={15} />
            </a>
            <a
              href="/about"
              className="manga-button-secondary text-base"
            >
              Read my story <ArrowRight size={15} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
