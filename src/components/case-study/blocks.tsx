import type { CaseStudyBlock } from "@/data/case-studies";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

function panelAlign(index: number): string {
  return index % 2 === 0 ? "lg:mr-auto lg:w-[82%]" : "lg:ml-auto lg:w-[82%]";
}

function sectionLabel(index: number): string {
  return `SECTION ${String(index + 1).padStart(2, "0")}`;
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
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled manga-panel w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <RevealText
        as="h2"
        className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-6"
        style={{ fontFamily: "var(--font-manga-heading)" }}
      >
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
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 space-y-8 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <div>
        <RevealText
          as="h2"
          className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-6"
          style={{ fontFamily: "var(--font-manga-heading)" }}
        >
          {block.heading}
        </RevealText>
        <RevealOnScroll>
          <div className="space-y-6 text-base lg:text-[20px] leading-relaxed text-muted-foreground">
            {block.body.map((para, i) => (<p key={i}>{para}</p>))}
          </div>
        </RevealOnScroll>
      </div>
      <RevealOnScroll as="figure" className="relative">
        <div className="manga-img-shadow">
          <div className="manga-img-frame">
            <div className="manga-img-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.image.src} alt={block.image.alt} className="w-full h-auto object-cover block" loading="lazy" />
              {block.image.caption && (
                <figcaption className="border-t-2 border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-muted-foreground">
                  {block.image.caption}
                </figcaption>
              )}
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}

function ImageBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "image" }>; index: number }) {
  return (
    <section
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full !p-4 sm:!p-6 ${panelAlign(index)}`}
    >
      <RevealOnScroll as="figure" className="relative">
        <div className="manga-img-shadow">
          <div className="manga-img-frame">
            <div className="manga-img-inner">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={block.src} alt={block.alt} className="w-full h-auto object-cover block" loading="lazy" />
              {block.caption && (
                <figcaption className="border-t-2 border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-muted-foreground">
                  {block.caption}
                </figcaption>
              )}
            </div>
          </div>
        </div>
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
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      <div className={"grid gap-6 " + colClass}>
        {block.images.map((img, i) => (
          <RevealOnScroll
            key={img.src}
            as="figure"
            delayMs={100 * i}
            className="relative"
          >
            <div className="manga-img-shadow h-full">
              <div className="manga-img-frame h-full">
                <div className="manga-img-inner h-full flex flex-col">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img.src} alt={img.alt} className="w-full h-auto object-cover block" loading="lazy" />
                  {img.caption && (
                    <figcaption className="px-4 py-3 text-xs text-muted-foreground border-t-2 border-[var(--border)] bg-[var(--card)] mt-auto">
                      {img.caption}
                    </figcaption>
                  )}
                </div>
              </div>
            </div>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}

function QuoteBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "quote" }>; index: number }) {
  return (
    <section
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled relative w-full scroll-mt-20 ${panelAlign(index)}`}
    >
      <div className="manga-panel bg-[var(--card)]">
        <div className="relative z-10">
          <span
            aria-hidden="true"
            className="block text-6xl sm:text-7xl leading-[0.65] text-[var(--primary)] select-none mb-3"
            style={{ fontFamily: "var(--font-manga-heading)" }}
          >
            &ldquo;
          </span>
          <RevealOnScroll
            as="blockquote"
            className="text-xl font-semibold leading-snug sm:text-3xl lg:text-[28px] text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {block.text}
          </RevealOnScroll>
          {block.attribution && (
            <p className="mt-6 font-mono text-xs sm:text-sm font-bold uppercase tracking-[0.08em] text-[var(--muted-foreground)]">
              — {block.attribution}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function StatsBlock({ block, index }: { block: Extract<CaseStudyBlock, { type: "stats" }>; index: number }) {
  return (
    <section
      id={block.id}
      data-panel-label={sectionLabel(index)}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 p-6 sm:p-10 ${panelAlign(index)}`}
    >
      {block.heading && (
        <RevealText
          as="h2"
          className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl mb-8"
          style={{ fontFamily: "var(--font-manga-heading)" }}
        >
          {block.heading}
        </RevealText>
      )}
      <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
        {block.stats.map((stat, i) => (
          <RevealOnScroll
            key={stat.label}
            delayMs={100 * i}
            className="border-2 border-border p-5 sm:p-6 bg-background"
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
