import type { CaseStudyBlock } from "@/data/case-studies";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

function panelAlign(index: number): string {
  return index % 2 === 0 ? "lg:mr-auto lg:w-[82%]" : "lg:ml-auto lg:w-[82%]";
}

function panelLabel(index: number): string {
  return `PANEL ${String(index + 1).padStart(2, "0")}`;
}

export function BlockRenderer({ block, index }: { block: CaseStudyBlock; index: number }) {
  switch (block.type) {
    case "text": return <TextBlock block={block} index={index} />;
    case "text-image": return <TextImageBlock block={block} index={index} />;
    case "image": return <ImageBlock block={block} index={index} />;
    case "gallery": return <GalleryBlock block={block} index={index} />;
    case "quote": return <QuoteBlock block={block} index={index} />;
    case "stats": return <StatsBlock block={block} index={index} />;
    default: return null;
  }
}

function TextBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "text" }>; index: number }) {
  return (
    <section
      id={block.id}
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <RevealText as="h2" className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-6">
        {block.heading}
      </RevealText>
      <RevealOnScroll>
        <div className="space-y-6 text-base lg:text-[20px] leading-relaxed text-muted-foreground">
          {block.body.map((para, i) => (<p key={i}>{para}</p>))}
        </div>
      </RevealOnScroll>
    </section>
  );
}

function TextImageBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "text-image" }>; index: number }) {
  return (
    <section
      id={block.id}
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 space-y-8 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <div>
        <RevealText as="h2" className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-6">
          {block.heading}
        </RevealText>
        <RevealOnScroll>
          <div className="space-y-6 text-base lg:text-[20px] leading-relaxed text-muted-foreground">
            {block.body.map((para, i) => (<p key={i}>{para}</p>))}
          </div>
        </RevealOnScroll>
      </div>
      <RevealOnScroll as="figure" className="overflow-hidden border-4 border-border">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.image.src} alt={block.image.alt} className="w-full h-auto object-cover" loading="lazy" />
        </div>
        {block.image.caption && (
          <figcaption className="border-t-4 border-border px-4 py-3 text-sm text-muted-foreground">{block.image.caption}</figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function ImageBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "image" }>; index: number }) {
  return (
    <section
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full !p-3 sm:!p-4 ${panelAlign(index)}`}
    >
      <RevealOnScroll as="figure" className="relative overflow-hidden border-2 border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={block.src} alt={block.alt} className="w-full h-auto object-cover" loading="lazy" />
        {block.caption && (
          <figcaption className="border-t-2 border-border px-4 py-3 text-sm text-muted-foreground">{block.caption}</figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function GalleryBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "gallery" }>; index: number }) {
  const cols = block.columns || 3;
  const colClass = cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section
      id={block.id}
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <div className={"grid gap-5 " + colClass}>
        {block.images.map((img, i) => (
          <RevealOnScroll
            key={img.src}
            as="figure"
            delayMs={100 * i}
            className="border-4 border-border overflow-hidden"
          >
            <div className="overflow-hidden">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={img.src} alt={img.alt} className="w-full h-auto object-cover" loading="lazy" />
            </div>
            {img.caption && (
              <figcaption className="px-4 py-3 text-xs text-muted-foreground border-t-4 border-border">
                {img.caption}
              </figcaption>
            )}
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}

function QuoteBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "quote" }>; index: number }) {
  return (
    <section
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter relative w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="halftone" />
      </div>
      <div className="relative z-10">
        <RevealOnScroll
          as="blockquote"
          className="text-2xl font-medium leading-snug sm:text-3xl lg:text-[32px] italic"
          style={{ fontFamily: "var(--font-serif)" }}
        >
          {block.text}
        </RevealOnScroll>
        {block.attribution && (<p className="mt-6 text-sm lg:text-lg text-muted-foreground">{block.attribution}</p>)}
      </div>
    </section>
  );
}

function StatsBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "stats" }>; index: number }) {
  return (
    <section
      id={block.id}
      data-panel-label={panelLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      {block.heading && (
        <RevealText as="h2" className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-8">
          {block.heading}
        </RevealText>
      )}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {block.stats.map((stat, i) => (
          <RevealOnScroll
            key={stat.label}
            delayMs={100 * i}
            className="border-4 border-border p-5 sm:p-6 bg-background"
          >
            <div className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl" style={{ fontFamily: "var(--font-sans)" }}>
              {stat.value}
            </div>
            <div className="mt-2 text-sm font-medium">{stat.label}</div>
            {stat.sublabel && (<div className="mt-1 text-xs text-muted-foreground">{stat.sublabel}</div>)}
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
