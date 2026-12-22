import type { Metadata } from "next";
import Link from "next/link";
import { EditorialHero } from "@/components/editorial-hero";
import { Testimonials } from "@/components/testimonials";
import { RevealText } from "@/components/reveal-text";
import { SelectedWorkBrowser, type SelectedWorkItem } from "@/components/selected-work-browser";
import { ProjectHoverPreview } from "@/components/project-hover-preview";
import { ProcessSequence } from "@/components/process-sequence";
import { AetherLabFeature } from "@/components/aether-lab-feature";
import { JsonLd } from "@/components/json-ld";
import { AUTHOR_NAME, FAQ_ITEMS, SITE_URL } from "@/lib/seo";
import { getFeaturedCaseStudies } from "@/data/case-studies";
import { ArrowRight, ArrowUpRight } from "lucide-react";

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

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

export default function Page() {
  const featuredProjects = getFeaturedCaseStudies();

  const selectedWorkItems: SelectedWorkItem[] = featuredProjects.map((project) => ({
    slug: project.slug,
    projectCategory: project.projectCategory,
    title: project.title,
    industry: project.meta.industry,
    year: extractYear(project.meta.date),
    duration: project.meta.duration,
    liveUrl: project.liveUrl,
    cardImage: project.cardImage,
    cardWidth: project.cardWidth,
    cardHeight: project.cardHeight,
    cardDescription: project.cardDescription,
    cardResults: project.cardResults,
    cardTags: project.cardTags,
    designer: project.designer,
  }));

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
        <div className="flex flex-wrap items-end justify-between gap-6 mb-10 lg:mb-14">
          <div className="max-w-2xl">
            <RevealText as="h2" className="lp-heading !mb-3">
              Selected <em>work.</em>
            </RevealText>
            <p className="text-sm sm:text-base text-[var(--muted-foreground)] max-w-[56ch] leading-relaxed">
              Nine live client engagements across industrial groups, law practices, studios, and online retail — every line shipped and maintained by Joel.
            </p>
          </div>
          <Link
            href="/archive"
            className="inline-flex items-center gap-1.5 pb-1 border-b border-[var(--border-strong)] text-xs font-medium uppercase tracking-[0.08em] text-[var(--foreground)] hover:text-[var(--primary)] hover:border-[var(--primary)] transition-colors"
          >
            Full archive (14) <ArrowUpRight size={13} aria-hidden="true" />
          </Link>
        </div>

        <SelectedWorkBrowser projects={selectedWorkItems} />
        <ProjectHoverPreview />
      </section>

      <AetherLabFeature />

      <Testimonials />

      {/* FAQ Index */}
      <section className="border-t border-[var(--border)] bg-[var(--secondary)]/65" aria-label="Frequently asked questions">
        <div className="lp-section">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
            <div className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start">
              <RevealText as="h2" className="lp-heading !mb-5">
                Common <em>questions.</em>
              </RevealText>
              <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed mb-7 max-w-[34ch]">
                Straight answers on timelines, stack selection, pricing structure, and how we work together.
              </p>
              <Link
                href="/contact"
                className="btn-secondary !py-2.5 !px-4 text-xs"
              >
                Send a project brief <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </div>

            <div className="lg:col-span-8 border-t border-[var(--border-strong)]">
              {FAQ_ITEMS.map((item, i) => (
                <article
                  key={item.question}
                  className="py-7 sm:py-8 border-b border-[var(--border)] grid grid-cols-1 sm:grid-cols-[48px_minmax(0,1fr)] gap-3 sm:gap-5"
                >
                  <span className="font-mono text-xs tabular-nums text-[var(--primary)] pt-1.5">
                    0{i + 1}
                  </span>
                  <div>
                    <h3 className="font-serif text-xl sm:text-2xl font-normal tracking-[-0.02em] leading-[1.22] text-[var(--foreground)] mb-3">
                      {item.question}
                    </h3>
                    <p className="text-sm sm:text-[15px] text-[var(--muted-foreground)] leading-[1.68] max-w-[65ch]">
                      {item.answer}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Closing CTA band */}
      <section className="relative overflow-hidden bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-t border-[var(--obsidian-rule)]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-45"
          style={{
            background:
              "radial-gradient(ellipse 65% 55% at 50% 100%, rgba(181, 53, 36, 0.24), transparent 70%)",
          }}
        />
        <div className="lp-section relative z-10 text-center">
          <RevealText
            as="h2"
            className="font-serif font-normal tracking-[-0.035em] leading-[0.98] text-[var(--obsidian-ink)] mx-auto max-w-[14ch] mb-6"
            style={{ fontSize: "clamp(2.6rem, 6vw, 5.2rem)" }}
          >
            Have a project <em>in mind?</em>
          </RevealText>
          <p className="text-base text-[var(--obsidian-muted)] max-w-[46ch] mx-auto mb-10 leading-relaxed">
            Available for freelance WordPress and Next.js work worldwide. Share your goals and I&apos;ll respond within 24 hours.
          </p>
          <div className="flex flex-wrap gap-3.5 justify-center">
            <Link href="/contact" className="btn-vermilion !py-3.5 !px-6 text-sm">
              Start a conversation <ArrowRight size={15} aria-hidden="true" />
            </Link>
            <Link href="/about" className="btn-ghost-dark !py-3.5 !px-6 text-sm">
              Read my story <ArrowRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </main>
  );
}
