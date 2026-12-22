import type { CaseStudyBlock } from "@/data/case-studies";
import { BeforeAfterSlider } from "@/components/case-study/before-after-slider";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

export function BlockRenderer({ block, index }: { block: CaseStudyBlock; index: number }) {
  switch (block.type) {
    case "text":
      return <TextBlock block={block} />;
    case "text-image":
      return <TextImageBlock block={block} />;
    case "image":
      return <ImageBlock block={block} />;
    case "gallery":
      return <GalleryBlock block={block} />;
    case "before-after":
      return (
        <BeforeAfterSlider
          id={block.id}
          heading={block.heading}
          description={block.description}
          before={block.before}
          after={block.after}
          caption={block.caption}
          initialPosition={block.initialPosition}
          panelLabel={String(index + 1).padStart(2, "0")}
          alignClass=""
        />
      );
    case "quote":
      return <QuoteBlock block={block} />;
    case "stats":
      return <StatsBlock block={block} />;
    default:
      return null;
  }
}

function TextBlock({ block }: { block: Extract<CaseStudyBlock, { type: "text" }> }) {
  return (
    <section id={block.id} className="w-full scroll-mt-24 max-w-[68ch]">
      <RevealText
        as="h2"
        className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.08] text-[var(--foreground)] mb-6"
      >
        {block.heading}
      </RevealText>
      <RevealOnScroll>
        <div className="space-y-5 text-base sm:text-[17px] leading-[1.72] text-[var(--muted-foreground)]">
          {block.body.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </RevealOnScroll>
    </section>
  );
}

function TextImageBlock({ block }: { block: Extract<CaseStudyBlock, { type: "text-image" }> }) {
  return (
    <section id={block.id} className="w-full scroll-mt-24 space-y-10">
      <div className="max-w-[68ch]">
        <RevealText
          as="h2"
          className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.08] text-[var(--foreground)] mb-6"
        >
          {block.heading}
        </RevealText>
        <RevealOnScroll>
          <div className="space-y-5 text-base sm:text-[17px] leading-[1.72] text-[var(--muted-foreground)]">
            {block.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </RevealOnScroll>
      </div>
      <RevealOnScroll as="figure" className="editorial-image-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.image.src}
          alt={block.image.alt}
          className="w-full h-auto object-cover block"
          loading="lazy"
        />
        {block.image.caption && (
          <figcaption className="border-t border-[var(--border)] bg-[var(--card)] px-5 py-3.5 text-xs sm:text-sm text-[var(--muted-foreground)]">
            {block.image.caption}
          </figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function ImageBlock({ block }: { block: Extract<CaseStudyBlock, { type: "image" }> }) {
  return (
    <section className="w-full">
      <RevealOnScroll as="figure" className="editorial-image-frame">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={block.src}
          alt={block.alt}
          className="w-full h-auto object-cover block"
          loading="lazy"
        />
        {block.caption && (
          <figcaption className="border-t border-[var(--border)] bg-[var(--card)] px-5 py-3.5 text-xs sm:text-sm text-[var(--muted-foreground)]">
            {block.caption}
          </figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function GalleryBlock({ block }: { block: Extract<CaseStudyBlock, { type: "gallery" }> }) {
  const cols = block.columns || 3;
  const colClass = cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section id={block.id} className="w-full scroll-mt-24">
      <div className={`grid gap-6 ${colClass}`}>
        {block.images.map((img, i) => (
          <RevealOnScroll
            key={img.src}
            as="figure"
            delayMs={80 * i}
            className="editorial-image-frame flex flex-col"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={img.src}
              alt={img.alt}
              className="w-full h-auto object-cover block"
              loading="lazy"
            />
            {img.caption && (
              <figcaption className="mt-auto px-4 py-3 text-xs text-[var(--muted-foreground)] border-t border-[var(--border)] bg-[var(--card)]">
                {img.caption}
              </figcaption>
            )}
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}

function QuoteBlock({ block }: { block: Extract<CaseStudyBlock, { type: "quote" }> }) {
  return (
    <section className="editorial-panel relative isolate overflow-hidden w-full p-8 sm:p-10 max-w-4xl">
      <div className="halftone" aria-hidden="true" />
      <div className="relative z-10">
        <span
          aria-hidden="true"
          className="block text-7xl leading-[0.65] text-[var(--primary)] select-none mb-4"
          style={{ fontFamily: "var(--font-manga-heading)" }}
        >
          “
        </span>
        <RevealOnScroll
          as="blockquote"
          className="text-xl sm:text-2xl font-semibold leading-[1.4] text-[var(--foreground)]"
        >
          {block.text}
        </RevealOnScroll>
        {block.attribution && (
          <p className="mt-5 font-mono text-xs font-bold uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
            — {block.attribution}
          </p>
        )}
      </div>
    </section>
  );
}

function StatsBlock({ block }: { block: Extract<CaseStudyBlock, { type: "stats" }> }) {
  return (
    <section id={block.id} className="w-full scroll-mt-24 py-4">
      {block.heading && (
        <RevealText
          as="h2"
          className="text-3xl sm:text-5xl font-normal uppercase tracking-[0.025em] leading-[1.04] text-[var(--foreground)] mb-8"
        >
          {block.heading}
        </RevealText>
      )}
      <div className="grid grid-cols-2 gap-5 lg:grid-cols-4">
        {block.stats.map((stat, i) => (
          <RevealOnScroll
            key={stat.label}
            delayMs={70 * i}
            className="editorial-panel p-5 sm:p-6"
          >
            <div className="text-4xl sm:text-5xl font-normal tracking-[0.02em] tabular-nums text-[var(--foreground)]" style={{ fontFamily: "var(--font-manga-heading)" }}>
              {stat.value}
            </div>
            <div className="mt-2 font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--primary)]">
              {stat.label}
            </div>
            {stat.sublabel && (
              <div className="mt-1 text-xs text-[var(--muted-foreground)]">{stat.sublabel}</div>
            )}
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
