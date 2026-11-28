import Image from "next/image";
import Link from "next/link";
import { EditorialHero } from "@/components/editorial-hero";
import { Testimonials } from "@/components/testimonials";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";
import { ProjectViewSwitcher } from "@/components/project-view-switcher";
import { ProjectHoverPreview } from "@/components/project-hover-preview";
import { HowIWorkDrum } from "@/components/how-i-work-drum";
import { getFeaturedCaseStudies, type CaseStudy } from "@/data/case-studies";
import { ArrowUpRight, ExternalLink, ArrowRight } from "lucide-react";

const DESIGNER = { name: "Mayowa Oduntan", url: "https://thisismayor.webflow.io/" };

function extractYear(date: string): string {
  return date.match(/\d{4}/)?.[0] ?? date;
}

function ProjectCard({ project, index }: { project: CaseStudy; index: number }) {
  const cardContent = (
    <>
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-preview={project.cardImage}
        className="block overflow-hidden"
      >
        <Image
          src={project.cardImage}
          alt={`${project.title} — ${project.cardDescription}`}
          width={project.cardWidth}
          height={project.cardHeight}
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index === 0}
          fetchPriority={index === 0 ? "high" : undefined}
          {...(index >= 3 ? { loading: "lazy" } : {})}
          className="lp-card-image"
        />
      </a>
      <div className="lp-card-body">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary transition-colors">
            <h3 className="lp-card-title">{project.title}</h3>
          </a>
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors" aria-label={`Visit ${project.title}`}>
            <ExternalLink size={12} />
          </a>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2 text-[10px] text-muted-foreground">
          {project.cardTags.slice(0, 3).map((tag, i) => (
            <span key={tag}>
              {tag}{i < Math.min(project.cardTags.length, 3) - 1 && <span className="ml-1.5 opacity-40">/</span>}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-primary mb-2 leading-relaxed">{project.cardResults}</p>
        <Link href={`/projects/${project.slug}`} className="lp-card-cta">View Case Study <ArrowUpRight size={11} /></Link>
        {project.designer && (
          <p className="text-[9px] text-muted-foreground mt-2 pt-2 border-t border-dashed border-border">
            UI/UX - <a href={DESIGNER.url} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">{DESIGNER.name}</a>
          </p>
        )}
      </div>
    </>
  );

  if (index < 3) {
    return <div className="lp-card group">{cardContent}</div>;
  }

  return (
    <RevealOnScroll
      delayMs={40 * Math.min(index, 6)}
      className="lp-card group"
    >
      {cardContent}
    </RevealOnScroll>
  );
}

function ProjectCompactGrid({ projects }: { projects: CaseStudy[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 max-w-[880px]">
      {projects.map((project) => (
        <Link
          key={project.slug}
          href={`/projects/${project.slug}`}
          className="lp-grid-card group block w-full max-w-[280px] h-[176px] overflow-hidden border border-dashed border-[var(--primary)] bg-[var(--card)] hover:bg-[var(--secondary)] transition-colors"
        >
          <div className="overflow-hidden">
            <Image
              src={project.cardImage}
              alt={`${project.title} — ${project.cardDescription}`}
              width={project.cardWidth}
              height={project.cardHeight}
              sizes="(max-width: 640px) 100vw, 280px"
              loading="lazy"
              className="lp-grid-card-img block w-full h-[112px] object-cover object-top"
            />
          </div>
          <div className="px-3 py-2">
            <div className="flex items-baseline justify-between gap-2">
              <h3 className="text-xs font-medium text-[var(--foreground)] truncate">
                {project.title}
              </h3>
              <span className="font-mono text-[10px] tabular-nums text-[var(--muted-foreground)] shrink-0">
                {extractYear(project.meta.date)}
              </span>
            </div>
            <p className="mt-0.5 text-[10px] text-[var(--muted-foreground)] truncate">
              {project.cardTags.slice(0, 3).join(" / ")}
            </p>
          </div>
        </Link>
      ))}
    </div>
  );
}

function ProjectDenseIndex({ projects }: { projects: CaseStudy[] }) {
  return (
    <div>
      <div
        className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_72px_minmax(0,2fr)_32px] gap-4 pb-3 border-b border-dashed border-[var(--primary)] text-[11px] uppercase tracking-[0.06em] text-[var(--muted-foreground)]"
        aria-hidden="true"
      >
        <span>Project</span>
        <span>Client</span>
        <span>Year</span>
        <span>Stack</span>
        <span className="text-right">→</span>
      </div>

      <ul>
        {projects.map((cs) => (
          <li key={cs.slug}>
            <Link
              href={`/projects/${cs.slug}`}
              className="group grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.5fr)_72px_minmax(0,2fr)_32px] items-center gap-x-4 gap-y-1 py-3.5 min-h-[48px] border-b border-dashed border-[var(--border)]/50 hover:bg-[var(--secondary)]/60 transition-colors px-2 -mx-2"
            >
              <span className="font-sans text-base font-medium text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                {cs.title}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] col-span-2 md:col-span-1">
                {cs.meta.industry}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] tabular-nums row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start">
                {extractYear(cs.meta.date)}
              </span>
              <span className="text-xs text-[var(--muted-foreground)] col-span-2 md:col-span-1">
                {cs.cardTags.slice(0, 3).join(" / ")}
              </span>
              <span
                className="hidden md:inline-flex justify-self-end text-[var(--muted-foreground)] group-hover:text-[var(--primary)] transition-colors"
                aria-hidden="true"
              >
                <ArrowUpRight size={14} />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Page() {
  const featuredProjects = getFeaturedCaseStudies();

  const stageSlot = (
    <>
      <div data-stage-grid="" className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {featuredProjects.map((project, i) => (
          <ProjectCard key={project.slug} project={project} index={i} />
        ))}
      </div>
      <ProjectHoverPreview />
    </>
  );

  return (
    <main>
      <EditorialHero />

      <HowIWorkDrum />

      <section className="lp-section pt-[100px] lg:pt-[180px]">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
          <RevealText as="h2" className="lp-section-label mb-0">
            Selected work: 100% shipped by Joel
          </RevealText>
          <Link
            href="/archive"
            className="text-xs uppercase tracking-[0.05em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
          >
            Full archive →
          </Link>
        </div>

        <ProjectViewSwitcher
          stage={stageSlot}
          grid={<ProjectCompactGrid projects={featuredProjects} />}
          index={<ProjectDenseIndex projects={featuredProjects} />}
        />
      </section>

      <Testimonials />

      {/* Post-testimonials CTA */}
      <section className="lp-section border-t border-dashed border-primary">
        <div className="text-center">
          <p className="lp-section-label">Your turn</p>
          <RevealText as="h2" className="lp-heading" style={{ marginBottom: "1.5rem" }}>
            Have a project<br />
            <em>in mind?</em>
          </RevealText>
          <p className="text-sm text-muted-foreground max-w-md mx-auto mb-8">
            Available for freelance WordPress and Next.js work. Tell me what you&apos;re building and I&apos;ll reply within 24 hours.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-6 py-3 bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              Start a conversation <ArrowRight size={14} />
            </a>
            <a
              href="/about"
              className="inline-flex items-center gap-2 px-6 py-3 border border-dotted border-border text-sm font-medium hover:bg-secondary transition-colors"
            >
              Read my story <ArrowRight size={14} />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
