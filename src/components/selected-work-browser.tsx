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
    <div className={`lp-card group flex flex-col justify-between ${spanClass}`}>
      <span className="lp-card-halftone" aria-hidden="true" />
      <span className="lp-card-burst" aria-hidden="true" />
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
          sizes="(max-width: 768px) 100vw, 33vw"
          priority={index === 0}
          fetchPriority={index === 0 ? "high" : undefined}
          {...(index >= 3 ? { loading: "lazy" } : {})}
          className="lp-card-image"
        />
        <span
          className="absolute top-3 left-3 z-10 pointer-events-none px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A]/90 text-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.12em]"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {cat.shortLabel}
        </span>
      </a>
      <div className="lp-card-body">
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="transition-colors">
            <h3 className="lp-card-title">{project.title}</h3>
          </a>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="lp-card-ext text-muted-foreground transition-all"
            aria-label={`Visit ${project.title}`}
          >
            <ExternalLink size={13} />
          </a>
        </div>
        <div className="flex flex-wrap gap-1.5 mb-2 text-[10px] text-muted-foreground">
          {project.cardTags.slice(0, 3).map((tag, i) => (
            <span key={tag}>
              {tag}
              {i < Math.min(project.cardTags.length, 3) - 1 && (
                <span className="ml-1.5 opacity-40">/</span>
              )}
            </span>
          ))}
        </div>
        <p className="text-[11px] text-primary mb-2 leading-relaxed">{project.cardResults}</p>
        <Link href={`/projects/${project.slug}`} className="lp-card-cta">
          View Case Study <ArrowUpRight size={13} className="lp-card-cta-arrow" aria-hidden="true" />
        </Link>
        {project.designer && (
          <p className="text-[9px] text-muted-foreground mt-2 pt-2 border-t border-dashed border-border">
            UI/UX -{" "}
            <a
              href={DESIGNER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-primary"
            >
              {DESIGNER.name}
            </a>
          </p>
        )}
      </div>
    </div>
  );
}

