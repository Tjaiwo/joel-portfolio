import type { CaseStudy } from "@/data/case-studies";

export function CaseStudyIntro({ cs }: { cs: CaseStudy }) {
  return (
    <section
      aria-label="Project overview"
      className="border-b border-[var(--border)] bg-[var(--secondary)]/40"
    >
      <div className="mx-auto max-w-6xl px-5 py-16 sm:px-8 lg:px-12 lg:py-24">
        <div className="max-w-[68ch] space-y-6 text-base sm:text-lg lg:text-[1.1875rem] leading-[1.7] text-[var(--foreground)]/85">
          {cs.intro.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </div>
    </section>
  );
}
