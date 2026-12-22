"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, LayoutGrid, List } from "lucide-react";
import {
  PROJECT_CATEGORIES,
  getProjectCategoryMeta,
  type ProjectCategoryId,
  type ProjectCategoryMeta,
} from "@/data/case-studies";
import { ProjectHoverPreview } from "@/components/project-hover-preview";

export type CatalogProject = {
  slug: string;
  featured: boolean;
  status: "Live" | "In Progress" | "Archived";
  category?: "client" | "lab";
  projectCategory: ProjectCategoryId;
  title: string;
  industry: string;
  date: string;
  year: string;
  duration: string;
  liveUrl: string;
  cardImage: string;
  cardWidth: number;
  cardHeight: number;
  cardDescription: string;
  cardResults: string;
  cardTags: string[];
  designer?: boolean;
};

type FilterValue = "all" | ProjectCategoryId;
type DisplayMode = "cards" | "index";

const DESIGNER = { name: "Mayowa Oduntan", url: "https://thisismayor.webflow.io/" };

const FILTER_OPTIONS: { id: FilterValue; label: string }[] = [
  { id: "all", label: "All Work" },
  ...PROJECT_CATEGORIES.map((c) => ({ id: c.id, label: c.shortLabel })),
];

function isValidFilter(value: string | null): value is FilterValue {
  if (!value) return false;
  return value === "all" || PROJECT_CATEGORIES.some((c) => c.id === value);
}

function StatusTag({ project }: { project: CatalogProject }) {
  if (project.category === "lab") {
    return (
      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#38e0ff] font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
        <span className="w-1.5 h-1.5 rounded-full bg-[#38e0ff]" aria-hidden="true" />
        R&amp;D Lab
      </span>
    );
  }
  if (!project.featured) {
    return (
      <span className="inline-flex items-center px-2 py-0.5 border-2 border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] font-mono text-[10px] font-bold uppercase tracking-[0.12em]">
        Archived
      </span>
    );
  }
  return null;
}

