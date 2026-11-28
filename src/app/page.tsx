import Image from "next/image";
import Link from "next/link";
import { EditorialHero } from "@/components/editorial-hero";
import { Testimonials } from "@/components/testimonials";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";
import { getFeaturedCaseStudies, type CaseStudy } from "@/data/case-studies";
import { ArrowUpRight, ExternalLink, ArrowRight } from "lucide-react";

const DESIGNER = { name: "Mayowa Oduntan", url: "https://thisismayor.webflow.io/" };

function ProjectCard({ project, index }: { project: CaseStudy; index: number }) {
  const cardContent = (
    <>
      <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="block overflow-hidden">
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

export default function Page() {
  const featuredProjects = getFeaturedCaseStudies();

  return (
    <main>
      <EditorialHero />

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

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {featuredProjects.map((project, i) => (
            <ProjectCard key={project.slug} project={project} index={i} />
          ))}
        </div>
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