function FeaturedSpotlightCard({ project }: { project: SelectedWorkItem }) {
  const cat = getProjectCategoryMeta(project.projectCategory);
  return (
    <article className="lp-card group grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] items-stretch">
      <span className="lp-card-halftone" aria-hidden="true" />
      <span className="lp-card-burst" aria-hidden="true" />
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
          className="w-full h-full min-h-[240px] lg:min-h-[320px] aspect-[16/10] lg:aspect-auto object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <span
          className="absolute top-3 left-3 z-10 pointer-events-none px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A]/90 text-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.12em]"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {cat.shortLabel}
        </span>
      </a>
      <div className="lp-card-body flex flex-col justify-between gap-5 p-6 sm:p-8">
        <div>
          <p
            className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)] mb-1"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {project.industry} · {project.year}
          </p>
          <div className="flex items-start justify-between gap-3">
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
              <h3
                className="text-3xl sm:text-4xl font-normal uppercase tracking-[0.03em] leading-[1.05] text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors"
                style={{ fontFamily: "var(--font-manga-heading)" }}
              >
                {project.title}
              </h3>
            </a>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 text-muted-foreground transition-all mt-1"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={14} />
            </a>
          </div>
          <p className="text-sm text-[var(--muted-foreground)] mt-3 leading-relaxed">
            {project.cardDescription}
          </p>
          <p className="text-xs sm:text-sm font-medium text-[var(--primary)] mt-3 leading-relaxed">
            {project.cardResults}
          </p>
          <div className="flex flex-wrap gap-1.5 mt-4 text-[10px] text-muted-foreground">
            {project.cardTags.slice(0, 4).map((tag, i) => (
              <span key={tag}>
                {tag}
                {i < Math.min(project.cardTags.length, 4) - 1 && (
                  <span className="ml-1.5 opacity-40">/</span>
                )}
              </span>
            ))}
          </div>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dashed border-border">
          <Link href={`/projects/${project.slug}`} className="lp-card-cta !mt-0">
            View Case Study <ArrowUpRight size={14} className="lp-card-cta-arrow" aria-hidden="true" />
          </Link>
          <span
            className="text-[11px] uppercase tracking-[0.08em] text-muted-foreground tabular-nums"
            style={{ fontFamily: "var(--font-mono)" }}
          >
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
        { id: "stage", label: "STAGE" },
        { id: "wheel", label: "WHEEL" },
        { id: "index", label: "INDEX" },
      ]
    : [
        { id: "stage", label: "STAGE" },
        { id: "index", label: "INDEX" },
      ];

  const selectView = (next: ProjectViewMode) => {
    setView(next);
    if (next === "wheel") {
      window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
    }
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
      {/* Unified Controls Bar: Category Filter Chips + Stage/Wheel/Index Switcher */}
      <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 border-2 border-[var(--border)] text-[11px] font-bold uppercase tracking-[0.07em] cursor-pointer transition-all ${
                  active
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[3px_3px_0_var(--border)] -translate-x-px -translate-y-px"
                    : "bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-[var(--background)] shadow-[2px_2px_0_var(--border)]"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <span>{btn.label}</span>
                <span className="tabular-nums opacity-80">
                  ({String(counts[btn.id]).padStart(2, "0")})
                </span>
              </button>
            );
          })}

          <a
            href="#playable-lab"
            className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1 border-2 border-dashed border-[var(--border)]/60 bg-transparent text-[11px] font-bold uppercase tracking-[0.07em] text-[var(--muted-foreground)] hover:border-[var(--primary)] hover:text-[var(--primary)] transition-colors"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <span>R&amp;D Lab (01)</span>
            <ArrowDown size={12} aria-hidden="true" />
          </a>
        </div>

        <div
          role="tablist"
          aria-label="Project view"
          className="inline-flex self-start lg:self-auto items-center border border-dashed border-[var(--border)]/60 p-0.5 font-mono text-[11px] uppercase tracking-[0.06em]"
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
                className={`min-h-[34px] px-3 py-1 cursor-pointer transition-colors ${
                  active
                    ? "bg-[var(--secondary)] text-[var(--foreground)] font-medium"
                    : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Category context note when filtered */}
      {activeCategoryMeta && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 border-l-4 border-[var(--primary)] bg-[var(--card)] border-y border-r border-[var(--border)]/25">
          <p className="text-xs sm:text-sm text-[var(--muted-foreground)]">
            <span
              className="font-bold uppercase tracking-[0.08em] text-[var(--foreground)] mr-2"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {activeCategoryMeta.label}:
            </span>
            {activeCategoryMeta.description}
          </p>
          <button
            type="button"
            onClick={() => setCategory("all")}
            className="text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--primary)] underline decoration-dashed underline-offset-4 cursor-pointer"
            style={{ fontFamily: "var(--font-mono)" }}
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
            className="grid grid-cols-1 md:grid-cols-4 gap-8 lg:gap-10 px-2 py-4 overflow-x-clip"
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
          <div data-stage-grid="" className="px-2 py-4">
            <FeaturedSpotlightCard project={filtered[0]} />
          </div>
        ) : (
          <div
            data-stage-grid=""
            className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-10 px-2 py-4 overflow-x-clip"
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
              <div className="space-y-6 px-2 py-4">
                <p
                  className="text-xs uppercase tracking-[0.1em] text-[var(--muted-foreground)]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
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
        <div className="rpg-palette-surface relative overflow-hidden border-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221]">
          <div
            aria-hidden="true"
            className="halftone"
            style={{
              backgroundImage: "radial-gradient(rgba(250, 250, 248, 0.25) 1.25px, transparent 1.25px)",
              backgroundSize: "8px 8px",
              opacity: 0.22,
            }}
          />

          <div className="relative z-10 flex items-center justify-between gap-2 px-4 sm:px-6 py-2.5 bg-[#9A3221] text-[#FAFAF8] border-b-4 border-[#FAFAF8]">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="text-sm font-black tracking-[0.16em] whitespace-nowrap"
                style={{ fontFamily: "var(--font-manga-jp)" }}
              >
                実戦目録
              </span>
              <span
                className="hidden sm:inline text-xs uppercase tracking-[0.14em]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                // {activeCategoryMeta ? activeCategoryMeta.label.toUpperCase() : "TACTICAL INDEX"}
              </span>
            </div>
            <span
              className="px-2.5 py-0.5 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.1em] shrink-0 tabular-nums"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {String(filtered.length).padStart(2, "0")}{" "}
              {filtered.length === 1 ? "RECORD" : "RECORDS"}
            </span>
          </div>

          <div className="index-table-wrap relative z-10 p-4 sm:p-6">
            <div
              className="hidden md:grid md:grid-cols-[minmax(0,1.9fr)_minmax(0,1.15fr)_minmax(0,1.3fr)_56px_minmax(0,1.5fr)_24px] gap-4 pb-3 border-b-4 border-[#E06B56] text-xs font-black uppercase tracking-[0.12em] text-[#E06B56]"
              style={{ fontFamily: "var(--font-manga-jp)" }}
              aria-hidden="true"
            >
              <span>案件 Project</span>
              <span>分類 Category</span>
              <span>業界 Sector</span>
              <span>年 Year</span>
              <span>技術 Stack</span>
              <span className="text-right">→</span>
            </div>

            <ul data-index-rows="" className="mt-2">
              {filtered.map((cs) => {
                const cat = getProjectCategoryMeta(cs.projectCategory);
                return (
                  <li key={cs.slug}>
                    <Link
                      href={`/projects/${cs.slug}`}
                      data-index-row=""
                      data-preview={cs.cardImage}
                      className="group rpg-item-active rpg-index-row grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,1.9fr)_minmax(0,1.15fr)_minmax(0,1.3fr)_56px_minmax(0,1.5fr)_24px] items-center gap-x-4 gap-y-1 py-3.5 min-h-[48px] border-b-2 border-dashed border-[#FAFAF8]/20 transition-colors px-4 -mx-1 focus-visible:outline-2 focus-visible:outline-[#E06B56] focus-visible:outline-offset-[-2px]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      <span className="text-base font-bold uppercase tracking-[0.04em] text-[#FAFAF8] transition-colors">
                        {cs.title}
                      </span>
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#E06B56] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {cat.shortLabel}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.05em] text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                        {cs.industry}
                      </span>
                      <span
                        className="text-xs font-bold tabular-nums text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start transition-colors"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {cs.year}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#B0AFA9] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                        {cs.cardTags.slice(0, 3).join(" / ")}
                      </span>
                      <span
                        className="hidden md:inline-flex justify-self-end text-[#E06B56] group-hover:text-[#FAFAF8] group-focus-visible:text-[#FAFAF8] transition-colors"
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
