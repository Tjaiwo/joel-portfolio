import Link from "next/link";
import { ArrowDownRight, ArrowRight } from "lucide-react";
import { HeroParallaxStage } from "@/components/hero-parallax-stage";

const HERO_METRICS = [
  { value: "10+", label: "Years shipping" },
  { value: "50+", label: "Sites launched" },
  { value: "95%", label: "Client retention" },
] as const;

export function EditorialHero() {
  return (
    <section id="home" className="editorial-hero bg-[var(--background)]">
      <div className="grid grid-cols-1 lg:grid-cols-[1.22fr_0.98fr] w-full items-stretch min-h-[calc(100svh-76px)]">
        <div className="relative isolate flex flex-col justify-between bg-[var(--background)] px-5 py-16 md:px-12 lg:px-16 xl:px-20 lg:py-20 overflow-hidden">
          <div className="anime-focus-lines" aria-hidden="true" />
          <div className="halftone" aria-hidden="true" />
          <div className="relative z-10 hidden lg:flex items-center justify-between font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)] pb-8">
            <span>Web Engineering &amp; Design</span>
            <span>Lagos · Worldwide</span>
          </div>

          <div className="relative z-10 my-auto py-4">
            <h1>
              Websites built for people who{" "}
              <em className="text-[var(--primary)]">ship.</em>
            </h1>
            <p className="hero-subtitle">
              Custom Next.js and WordPress platforms engineered for speed, clarity, and measurable commercial outcomes — designed and built directly with Joel Akinlosotu.
            </p>
            <div className="mt-10 flex flex-wrap items-center gap-3.5">
              <Link href="/contact" className="btn-primary">
                Start a project <ArrowRight size={15} aria-hidden="true" />
              </Link>
              <a href="#selected-work" className="btn-secondary">
                Explore selected work <ArrowDownRight size={15} aria-hidden="true" />
              </a>
            </div>
          </div>

          <dl className="relative z-10 mt-12 pt-7 border-t-[3px] border-[var(--border)] grid grid-cols-3 gap-6 max-w-lg items-start">
            {HERO_METRICS.map((m) => (
              <div key={m.label} className="flex flex-col">
                <dd className="text-4xl sm:text-5xl font-normal tracking-[0.02em] text-[var(--foreground)] tabular-nums leading-none mb-2" style={{ fontFamily: "var(--font-manga-heading)" }}>
                  {m.value}
                </dd>
                <dt className="font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--primary)] leading-snug">
                  {m.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <HeroParallaxStage />
      </div>
    </section>
  );
}
