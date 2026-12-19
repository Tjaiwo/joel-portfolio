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

function StatusStamp({ project }: { project: CatalogProject }) {
  if (project.category === "lab") {
    return (
      <span
        className="inline-flex items-center gap-1.5 px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#38e0ff] text-[10px] font-bold uppercase tracking-[0.12em]"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#38e0ff]" aria-hidden="true" />
        Live Lab
      </span>
    );
  }
  if (!project.featured) {
    return (
      <span
        className="inline-flex items-center px-2 py-0.5 border-2 border-[var(--border)] bg-[var(--background)] text-[var(--muted-foreground)] text-[10px] font-bold uppercase tracking-[0.12em]"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        Archived
      </span>
    );
  }
  return (
    <span
      className="inline-flex items-center px-2 py-0.5 border-2 border-[var(--border)] bg-[var(--primary)] text-[var(--primary-foreground)] text-[10px] font-bold uppercase tracking-[0.12em]"
      style={{ fontFamily: "var(--font-mono)" }}
    >
      Featured
    </span>
  );
}

function ArchiveSpotlightCard({ project, priority }: { project: CatalogProject; priority?: boolean }) {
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
          priority={priority}
          className="w-full h-full min-h-[240px] lg:min-h-[340px] aspect-[16/10] lg:aspect-auto object-cover object-top transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
          <span
            className="px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.12em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {cat.shortLabel}
          </span>
          <StatusStamp project={project} />
        </div>
      </a>

      <div className="lp-card-body flex flex-col justify-between gap-5 p-6 sm:p-8">
        <div>
          <div className="flex items-start justify-between gap-3 mb-2">
            <div>
              <p
                className="text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--muted-foreground)] mb-1"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {project.industry} · {project.year}
              </p>
              <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                <h3 className="text-3xl sm:text-4xl font-normal uppercase tracking-[0.03em] leading-[1.05] text-[var(--foreground)] group-hover:text-[var(--primary)] transition-colors" style={{ fontFamily: "var(--font-manga-heading)" }}>
                  {project.title}
                </h3>
              </a>
            </div>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 p-1.5 border-2 border-[var(--border)] bg-[var(--background)] text-[var(--foreground)]"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={14} />
            </a>
          </div>

          <p className="text-sm sm:text-base text-[var(--muted-foreground)] leading-relaxed mt-3 max-w-[52ch]">
            {project.cardDescription}
          </p>

          <p className="text-xs sm:text-sm font-medium text-[var(--primary)] mt-4 leading-relaxed">
            {project.cardResults}
          </p>

          <div
            className="flex flex-wrap gap-2 mt-4 text-[10px] font-bold uppercase tracking-[0.08em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {project.cardTags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="px-2 py-1 border border-dashed border-[var(--border)]/50 bg-[var(--background)] text-[var(--foreground)]"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-dashed border-[var(--border)]/40">
          <Link href={`/projects/${project.slug}`} className="lp-card-cta !mt-0">
            View Case Study <ArrowUpRight size={14} className="lp-card-cta-arrow" aria-hidden="true" />
          </Link>
          {project.designer ? (
            <p className="text-[10px] text-[var(--muted-foreground)]" style={{ fontFamily: "var(--font-mono)" }}>
              UI/UX —{" "}
              <a
                href={DESIGNER.url}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[var(--primary)]"
              >
                {DESIGNER.name}
              </a>
            </p>
          ) : (
            <span className="text-[11px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] tabular-nums" style={{ fontFamily: "var(--font-mono)" }}>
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
      <span className="lp-card-halftone" aria-hidden="true" />
      <span className="lp-card-burst" aria-hidden="true" />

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
          <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-1.5 pointer-events-none">
            <span
              className="px-2 py-0.5 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.12em]"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {cat.shortLabel}
            </span>
            <StatusStamp project={project} />
          </div>
        </a>

        <div className="lp-card-body !pb-0">
          <div className="flex items-start justify-between gap-2 mb-1">
            <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="min-w-0">
              <h3 className="lp-card-title leading-tight">{project.title}</h3>
            </a>
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="lp-card-ext shrink-0 text-[var(--muted-foreground)] transition-all mt-1"
              aria-label={`Visit ${project.title}`}
            >
              <ExternalLink size={13} />
            </a>
          </div>

          <p
            className="text-[10px] uppercase tracking-[0.08em] text-[var(--muted-foreground)] mb-2 tabular-nums"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {project.industry} · {project.year}
          </p>

          <p className="text-xs text-[var(--muted-foreground)] leading-relaxed mb-2">
            {project.cardDescription}
          </p>

          <p className="text-[11px] font-medium text-[var(--primary)] leading-relaxed mb-3">
            {project.cardResults}
          </p>

          <div
            className="flex flex-wrap gap-1.5 text-[10px] text-[var(--muted-foreground)]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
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

      <div className="relative z-10 px-6 pb-5 pt-3 mt-4 border-t border-dashed border-[var(--border)]/35 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/projects/${project.slug}`} className="lp-card-cta !mt-0">
          View Case Study <ArrowUpRight size={13} className="lp-card-cta-arrow" aria-hidden="true" />
        </Link>
        {project.designer && (
          <p className="text-[9px] text-[var(--muted-foreground)]" style={{ fontFamily: "var(--font-mono)" }}>
            UI/UX —{" "}
            <a
              href={DESIGNER.url}
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-[var(--primary)]"
            >
              {DESIGNER.name}
            </a>
          </p>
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

  // Give single-item categories or odd 5-item categories a full-width lead spotlight
  // so every row resolves cleanly without orphan empty grid slots.
  const hasSpotlight = items.length === 1 || items.length % 2 === 1;
  const spotlightItem = hasSpotlight ? items[0] : null;
  const gridItems = hasSpotlight ? items.slice(1) : items;

  return (
    <section
      id={`category-${meta.id}`}
      aria-labelledby={`heading-${meta.id}`}
      className="scroll-mt-24 space-y-6 lg:space-y-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b-4 border-[var(--border)]">
        <div>
          <p
            className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--primary)] mb-1"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            CH.{meta.code} // CATEGORY
          </p>
          <h2
            id={`heading-${meta.id}`}
            className="text-3xl sm:text-4xl lg:text-5xl font-normal uppercase tracking-[0.03em] leading-none text-[var(--foreground)]"
            style={{ fontFamily: "var(--font-manga-heading)" }}
          >
            {meta.label}
          </h2>
          <p className="mt-2 text-sm text-[var(--muted-foreground)] max-w-2xl leading-relaxed">
            {meta.description}
          </p>
        </div>

        <span
          className="self-start sm:self-end shrink-0 px-3 py-1 border-2 border-[var(--border)] bg-[#0A0A0A] text-[#FAFAF8] text-xs font-bold uppercase tracking-[0.1em] tabular-nums shadow-[3px_3px_0_var(--primary)]"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          {String(items.length).padStart(2, "0")} {items.length === 1 ? "PROJECT" : "PROJECTS"}
        </span>
      </div>

      {spotlightItem && (
        <ArchiveSpotlightCard project={spotlightItem} priority={isFirstSection} />
      )}

      {gridItems.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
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
      {/* Control Rail: Category filter pills + Cards/Index mode switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-dashed border-[var(--border)]/50">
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
                className={`inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 border-[3px] border-[var(--border)] text-xs font-bold uppercase tracking-[0.08em] cursor-pointer transition-all ${
                  active
                    ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-[4px_4px_0_var(--border)] -translate-x-px -translate-y-px"
                    : "bg-[var(--card)] text-[var(--foreground)] hover:bg-[var(--foreground)] hover:text-[var(--background)] shadow-[3px_3px_0_var(--border)]"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                <span>{opt.label}</span>
                <span
                  className={`px-1.5 py-0.5 text-[10px] tabular-nums leading-none border ${
                    active
                      ? "border-[var(--primary-foreground)]/40 bg-[#0A0A0A]/25"
                      : "border-current/30 opacity-80"
                  }`}
                >
                  {String(counts[opt.id]).padStart(2, "0")}
                </span>
              </button>
            );
          })}
        </div>

        <div
          role="group"
          aria-label="Display mode"
          className="inline-flex self-start lg:self-auto items-center border-[3px] border-[var(--border)] bg-[var(--card)] shadow-[3px_3px_0_var(--border)] p-0.5"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <button
            type="button"
            aria-pressed={mode === "cards"}
            onClick={() => setMode("cards")}
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer transition-colors ${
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
            className={`inline-flex items-center gap-1.5 min-h-[34px] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em] cursor-pointer transition-colors ${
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

      {/* Cards Mode: Grouped Editorial Chapters */}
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

      {/* Index Mode: Dark Tactical Directory (kept mounted so ProjectHoverPreview stays bound) */}
      <div hidden={mode !== "index"} className="project-view-panel">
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
                全記録目録
              </span>
              <span
                className="hidden sm:inline text-xs uppercase tracking-[0.14em]"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                // {filter === "all" ? "COMPLETE ARCHIVE" : getProjectCategoryMeta(filter).label.toUpperCase()}
              </span>
            </div>
            <span
              className="px-2.5 py-0.5 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-[11px] font-bold uppercase tracking-[0.1em] shrink-0 tabular-nums"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              {String(filteredProjects.length).padStart(2, "0")}{" "}
              {filteredProjects.length === 1 ? "RECORD" : "RECORDS"}
            </span>
          </div>

          <div className="index-table-wrap relative z-10 p-4 sm:p-6">
            <div
              className="hidden md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,1.25fr)_minmax(0,1.35fr)_56px_minmax(0,1.5fr)_24px] gap-4 pb-3 border-b-4 border-[#E06B56] text-xs font-black uppercase tracking-[0.12em] text-[#E06B56]"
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
              {filteredProjects.map((cs) => {
                const cat = getProjectCategoryMeta(cs.projectCategory);
                return (
                  <li key={cs.slug}>
                    <Link
                      href={`/projects/${cs.slug}`}
                      data-index-row=""
                      data-archive-row="true"
                      data-preview={cs.cardImage}
                      className="group rpg-item-active rpg-index-row grid grid-cols-[1fr_auto] md:grid-cols-[minmax(0,2fr)_minmax(0,1.25fr)_minmax(0,1.35fr)_56px_minmax(0,1.5fr)_24px] items-center gap-x-4 gap-y-1 py-3.5 min-h-[48px] border-b-2 border-dashed border-[#FAFAF8]/20 transition-colors px-4 -mx-1 focus-visible:outline-2 focus-visible:outline-[#E06B56] focus-visible:outline-offset-[-2px]"
                      style={{ fontFamily: "var(--font-sans)" }}
                    >
                      <span className="text-base font-bold uppercase tracking-[0.04em] text-[#FAFAF8] transition-colors flex flex-wrap items-center gap-2">
                        <span>{cs.title}</span>
                        {cs.category === "lab" ? (
                          <span
                            className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#38e0ff] group-hover:text-[#FAFAF8]"
                            style={{ fontFamily: "var(--font-mono)" }}
                          >
                            [Lab]
                          </span>
                        ) : (
                          !cs.featured && (
                            <span
                              className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#B0AFA9] group-hover:text-[#FAFAF8]"
                              style={{ fontFamily: "var(--font-mono)" }}
                            >
                              [Archived]
                            </span>
                          )
                        )}
                      </span>
                      <span
                        className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#E06B56] group-hover:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {cat.shortLabel}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.05em] text-[#B0AFA9] group-hover:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                        {cs.industry}
                      </span>
                      <span
                        className="text-xs font-bold tabular-nums text-[#B0AFA9] group-hover:text-[#FAFAF8] row-start-1 col-start-2 md:row-start-auto md:col-start-auto justify-self-end md:justify-self-start transition-colors"
                        style={{ fontFamily: "var(--font-mono)" }}
                      >
                        {cs.year}
                      </span>
                      <span className="text-xs font-bold uppercase tracking-[0.04em] text-[#B0AFA9] group-hover:text-[#FAFAF8] col-span-2 md:col-span-1 transition-colors">
                        {cs.cardTags.slice(0, 3).join(" / ")}
                      </span>
                      <span
                        className="hidden md:inline-flex justify-self-end text-[#E06B56] group-hover:text-[#FAFAF8] transition-colors"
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
