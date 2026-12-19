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
import { ArrowRight } from "lucide-react";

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

        <SelectedWorkBrowser projects={selectedWorkItems} />
        <ProjectHoverPreview />
      </section>

      <AetherLabFeature />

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
