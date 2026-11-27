import type { CaseStudy } from "@/data/case-studies";
import { RevealOnScroll } from "@/components/reveal-on-scroll";

export function CaseStudyIntro({ cs }: { cs: CaseStudy }) {
  return (
    <section className="border-b border-border/40">
      <div className="mx-auto max-w-4xl px-6 py-20 sm:py-28 lg:px-12">
        <div className="space-y-8">
          {cs.intro.map((para, i) => (
            <RevealOnScroll
              key={i}
              as="p"
              delayMs={100 * i}
              className="text-xl leading-relaxed text-foreground/90 sm:text-2xl lg:text-3xl lg:leading-relaxed"
            >
              {para}
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
