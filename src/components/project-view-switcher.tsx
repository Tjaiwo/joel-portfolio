"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export type ProjectViewMode = "stage" | "wheel" | "index";

const STORAGE_KEY = "ja:project-view";

function checkWheelAvailable(): boolean {
  if (typeof window === "undefined") return false;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (window.matchMedia("(hover: none)").matches) return false;
  if (window.matchMedia("(pointer: coarse)").matches) return false;
  if (window.innerWidth < 768) return false;
  return true;
}

interface ProjectViewSwitcherProps {
  stage: ReactNode;
  wheel: ReactNode;
  index: ReactNode;
}

/**
 * Client-only 3-state view switcher receiving pre-rendered RSC views via props.
 * Renders STAGE on SSR/first paint and reads localStorage in useEffect to avoid hydration mismatch.
 */
export function ProjectViewSwitcher({ stage, wheel, index }: ProjectViewSwitcherProps) {
  const [view, setView] = useState<ProjectViewMode>("stage");
  const [wheelAvailable, setWheelAvailable] = useState(false);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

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
          // Ignore storage access errors in restricted contexts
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
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
      resizeTimer = window.setTimeout(() => {
        resizeTimer = null;
        syncAvailability(false);
      }, 200);
    };

    const handleMediaChange = () => {
      syncAvailability(false);
    };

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
      if (resizeTimer !== null) {
        window.clearTimeout(resizeTimer);
      }
    };
  }, []);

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

  const handleKeyDown = (e: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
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
    tabRefs.current[nextIndex]?.focus();
  };

  return (
    <div className="project-view-switcher">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Project view"
          className="inline-flex items-center border border-dashed border-[var(--border)]/60 p-0.5 font-mono text-[11px] uppercase tracking-[0.06em]"
        >
          {visibleTabs.map((tab, i) => {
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

      {wheelAvailable && (
        <div
          id="project-panel-wheel"
          role="tabpanel"
          aria-labelledby="project-tab-wheel"
          hidden={view !== "wheel"}
          className="project-view-panel"
        >
          {view === "wheel" ? wheel : null}
        </div>
      )}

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
