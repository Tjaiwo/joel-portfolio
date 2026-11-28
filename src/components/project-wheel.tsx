"use client";

import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { easings } from "@/motion/tokens";

export type WheelProject = {
  slug: string;
  title: string;
  industry: string;
  year: string;
  cardImage: string;
  cardWidth: number;
  cardHeight: number;
};

const RADIUS = 280;
const ROTATE_DURATION = 0.6;
const CLICK_NAV_DELAY_MS = 300;
const WHEEL_THROTTLE_MS = 100;

/**
 * Pure-DOM circular project carousel driven by Framer Motion m.div rotation.
 * Mounted only inside the desktop WHEEL tabpanel when motion and pointer conditions pass.
 */
export function ProjectWheel({ projects }: { projects: WheelProject[] }) {
  const router = useRouter();
  const count = projects.length;
  const angleStep = count > 0 ? 360 / count : 0;

  const [activeIndex, setActiveIndex] = useState(0);
  const wheelRef = useRef<HTMLDivElement>(null);
  const navAnchorRef = useRef<HTMLAnchorElement>(null);
  const navTimerRef = useRef<number | null>(null);
  const lastWheelAtRef = useRef(0);

  const navigateToProject = useCallback(
    (slug: string) => {
      const href = `/projects/${slug}`;
      const anchor = navAnchorRef.current;
      if (anchor) {
        anchor.setAttribute("href", href);
        anchor.click();
      }
      router.push(href);
    },
    [router]
  );

  useEffect(() => {
    return () => {
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    const el = wheelRef.current;
    if (!el || count === 0) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
      if (delta === 0) return;

      const now = performance.now();
      if (now - lastWheelAtRef.current < WHEEL_THROTTLE_MS) return;
      lastWheelAtRef.current = now;

      const step = delta > 0 ? 1 : -1;
      setActiveIndex((prev) => (prev + step + count) % count);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [count]);

  const handleItemClick = (index: number, slug: string) => {
    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }
    setActiveIndex(index);
    navTimerRef.current = window.setTimeout(() => {
      navTimerRef.current = null;
      navigateToProject(slug);
    }, CLICK_NAV_DELAY_MS);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % count);
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + count) % count);
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      setActiveIndex(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      setActiveIndex(count - 1);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const activeProject = projects[activeIndex];
      if (activeProject) {
        navigateToProject(activeProject.slug);
      }
    }
  };

  if (count === 0) return null;

  return (
    <div className="project-wheel-wrap">
      <div
        ref={wheelRef}
        className="project-wheel"
        role="listbox"
        aria-label="Project wheel"
        tabIndex={0}
        aria-activedescendant={`wheel-item-${activeIndex}`}
        onKeyDown={handleKeyDown}
      >
        <div role="presentation" className="project-wheel-stage">
          {projects.map((project, i) => {
            const isActive = i === activeIndex;
            const itemAngle = (i - activeIndex) * angleStep;

            return (
              <m.div
                key={project.slug}
                id={`wheel-item-${i}`}
                role="option"
                aria-selected={isActive}
                aria-label={`${project.title} — ${project.industry}`}
                className={`project-wheel-item${isActive ? " is-active" : ""}`}
                style={{ zIndex: isActive ? 20 : 10 }}
                initial={false}
                animate={{ rotate: itemAngle }}
                transition={{ duration: ROTATE_DURATION, ease: easings.editorial }}
                onClick={() => handleItemClick(i, project.slug)}
              >
                <div
                  className="project-wheel-arm"
                  style={{ transform: `translateY(-${RADIUS}px)` }}
                >
                  <m.div
                    className="project-wheel-counter"
                    initial={false}
                    animate={{ rotate: -itemAngle }}
                    transition={{ duration: ROTATE_DURATION, ease: easings.editorial }}
                  >
                    <div
                      className={`project-wheel-content${isActive ? " is-active" : " is-inactive"}`}
                    >
                      {isActive ? (
                        <>
                          <div className="project-wheel-thumb-wrap">
                            <img
                              src={project.cardImage}
                              alt=""
                              width={project.cardWidth}
                              height={project.cardHeight}
                              loading="eager"
                              decoding="async"
                              draggable={false}
                              className="project-wheel-thumb"
                            />
                          </div>
                          <div className="project-wheel-meta">
                            <span className="project-wheel-title">{project.title}</span>
                            <span className="project-wheel-label">
                              {project.industry} · {project.year}
                            </span>
                          </div>
                        </>
                      ) : (
                        <span className="project-wheel-chip-title">{project.title}</span>
                      )}
                    </div>
                  </m.div>
                </div>
              </m.div>
            );
          })}
        </div>
      </div>

      {/* Sibling hidden anchor lets RouteCurtain intercept programmatic wheel navigation */}
      <a
        ref={navAnchorRef}
        href={`/projects/${projects[activeIndex]?.slug ?? ""}`}
        tabIndex={-1}
        aria-hidden="true"
        style={{ display: "none" }}
        onClick={(e) => {
          e.preventDefault();
        }}
      />
    </div>
  );
}
