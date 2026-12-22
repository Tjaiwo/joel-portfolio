"use client";

import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, ExternalLink } from "lucide-react";
import {
  PROJECT_CATEGORIES,
  getProjectCategoryMeta,
  type ProjectCategoryId,
} from "@/data/case-studies";
import { ProjectWheel, type WheelProject } from "@/components/project-wheel";
import type { ProjectViewMode } from "@/components/project-view-switcher";

export type SelectedWorkItem = {
  slug: string;
  projectCategory: ProjectCategoryId;
  title: string;
  industry: string;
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

type FeaturedFilter = "all" | Exclude<ProjectCategoryId, "lab">;

const STORAGE_KEY = "ja:project-view";
const DESIGNER = { name: "Mayowa Oduntan", url: "https://thisismayor.webflow.io/" };

const FEATURED_CATEGORIES = PROJECT_CATEGORIES.filter(
  (c): c is typeof c & { id: Exclude<ProjectCategoryId, "lab"> } => c.id !== "lab"
);

const MOSAIC_SPANS = [
  "md:col-span-2",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-2",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-1",
  "md:col-span-2",
] as const;

function checkWheelAvailable(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia("(hover: none)").matches) return false;
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  if (window.innerWidth < 768) return false;
  return true;
}

function FeaturedCard({
  project,
  index,
  spanClass,
}: {
  project: SelectedWorkItem;
  index: number;
  spanClass: string;
}) {
  const cat = getProjectCategoryMeta(project.projectCategory);
  return (
    <article className={`lp-card group flex flex-col justify-between ${spanClass}`}>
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
          sizes="(max-width: 768px) 100vw, 40vw"
          priority={index === 0}
          fetchPriority={index === 0 ? "high" : undefined}
          {...(index >= 3 ? { loading: "lazy" } : {})}
          className="lp-card-image"
        />
        <span className="absolute top-3 left-3 z-10 pointer-events-none px-2 py-0.5 bg-[#0A0A0A] border-2 border-[var(--border)] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAFAF8]">
          {cat.shortLabel}
        </span>
      </a>
      <div className="lp-card-body flex flex-1 flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1.5">
            <Link href={`/projects/${project.slug}`} className="min-w-0">
              <h3 className="lp-card-title">{project.title}</h3>
            </Link>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext text-[var(--muted-foreground)] shrink-0 mt-1.5"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={14} />
            </a>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mb-3 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--muted-foreground)]">
            <span className="tabular-nums">{project.year}</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>{project.cardTags.slice(0, 2).join(" / ")}</span>
          </div>
          <p className="text-[13px] text-[var(--muted-foreground)] leading-relaxed">
            {project.cardResults}
          </p>
        </div>

        <div className="mt-5 pt-4 border-t border-[var(--border)]/70 flex flex-wrap items-center justify-between gap-2">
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
      </div>
    </article>
  );
}

function FeaturedSpotlightCard({ project }: { project: SelectedWorkItem }) {
  const cat = getProjectCategoryMeta(project.projectCategory);
  return (
    <article className="lp-card group grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-stretch">
      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="lp-card-media relative block overflow-hidden lg:border-b-0 lg:border-r-4 lg:border-[var(--border)]"
      >
        <Image
          src={project.cardImage}
          alt={`${project.title} — ${project.cardDescription}`}
          width={project.cardWidth}
          height={project.cardHeight}
          sizes="(max-width: 1024px) 100vw, 55vw"
          className="w-full h-full min-h-[240px] lg:min-h-[340px] aspect-[16/10] lg:aspect-auto object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <span className="absolute top-3 left-3 z-10 pointer-events-none px-2 py-0.5 bg-[#0A0A0A] border-2 border-[var(--border)] font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#FAFAF8]">
          {cat.shortLabel}
        </span>
      </a>
      <div className="lp-card-body flex flex-col justify-between gap-6 p-7 sm:p-9">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--muted-foreground)] mb-2 tabular-nums">
            {project.industry} · {project.year}
          </p>
          <div className="flex items-start justify-between gap-3">
            <Link href={`/projects/${project.slug}`}>
              <h3 className="font-serif text-3xl sm:text-4xl font-normal tracking-[-0.025em] leading-[1.08] text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors">
                {project.title}
              </h3>
            </Link>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 text-[var(--muted-foreground)] mt-1.5"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={15} />
            </a>
          </div>
          <p className="text-sm sm:text-[15px] text-[var(--muted-foreground)] mt-4 leading-relaxed">
            {project.cardDescription}
          </p>
          <p className="text-sm font-medium text-[var(--primary)] mt-3.5 leading-relaxed">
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
          <span className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] tabular-nums">
            {project.duration}
          </span>
        </div>
      </div>
    </article>
  );
}