function ArchiveSpotlightCard({ project, priority }: { project: CatalogProject; priority?: boolean }) {
  const cat = getProjectCategoryMeta(project.projectCategory);
  return (
    <article className="lp-card group grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-stretch">
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="lp-card-media relative block overflow-hidden lg:border-b-0 lg:border-r lg:border-[var(--border)]"
      >
        <Image
          src={project.cardImage}
          alt={`${project.title} — ${project.cardDescription}`}
          width={project.cardWidth}
          height={project.cardHeight}
          sizes="(max-width: 1024px) 100vw, 55vw"
          priority={priority}
          className="w-full h-full min-h-[240px] lg:min-h-[340px] aspect-[16/10] lg:aspect-auto object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
        <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
          <span className="px-2.5 py-1 rounded-[2px] border border-[var(--border)] bg-[var(--background)]/92 backdrop-blur-sm text-[var(--foreground)] font-mono text-[10px] uppercase tracking-[0.1em]">
            {cat.shortLabel}
          </span>
          <StatusTag project={project} />
        </div>
      </a>

      <div className="lp-card-body flex flex-col justify-between gap-6 p-7 sm:p-9">
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted-foreground)] mb-1.5 tabular-nums">
                {project.industry} · {project.year}
              </p>
              <Link href={`/projects/${project.slug}`}>
                <h3 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.08] text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                  {project.title}
                </h3>
              </Link>
            </div>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 text-[var(--muted-foreground)] mt-1"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={15} />
            </a>
          </div>

          <p className="text-sm sm:text-[15px] text-[var(--muted-foreground)] leading-relaxed mt-3 max-w-[52ch]">
            {project.cardDescription}
          </p>

          <p className="text-sm font-medium text-[var(--primary)] mt-4 leading-relaxed">
            {project.cardResults}
          </p>

          <div className="flex flex-wrap gap-2 mt-5 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted-foreground)]">
            {project.cardTags.slice(0, 4).map((tag, i) => (
              <span key={tag}>
                {tag}
                {i < Math.min(project.cardTags.length, 4) - 1 && (
                  <span className="ml-2 opacity-40">/</span>
                )}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-5 border-t border-[var(--border)]">
          <Link href={`/projects/${project.slug}`} className="lp-card-cta !mt-0">
            View case study <ArrowUpRight size={14} className="lp-card-cta-arrow" aria-hidden="true" />
          </Link>
          {project.designer ? (
            <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
              Design:{" "}
              <a
                href={DESIGNER.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[var(--primary)]"
              >
                {DESIGNER.name}
              </a>
            </span>
          ) : (
            <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] tabular-nums">
              {project.duration}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

function ArchiveGridCard({ project, priority }: { project: CatalogProject; priority?: boolean }) {
  const cat = getProjectCategoryMeta(project.projectCategory);
  return (
    <article className="lp-card group flex flex-col justify-between">
      <div>
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="lp-card-media relative block overflow-hidden"
        >
          <Image
            src={project.cardImage}
            alt={`${project.title} — ${project.cardDescription}`}
            width={project.cardWidth}
            height={project.cardHeight}
            sizes="(max-width: 768px) 100vw, 50vw"
            priority={priority}
            className="lp-card-image"
          />
          <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
            <span className="px-2.5 py-1 rounded-[2px] border border-[var(--border)] bg-[var(--background)]/92 backdrop-blur-sm text-[var(--foreground)] font-mono text-[10px] uppercase tracking-[0.1em]">
              {cat.shortLabel}
            </span>
            <StatusTag project={project} />
          </div>
        </a>

        <div className="lp-card-body !pb-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <Link href={`/projects/${project.slug}`} className="min-w-0">
              <h3 className="lp-card-title leading-tight">{project.title}</h3>
            </Link>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 text-[var(--muted-foreground)] mt-1"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={14} />
            </a>
          </div>

          <p className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-3 tabular-nums">
            {project.industry} · {project.year}
          </p>

          <p className="text-sm text-[var(--muted-foreground)] leading-relaxed mb-2.5">
            {project.cardDescription}
          </p>

          <p className="text-xs font-medium text-[var(--primary)] leading-relaxed mb-4">
            {project.cardResults}
          </p>

          <div className="flex flex-wrap gap-1.5 font-mono text-[10px] text-[var(--muted-foreground)]">
            {project.cardTags.slice(0, 3).map((tag, i) => (
              <span key={tag}>
                {tag}
                {i < Math.min(project.cardTags.length, 3) - 1 && (
                  <span className="ml-1.5 opacity-40">/</span>
                )}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="px-7 pb-6 pt-4 mt-5 border-t border-[var(--border)]/70 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/projects/${project.slug}`} className="lp-card-cta !mt-0">
          View case study <ArrowUpRight size={13} className="lp-card-cta-arrow" aria-hidden="true" />
        </Link>
        {project.designer && (
          <span className="font-mono text-[10px] text-[var(--muted-foreground)]">
            Design:{" "}
            <a
              href={DESIGNER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--primary)]"
            >
              {DESIGNER.name}
            </a>
          </span>
        )}
      </div>
    </article>
  );
}

function CategorySection({
  meta,
  items,
  isFirstSection,
}: {
  meta: ProjectCategoryMeta;
  items: CatalogProject[];
  isFirstSection: boolean;
}) {
  if (items.length === 0) return null;

  const hasSpotlight = items.length === 1 || items.length % 2 === 1;
  const spotlightItem = hasSpotlight ? items[0] : null;
  const gridItems = hasSpotlight ? items.slice(1) : items;

  return (
    <section
      id={`category-${meta.id}`}
      aria-labelledby={`heading-${meta.id}`}
      className="scroll-mt-24 space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b-4 border-[var(--border)]">
        <div>
          <h2
            id={`heading-${meta.id}`}
            className="text-3xl sm:text-5xl font-normal uppercase tracking-[0.025em] leading-none text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-manga-heading)" }}
          >
            {meta.label}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
            {meta.description}
          </p>
        </div>

        <span className="self-start sm:self-end shrink-0 px-3 py-1 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#FAFAF8] font-mono text-xs font-bold uppercase tracking-[0.1em] tabular-nums shadow-[3px_3px_0_var(--primary)]">
          {String(items.length).padStart(2, "0")} {items.length === 1 ? "project" : "projects"}
        </span>
      </div>

      {spotlightItem && (
        <ArchiveSpotlightCard project={spotlightItem} priority={isFirstSection} />
      )}

      {gridItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8">
          {gridItems.map((project, idx) => (
            <ArchiveGridCard
              key={project.slug}
              project={project}
              priority={isFirstSection && !spotlightItem && idx === 0}
            />
          ))}
        </div>
      )}
    </section>
  );
}

export function ArchiveCatalog({ projects }: { projects: CatalogProject[] }) {
  const [filter, setFilter] = useState<FilterValue>("all");
  const [mode, setMode] = useState<DisplayMode>("cards");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get("category");
      if (isValidFilter(q)) setFilter(q);
    } catch {
      // Ignore URL parsing errors
    }
  }, []);

  const counts = useMemo(() => {
    const map: Record<FilterValue, number> = {
      all: projects.length,
      corporate: 0,
      "brands-studios": 0,
      ecommerce: 0,
      lab: 0,
    };
    for (const p of projects) {
      map[p.projectCategory] = (map[p.projectCategory] ?? 0) + 1;
    }
    return map;
  }, [projects]);

  const filteredProjects = useMemo(
    () => (filter === "all" ? projects : projects.filter((p) => p.projectCategory === filter)),
    [projects, filter]
  );

  const visibleCategories = useMemo(
    () => (filter === "all" ? PROJECT_CATEGORIES : PROJECT_CATEGORIES.filter((c) => c.id === filter)),
    [filter]
  );

  const selectFilter = (next: FilterValue) => {
    setFilter(next);
    try {
      const url = new URL(window.location.href);
      if (next === "all") {
        url.searchParams.delete("category");
      } else {
        url.searchParams.set("category", next);
      }
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch {
      // Ignore history API errors
    }
  };

  const handleFilterKeyDown = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    let nextIdx: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIdx = (idx + 1) % FILTER_OPTIONS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIdx = (idx - 1 + FILTER_OPTIONS.length) % FILTER_OPTIONS.length;
    } else if (e.key === "Home") {
      nextIdx = 0;
    } else if (e.key === "End") {
      nextIdx = FILTER_OPTIONS.length - 1;
    }
    if (nextIdx === null) return;
    e.preventDefault();
    selectFilter(FILTER_OPTIONS[nextIdx].id);
    tabRefs.current[nextIdx]?.focus();
  };

  return (
    <div className="space-y-12 lg:space-y-16">
      {/* Control Rail */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[var(--border)]">
        <div
          role="tablist"
          aria-label="Filter projects by category"
          className="flex flex-wrap items-center gap-2"
        >
          {FILTER_OPTIONS.map((opt, idx) => {
            const active = filter === opt.id;
            return (
              <button
                key={opt.id}
                ref={(el) => {
                  tabRefs.current[idx] = el;
                }}
                type="button"
                role="tab"
                aria-selected={active}
                tabIndex={active ? 0 : -1}
                onClick={() => selectFilter(opt.id)}
                onKeyDown={(e) => handleFilterKeyDown(e, idx)}
                className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 border-[3px] border-[var(--border)] font-mono text-[11px] font-bold uppercase tracking-[0.07em] cursor-pointer transition-all ${
                  active
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[4px_4px_0_var(--border)] -translate-x-px -translate-y-px"
                    : "bg-[var(--card)] text-[var(--foreground)] shadow-[3px_3px_0_var(--border)] hover:bg-[var(--foreground)] hover:text-[var(--background)]"
                }`}
              >
                <span>{opt.label}</span>
                <span className="font-mono text-[10px] tabular-nums opacity-70">
                  {String(counts[opt.id]).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Display mode"
          className="inline-flex self-start lg:self-auto items-center border-[3px] border-[var(--border)] bg-[var(--card)] shadow-[3px_3px_0_var(--border)] p-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.07em]"
        >
          <button
            type="button"
            aria-pressed={mode === "cards"}
            onClick={() => setMode("cards")}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 cursor-pointer transition-colors ${
              mode === "cards"
                ? "bg-[#0A0A0A] text-[#FAFAF8]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <LayoutGrid size={13} aria-hidden="true" />
            <span>Cards</span>
          </button>
          <button
            type="button"
            aria-pressed={mode === "index"}
            onClick={() => setMode("index")}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 cursor-pointer transition-colors ${
              mode === "index"
                ? "bg-[#0A0A0A] text-[#FAFAF8]"
                : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            }`}
          >
            <List size={13} aria-hidden="true" />
            <span>Index</span>
          </button>
        </div>
      </div>

      {/* Cards View */}
      <div hidden={mode !== "cards"} className="space-y-16 lg:space-y-20">
        {visibleCategories.map((cat, idx) => {
          const items = filteredProjects.filter((p) => p.projectCategory === cat.id);
          return (
            <CategorySection
              key={cat.id}
              meta={cat}
              items={items}
              isFirstSection={idx === 0}
            />
          );
        })}
      </div>

      {/* Index View (kept mounted for hover preview binding) */}
      <div hidden={mode !== "index"} className="project-view-panel">
        <div className="relative overflow-hidden border-4 border-[var(--border)] bg-[var(--obsidian)] text-[var(--obsidian-ink)] shadow-[8px_8px_0_var(--primary)]">
          <div className="halftone-dark" aria-hidden="true" />
          <div className="relative z-10 flex items-center justify-between gap-2 px-5 sm:px-7 py-3 bg-[var(--primary)] text-[var(--primary-foreground)] border-b-4 border-[var(--obsidian-rule)]">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
              {filter === "all" ? "Complete Archive" : getProjectCategoryMeta(filter).label}
            </span>
            <span className="px-2.5 py-0.5 bg-[#0A0A0A] border-2 border-[var(--obsidian-rule)] font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--obsidian-ink)] tabular-nums">
              {String(filteredProjects.length).padStart(2, "0")}{" "}
              {filteredProjects.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          <div className="index-table-wrap relative z-10 p-4 sm:p-7">
            <div
              className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.25fr)_minmax(0,1.35fr)_56px_minmax(0,1.5fr)_24px] gap-4 pb-3 border-b border-[var(--obsidian-rule)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]"
              aria-hidden="true"
            >
              <span>Project</span>
              <span>Category</span>
              <span>Sector</span>
              <span>Year</span>
              <span>Stack</span>
              <span className="text-right">→</span>
            </div>

            <ul data-index-rows="" className="mt-1">
              {filteredProjects.map((cs) => {
                const cat = getProjectCategoryMeta(cs.projectCategory);
                return (
                  <li key={cs.slug}>
                    <Link
                      href={`/projects/${cs.slug}`}
                      data-index-row=""
                      data-archive-row="true"
                      data-preview={cs.cardImage}
                      className="group editorial-row-link grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.25fr)_minmax(0,1.35fr)_56px_minmax(0,1.5fr)_24px] items-center gap-x-4 gap-y-1 py-4 min-h-[52px] border-b border-[var(--obsidian-rule)] px-3 -mx-3 rounded-[2px]"
                    >
                      <span className="text-base uppercase tracking-[0.03em] text-[var(--obsidian-ink)] group-hover:text-[#FAFAF8] transition-colors flex flex-wrap items-center gap-2" style={{ fontFamily: "var(--font-manga-heading)" }}>
                        <span>{cs.title}</span>
                        {cs.category === "lab" ? (
                          <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--obsidian-accent)]">
                            Lab
                          </span>
                        ) : (
                          !cs.featured && (
                            <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--obsidian-muted)]">
                              Archived
                            </span>
                          )
                        )}
                      </span>
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--obsidian-accent)] col-span-2 md:col-span-1">
                        {cat.shortLabel}
                      </span>
                      <span className="text-xs text-[var(--obsidian-muted)] group-hover:text-[var(--obsidian-ink)] col-span-2 md:col-span-1 transition-colors">
                        {cs.industry}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[var(--obsidian-muted)] row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start">
                        {cs.year}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--obsidian-muted)] col-span-2 md:col-span-1">
                        {cs.cardTags.slice(0, 3).join(" / ")}
                      </span>
                      <span
                        className="hidden md:inline-flex justify-self-end text-[var(--obsidian-muted)] group-hover:text-[var(--obsidian-accent)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                        aria-hidden="true"
                      >
                        <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <ProjectHoverPreview />
    </div>
  );
}
