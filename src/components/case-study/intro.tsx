import type { CaseStudy } from "@/data/case-studies";

export function CaseStudyIntro({ cs }: { cs: CaseStudy }) {
  return (
    <section
      aria-label="Project overview"
      className="border-b border-dashed border-[var(--border)]/50"
    >
      <div className="mx-auto max-w-7xl px-6 py-[90px] lg:px-12 lg:py-[120px]">
        <div className="max-w-4xl space-y-6 text-base leading-relaxed text-[var(--muted-foreground)] sm:text-lg lg:text-xl">
          {cs.intro.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