export function SelectedWorkBrowser({ projects }: { projects: SelectedWorkItem[] }) {
  const [view, setView] = useState<ProjectViewMode>("stage");
  const [category, setCategory] = useState<FeaturedFilter>("all");
  const [wheelAvailable, setWheelAvailable] = useState(false);
  const viewTabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    const syncAvailability = (isInitial: boolean) => {
      const available = checkWheelAvailable();
      setWheelAvailable(available);

      if (isInitial) {
        try {
          const saved = window.localStorage.getItem(STORAGE_KEY);
          if (saved === "grid") {
            const migrated: ProjectViewMode = available ? "wheel" : "stage";
            window.localStorage.setItem(STORAGE_KEY, migrated);
            setView(migrated);
          } else if (saved === "wheel") {
            if (available) {
              setView("wheel");
            } else {
              window.localStorage.setItem(STORAGE_KEY, "stage");
              setView("stage");
            }
          } else if (saved === "stage" || saved === "index") {
            setView(saved);
          }
        } catch {
          // Ignore storage access errors
        }
        return;
      }

      if (!available) {
        setView((cur) => {
          if (cur !== "wheel") return cur;
          try {
            window.localStorage.setItem(STORAGE_KEY, "stage");
          } catch {
            // Ignore storage write errors
          }
          return "stage";
        });
      }
    };

    syncAvailability(true);

    let resizeTimer: number | null = null;
    const handleResize = () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        syncAvailability(false);
      }, 200);
    };

    const handleMediaChange = () => syncAvailability(false);

    window.addEventListener("resize", handleResize);
    const mqMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mqHover = window.matchMedia("(hover: none)");
    const mqPointer = window.matchMedia("(pointer: coarse)");
    mqMotion.addEventListener("change", handleMediaChange);
    mqHover.addEventListener("change", handleMediaChange);
    mqPointer.addEventListener("change", handleMediaChange);

    return () => {
      window.removeEventListener("resize", handleResize);
      mqMotion.removeEventListener("change", handleMediaChange);
      mqHover.removeEventListener("change", handleMediaChange);
      mqPointer.removeEventListener("change", handleMediaChange);
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
    };
  }, []);

  const counts = useMemo(() => {
    const map: Record<FeaturedFilter, number> = {
      all: projects.length,
      corporate: 0,
      "brands-studios": 0,
      ecommerce: 0,
    };
    for (const p of projects) {
      if (p.projectCategory !== "lab") {
        map[p.projectCategory] = (map[p.projectCategory] ?? 0) + 1;
      }
    }
    return map;
  }, [projects]);

  const filtered = useMemo(
    () => (category === "all" ? projects : projects.filter((p) => p.projectCategory === category)),
    [projects, category]
  );

  const wheelData: WheelProject[] = useMemo(
    () =>
      filtered.map((project) => ({
        slug: project.slug,
        title: project.title,
        industry: project.industry,
        year: project.year,
        cardImage: project.cardImage,
        cardWidth: project.cardWidth,
        cardHeight: project.cardHeight,
      })),
    [filtered]
  );

  const visibleTabs: { id: ProjectViewMode; label: string }[] = wheelAvailable
    ? [
        { id: "stage", label: "Stage" },
        { id: "wheel", label: "Wheel" },
        { id: "index", label: "Index" },
      ]
    : [
        { id: "stage", label: "Stage" },
        { id: "index", label: "Index" },
      ];

  const selectView = (next: ProjectViewMode) => {
    setView(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  const handleViewKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % visibleTabs.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (currentIndex + visibleTabs.length - 1) % visibleTabs.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = visibleTabs.length - 1;
    }
    if (nextIndex === null) return;
    e.preventDefault();
    selectView(visibleTabs[nextIndex].id);
    viewTabRefs.current[nextIndex]?.focus();
  };

  const filterButtons: { id: FeaturedFilter; label: string }[] = [
    { id: "all", label: "All" },
    ...FEATURED_CATEGORIES.map((c) => ({ id: c.id, label: c.shortLabel })),
  ];

  const activeCategoryMeta = category === "all" ? null : getProjectCategoryMeta(category);

  return (
    <div className="project-view-switcher">
      {/* Controls Rail: Category Filters + View Switcher */}
      <div className="mb-8 pb-5 border-b border-[var(--border)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div
          role="group"
          aria-label="Filter featured work by category"
          className="flex flex-wrap items-center gap-2"
        >
          {filterButtons.map((btn) => {
            const active = category === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(btn.id)}
                className={`inline-flex items-center gap-2 min-h-[38px] px-3.5 py-1.5 border-[3px] border-[var(--border)] font-mono text-[11px] font-bold uppercase tracking-[0.07em] cursor-pointer transition-all ${
                  active
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[4px_4px_0_var(--border)] -translate-x-px -translate-y-px"
                    : "bg-[var(--card)] text-[var(--foreground)] shadow-[3px_3px_0_var(--border)] hover:bg-[var(--foreground)] hover:text-[var(--background)]"
                }`}
              >
                <span>{btn.label}</span>
                <span className="font-mono text-[10px] tabular-nums opacity-70">
                  {String(counts[btn.id]).padStart(2, "0")}
                </span>
              </button>
            );
          })}

          <a
            href="#playable-lab"
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 border-2 border-dashed border-[var(--border)] bg-transparent font-mono text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
          >
            <span>R&amp;D Lab</span>
            <span className="font-mono text-[10px] tabular-nums opacity-70">03</span>
            <ArrowDown size={12} aria-hidden="true" />
          </a>
        </div>

        <div
          role="tablist"
          aria-label="Project view"
          className="inline-flex self-start lg:self-auto items-center border-[3px] border-[var(--border)] bg-[var(--card)] shadow-[3px_3px_0_var(--border)] p-0.5 font-mono text-[11px] font-bold uppercase tracking-[0.07em]"
        >
          {visibleTabs.map((tab, i) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  viewTabRefs.current[i] = el;
                }}
                id={`project-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`project-panel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => selectView(tab.id)}
                onKeyDown={(e) => handleViewKeyDown(e, i)}
                className={`min-h-[34px] px-3.5 py-1 cursor-pointer transition-colors ${
                  active
                    ? "bg-[#0A0A0A] text-[#FAFAF8]"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Category Note */}
      {activeCategoryMeta && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--border)]/60">
          <p className="text-sm text-[var(--muted-foreground)]">
            <span className="font-medium text-[var(--foreground)] mr-2">
              {activeCategoryMeta.label} —
            </span>
            {activeCategoryMeta.description}
          </p>
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--primary)] underline underline-offset-4 cursor-pointer"
          >
            Reset filter
          </button>
        </div>
      )}

      {/* STAGE Panel */}
      <div
        id="project-panel-stage"
        role="tabpanel"
        aria-labelledby="project-tab-stage"
        tabIndex={view === "stage" ? 0 : undefined}
        hidden={view !== "stage"}
        className="project-view-panel"
      >
        {category === "all" ? (
          <div
            data-stage-grid=""
            className="grid grid-cols-1 md:grid-cols-4 gap-7 lg:gap-8 overflow-x-clip"
          >
            {filtered.map((project, i) => (
              <FeaturedCard
                key={project.slug}
                project={project}
                index={i}
                spanClass={MOSAIC_SPANS[i] ?? "md:col-span-2"}
              />
            ))}
          </div>
        ) : filtered.length === 1 ? (
          <div data-stage-grid="">
            <FeaturedSpotlightCard project={filtered[0]} />
          </div>
        ) : (
          <div
            data-stage-grid=""
            className="grid grid-cols-1 md:grid-cols-2 gap-7 lg:gap-8 overflow-x-clip"
          >
            {filtered.map((project, i) => (
              <FeaturedCard
                key={project.slug}
                project={project}
                index={i}
                spanClass=""
              />
            ))}
          </div>
        )}
      </div>

      {/* WHEEL Panel */}
      {wheelAvailable && (
        <div
          id="project-panel-wheel"
          role="tabpanel"
          aria-labelledby="project-tab-wheel"
          hidden={view !== "wheel"}
          className="project-view-panel"
        >
          {view === "wheel" ? (
            filtered.length >= 3 ? (
              <ProjectWheel key={category} projects={wheelData} />
            ) : (
              <div className="space-y-6">
                <p className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
                  Showing card view — wheel requires at least 3 projects.
                </p>
                {filtered.length === 1 ? (
                  <FeaturedSpotlightCard project={filtered[0]} />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {filtered.map((project, i) => (
                      <FeaturedCard key={project.slug} project={project} index={i} spanClass="" />
                    ))}
                  </div>
                )}
              </div>
            )
          ) : null}
        </div>
      )}

      {/* INDEX Panel (kept mounted so ProjectHoverPreview stays bound) */}
      <div
        id="project-panel-index"
        role="tabpanel"
        aria-labelledby="project-tab-index"
        tabIndex={view === "index" ? 0 : undefined}
        hidden={view !== "index"}
        className="project-view-panel"
      >
        <div className="relative overflow-hidden border-4 border-[var(--border)] bg-[var(--obsidian)] text-[var(--obsidian-ink)] shadow-[8px_8px_0_var(--primary)]">
          <div className="halftone-dark" aria-hidden="true" />
          <div className="relative z-10 flex items-center justify-between gap-2 px-5 sm:px-7 py-3 bg-[var(--primary)] text-[var(--primary-foreground)] border-b-4 border-[var(--obsidian-rule)]">
            <span className="font-mono text-xs font-bold uppercase tracking-[0.14em]">
              {activeCategoryMeta ? activeCategoryMeta.label : "Project Index"}
            </span>
            <span className="px-2.5 py-0.5 bg-[#0A0A0A] border-2 border-[var(--obsidian-rule)] font-mono text-[11px] font-bold uppercase tracking-[0.1em] text-[var(--obsidian-ink)] tabular-nums">
              {String(filtered.length).padStart(2, "0")}{" "}
              {filtered.length === 1 ? "entry" : "entries"}
            </span>
          </div>

          <div className="index-table-wrap relative z-10 p-4 sm:p-7">
            <div
              className="hidden md:grid md:grid-cols-[minmax(0,1.9fr)_minmax(0,1.15fr)_minmax(0,1.3fr)_56px_minmax(0,1.5fr)_24px] gap-4 pb-3 border-b border-[var(--obsidian-rule)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]"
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
              {filtered.map((cs) => {
                const cat = getProjectCategoryMeta(cs.projectCategory);
                return (
                  <li key={cs.slug}>
                    <Link
                      href={`/projects/${cs.slug}`}
                      data-index-row=""
                      data-preview={cs.cardImage}
                      className="group editorial-row-link grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,1.9fr)_minmax(0,1.15fr)_minmax(0,1.3fr)_56px_minmax(0,1.5fr)_24px] items-center gap-x-4 gap-y-1 py-4 min-h-[52px] border-b border-[var(--obsidian-rule)] px-3 -mx-3 rounded-[2px]"
                    >
                      <span className="text-base uppercase tracking-[0.03em] text-[var(--obsidian-ink)] group-hover:text-[#FAFAF8] transition-colors" style={{ fontFamily: "var(--font-manga-heading)" }}>
                        {cs.title}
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
    </div>
  );
}
