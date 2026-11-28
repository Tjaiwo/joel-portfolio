"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type ProjectViewMode = "stage" | "grid" | "index";

const STORAGE_KEY = "ja:project-view";

const TABS: { id: ProjectViewMode; label: string }[] = [
  { id: "stage", label: "STAGE" },
  { id: "grid", label: "GRID" },
  { id: "index", label: "INDEX" },
];

function isProjectViewMode(value: string | null): value is ProjectViewMode {
  return value === "stage" || value === "grid" || value === "index";
}

interface ProjectViewSwitcherProps {
  stage: ReactNode;
  grid: ReactNode;
  index: ReactNode;
}

/**
 * Client-only 3-state view switcher receiving pre-rendered RSC views via props.
 * Renders STAGE on SSR/first paint and reads localStorage in useEffect to avoid hydration mismatch.
 */
export function ProjectViewSwitcher({ stage, grid, index }: ProjectViewSwitcherProps) {
  const [view, setView] = useState<ProjectViewMode>("stage");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isProjectViewMode(saved)) {
        setView(saved);
      }
    } catch {
      // Ignore storage access errors in restricted contexts
    }
  }, []);

  const selectView = (next: ProjectViewMode) => {
    setView(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Ignore storage write errors
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    let nextIndex: number | null = null;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      nextIndex = (currentIndex + 1) % TABS.length;
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      nextIndex = (currentIndex + TABS.length - 1) % TABS.length;
    } else if (e.key === "Home") {
      nextIndex = 0;
    } else if (e.key === "End") {
      nextIndex = TABS.length - 1;
    }

    if (nextIndex === null) return;
    e.preventDefault();
    selectView(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Project view"
          className="inline-flex items-center border border-dashed border-[var(--border)]/60 p-0.5 font-mono text-[11px] uppercase tracking-[0.06em]"
        >
          {TABS.map((tab, i) => {
            const active = view === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                id={`project-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`project-panel-${tab.id}`}
                tabIndex={active ? 0 : -1}
                onClick={() => selectView(tab.id)}
                onKeyDown={(e) => handleKeyDown(e, i)}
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

      <div
        id="project-panel-stage"
        role="tabpanel"
        aria-labelledby="project-tab-stage"
        tabIndex={view === "stage" ? 0 : undefined}
        hidden={view !== "stage"}
        className="project-view-panel"
      >
        {stage}
      </div>

      <div
        id="project-panel-grid"
        role="tabpanel"
        aria-labelledby="project-tab-grid"
        tabIndex={view === "grid" ? 0 : undefined}
        hidden={view !== "grid"}
        className="project-view-panel"
      >
        {grid}
      </div>

      <div
        id="project-panel-index"
        role="tabpanel"
        aria-labelledby="project-tab-index"
        tabIndex={view === "index" ? 0 : undefined}
        hidden={view !== "index"}
        className="project-view-panel"
      >
        {index}
      </div>
    </div>
  );
}
