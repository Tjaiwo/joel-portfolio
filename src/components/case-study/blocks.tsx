import type { CaseStudyBlock } from "@/data/case-studies";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

export function BlockRenderer({ block }: { block: CaseStudyBlock; index: number }) {
  switch (block.type) {
    case "text": return <TextBlock block={block} />;
    case "text-image": return <TextImageBlock block={block} />;
    case "image": return <ImageBlock block={block} />;
    case "gallery": return <GalleryBlock block={block} />;
    case "quote": return <QuoteBlock block={block} />;
    case "stats": return <StatsBlock block={block} />;
    default: return null;
  }
}

function TextBlock({ block }: { block: Extract<CaseStudyBlock, { type: "text" }> }) {
  return (
    <section id={block.id} className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-12 scroll-mt-20">
      <RevealText as="h2" className="text-3xl font-medium tracking-tight sm:text-4xl mb-8" style={{ fontFamily: "var(--font-sans)" }}>
        {block.heading}
      </RevealText>
      <RevealOnScroll>
        <div className="space-y-6 text-base lg:text-[24px] leading-relaxed text-muted-foreground" style={{ letterSpacing: "-2px", wordSpacing: "-2px" }}>
          {block.body.map((para, i) => (<p key={i}>{para}</p>))}
        </div>
      </RevealOnScroll>
    </section>
  );
}

function TextImageBlock({ block }: { block: Extract<CaseStudyBlock, { type: "text-image" }> }) {
  return (
    <section id={block.id} className="scroll-mt-20">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-12">
        <RevealText as="h2" className="text-3xl font-medium tracking-tight sm:text-4xl mb-8" style={{ fontFamily: "var(--font-sans)" }}>
          {block.heading}
        </RevealText>
        <RevealOnScroll>
          <div className="space-y-6 text-base lg:text-[24px] leading-relaxed text-muted-foreground mb-12" style={{ letterSpacing: "-2px", wordSpacing: "-2px" }}>
            {block.body.map((para, i) => (<p key={i}>{para}</p>))}
          </div>
        </RevealOnScroll>
      </div>
      <RevealOnScroll as="figure" className="mx-auto max-w-6xl overflow-hidden border border-dotted border-border">
        <div className="border-t border-b border-dotted border-border">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={block.image.src} alt={block.image.alt} className="w-full h-auto object-cover" loading="lazy" />
        </div>
        {block.image.caption && (
          <figcaption className="px-6 py-4 text-sm text-muted-foreground max-w-5xl mx-auto">{block.image.caption}</figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function ImageBlock({ block }: { block: Extract<CaseStudyBlock, { type: "image" }> }) {
  return (
    <section className="my-12 sm:my-16 lg:my-20">
      <RevealOnScroll as="figure" className="relative overflow-hidden border-t border-b border-dotted border-border">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={block.src} alt={block.alt} className="w-full h-auto object-cover" loading="lazy" />
        {block.caption && (
          <figcaption className="px-6 py-4 text-sm text-muted-foreground">{block.caption}</figcaption>
        )}
      </RevealOnScroll>
    </section>
  );
}

function GalleryBlock({ block }: { block: Extract<CaseStudyBlock, { type: "gallery" }> }) {
  const cols = block.columns || 3;
  const colClass = cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <section id={block.id} className="border-t border-dashed border-primary scroll-mt-20">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20 lg:px-12">
        <div className={"grid gap-5 " + colClass}>
          {block.images.map((img, i) => (
            <RevealOnScroll
              key={img.src}
              as="figure"
              delayMs={100 * i}
              className="border border-dotted border-border overflow-hidden"
            >
              <div className="overflow-hidden">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img.src} alt={img.alt} className="w-full h-auto object-cover" loading="lazy" />
              </div>
              {img.caption && (
                <figcaption className="px-4 py-3 text-xs text-muted-foreground border-t border-dotted border-border">
                  {img.caption}
                </figcaption>
              )}
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

function QuoteBlock({ block }: { block: Extract<CaseStudyBlock, { type: "quote" }> }) {
  return (
    <section className="border-t border-dashed border-primary scroll-mt-20">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20 lg:px-12">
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

function StatsBlock({ block }: { block: Extract<CaseStudyBlock, { type: "stats" }> }) {
  return (
    <section id={block.id} className="border-t border-dashed border-primary scroll-mt-20">
      <div className="mx-auto max-w-5xl px-6 py-16 sm:py-20 lg:px-12">
        {block.heading && (
          <RevealText as="h2" className="text-3xl font-medium tracking-tight sm:text-4xl mb-10" style={{ fontFamily: "var(--font-sans)" }}>
            {block.heading}
          </RevealText>
        )}
        <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {block.stats.map((stat, i) => (
            <RevealOnScroll
              key={stat.label}
              delayMs={100 * i}
              className="border border-dotted border-border p-5 sm:p-6"
            >
              <div className="text-3xl font-bold tracking-tight tabular-nums sm:text-4xl" style={{ fontFamily: "var(--font-sans)" }}>
                {stat.value}
              </div>
              <div className="mt-2 text-sm font-medium">{stat.label}</div>
              {stat.sublabel && (<div className="mt-1 text-xs text-muted-foreground">{stat.sublabel}</div>)}
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
