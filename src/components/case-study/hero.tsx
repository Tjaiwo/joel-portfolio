import { ArrowUpRight } from "lucide-react";
import type { CaseStudy } from "@/data/case-studies";
import { HeroParallaxBg } from "@/components/case-study/hero-parallax-bg";

function calculateReadingTime(cs: CaseStudy): number {
  let wordCount = 0;
  cs.intro.forEach((p) => { wordCount += p.split(/\s+/).length; });
  cs.blocks.forEach((block) => {
    if (block.type === "text" || block.type === "text-image") {
      block.body.forEach((p) => { wordCount += p.split(/\s+/).length; });
    }
  });
  return Math.max(1, Math.ceil(wordCount / 200));
}

export function CaseStudyHero({ cs }: { cs: CaseStudy }) {
  const readingTime = calculateReadingTime(cs);

  return (
    <header className="relative min-h-[100svh] lg:min-h-[80vh] overflow-hidden">
      <HeroParallaxBg heroImage={cs.heroImage} heroImageAlt={cs.heroImageAlt} />

      <div className="relative z-10 mx-auto flex min-h-[100svh] lg:min-h-[80vh] max-w-7xl flex-col justify-center px-6 py-6 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-center flex-1">
          <h1
            className="text-5xl font-bold tracking-tight text-white sm:text-7xl lg:text-8xl"
            style={{ fontFamily: "var(--font-sans)" }}
          >
            {cs.title}
          </h1>
          <p className="mt-6 w-full text-lg text-white/80 sm:text-2xl lg:text-3xl">
            {cs.tagline}
          </p>
          <div className="mt-10">
            <a
              href={cs.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black backdrop-blur-sm transition-all hover:scale-[1.03]"
            >
              Visit Live Site <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-6 border-t border-white/20 pt-6 backdrop-blur-sm sm:grid-cols-5 p-6 -mb-2.5">
          <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-white/75">Industry</dt><dd className="mt-1.5 text-sm font-medium text-white">{cs.meta.industry}</dd></div>
          <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-white/75">Date</dt><dd className="mt-1.5 text-sm font-medium text-white">{cs.meta.date}</dd></div>
          <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-white/75">Duration</dt><dd className="mt-1.5 text-sm font-medium text-white">{cs.meta.duration}</dd></div>
          <div><dt className="text-[11px] font-semibold uppercase tracking-wider text-white/75">Read time</dt><dd className="mt-1.5 text-sm font-medium text-white">~{readingTime} min</dd></div>
          <div className="col-span-2 sm:col-span-1"><dt className="text-[11px] font-semibold uppercase tracking-wider text-white/75">Services</dt><dd className="mt-1.5 flex flex-wrap gap-1.5">{cs.meta.services.slice(0, 3).map((s) => (<span key={s} className="rounded-md border border-white/25 px-2 py-0.5 text-xs text-white/85">{s}</span>))}</dd></div>
        </dl>
      </div>
    </header>
  );
}
