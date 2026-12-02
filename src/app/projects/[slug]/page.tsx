import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getCaseStudyBySlug, getAllCaseStudySlugs, getNextFeaturedCaseStudy } from "@/data/case-studies";
import { CaseStudyHero } from "@/components/case-study/hero";
import { CaseStudyIntro } from "@/components/case-study/intro";
import { BlockRenderer } from "@/components/case-study/blocks";
import { NextProject } from "@/components/case-study/next-project";
import { JsonLd } from "@/components/json-ld";
import {
  AUTHOR_NAME,
  PERSON_ID,
  SITE_URL,
  WEBSITE_ID,
  buildBreadcrumb,
  buildCaseStudyDescription,
  buildCaseStudyTitle,
  toIsoMonthDate,
} from "@/lib/seo";

type Params = { slug: string };

export function generateStaticParams() {
  return getAllCaseStudySlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cs = getCaseStudyBySlug(slug);
  if (!cs) return {};

  const title = buildCaseStudyTitle(cs);
  const description = buildCaseStudyDescription(cs);
  const canonicalUrl = `${SITE_URL}/projects/${slug}`;
  const ogImage = cs.cardImage.startsWith("http")
    ? cs.cardImage
    : `${SITE_URL}${cs.cardImage}`;

  return {
    title,
    description,
    keywords: [
      cs.title,
      cs.meta.industry,
      ...cs.meta.services,
      ...cs.cardTags,
      AUTHOR_NAME,
      "web developer Lagos",
      "case study",
    ],
    authors: [{ name: AUTHOR_NAME, url: SITE_URL }],
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title,
      description,
      url: canonicalUrl,
      images: [
        {
          url: ogImage,
          width: cs.cardWidth,
          height: cs.cardHeight,
          alt: `${cs.title} — ${cs.meta.industry}`,
        },
      ],
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },
  };
}

export default async function CaseStudyPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const cs = getCaseStudyBySlug(slug);
  if (!cs) notFound();

  const next = cs.featured ? getNextFeaturedCaseStudy(cs.slug) : undefined;
  const canonicalUrl = `${SITE_URL}/projects/${slug}`;
  const ogImage = cs.cardImage.startsWith("http")
    ? cs.cardImage
    : `${SITE_URL}${cs.cardImage}`;
  const description = buildCaseStudyDescription(cs);

  const creativeWorkSchema = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${canonicalUrl}#work`,
    name: cs.title,
    headline: buildCaseStudyTitle(cs),
    description,
    url: canonicalUrl,
    sameAs: cs.liveUrl,
    image: ogImage,
    datePublished: toIsoMonthDate(cs.meta.date),
    inLanguage: "en",
    creator: { "@id": PERSON_ID },
    author: { "@id": PERSON_ID },
    about: [
      { "@type": "Thing", name: cs.meta.industry },
      ...cs.meta.services.map((s) => ({ "@type": "Thing", name: s })),
    ],
    keywords: [...cs.meta.services, ...cs.cardTags, cs.meta.industry].join(", "),
    isPartOf: { "@id": WEBSITE_ID },
  };

  const breadcrumbSchema = buildBreadcrumb([
    { name: "Home", path: "/" },
    { name: "Projects", path: "/archive" },
    { name: cs.title, path: `/projects/${slug}` },
  ]);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <JsonLd schema={creativeWorkSchema} />
      <JsonLd schema={breadcrumbSchema} />

      <article>
        <CaseStudyHero cs={cs} />

        <CaseStudyIntro cs={cs} />

        <div className="flex w-full flex-col gap-12 lg:gap-16 px-5 py-[90px] md:px-12 lg:py-[120px]">
          {cs.blocks.map((block, i) => (
            <BlockRenderer key={block.id} block={block} index={i} />
          ))}
        </div>

        <NextProject next={next} isArchived={!cs.featured} />
      </article>

      <nav aria-label="Case study navigation" className="border-t border-dotted border-border">
        <div className="mx-auto max-w-5xl px-6 py-10 lg:px-12 lg:py-12">
          <div className="flex justify-between items-center">
            <a href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">← Back to work</a>
            <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Joel Akinlosotu</p>
          </div>
        </div>
      </nav>
    </main>
  );
}
