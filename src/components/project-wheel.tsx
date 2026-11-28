"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "next/navigation";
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
const ENTRY_START_ANGLE = -40;
const ENTRY_DURATION_MS = 600;
const LERP_DECAY_RATE = 13.8; // Exponential decay so 40deg reaches ~37.5deg at 200ms and <0.5deg by ~317ms
const SETTLE_PULSE_THRESHOLD_DEG = 0.5;
const SNAP_EPSILON_DEG = 0.05;
const SETTLE_PULSE_MS = 420;
const CLICK_NAV_DELAY_MS = 300;
const WHEEL_THROTTLE_MS = 100;
const CENTER_DRAG_RADIUS_PX = 36;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function sampleBezierComponent(t: number, p1: number, p2: number): number {
  const u = 1 - t;
  return 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t;
}

function easeEditorial(x: number): number {
  const clamped = clamp01(x);
  if (clamped === 0 || clamped === 1) return clamped;
  const [x1, y1, x2, y2] = easings.editorial;
  let lo = 0;
  let hi = 1;
  let s = clamped;
  for (let i = 0; i < 8; i++) {
    s = (lo + hi) * 0.5;
    if (sampleBezierComponent(s, x1, x2) < clamped) lo = s;
    else hi = s;
  }
  return sampleBezierComponent(s, y1, y2);
}

/**
 * Pure-DOM circular project carousel driven by a continuous rAF lerp,
 * native pointer drag, 600ms editorial entry choreography, cumulative wrap rotation,
 * and one-shot settle scale pulse.
 */
export function ProjectWheel({ projects }: { projects: WheelProject[] }) {
  const router = useRouter();
  const count = projects.length;
  const angleStep = count > 0 ? 360 / count : 0;

  const [currentAngle, setCurrentAngle] = useState(ENTRY_START_ANGLE);
  const [ariaActiveIndex, setAriaActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [settlePulse, setSettlePulse] = useState(false);

  const currentAngleRef = useRef(ENTRY_START_ANGLE);
  const targetAngleRef = useRef(0);
  const isEntryRef = useRef(true);
  const entryStartRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);
  const settleFiredRef = useRef(true);
  const settleTimerRef = useRef<number | null>(null);

  const dragMovedRef = useRef(false);
  const dragSuppressClickRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartAngleRef = useRef(0);
  const dragUseRadialRef = useRef(false);
  const dragLastPointerAngleRef = useRef(0);
  const dragAccumDeltaRef = useRef(0);

  const wheelRef = useRef<HTMLDivElement>(null);
  const navAnchorRef = useRef<HTMLAnchorElement>(null);
  const navTimerRef = useRef<number | null>(null);
  const lastWheelAtRef = useRef(0);

  const wrapIndex = useCallback(
    (angleDeg: number): number => {
      if (count === 0 || angleStep === 0) return 0;
      return ((Math.round(angleDeg / angleStep) % count) + count) % count;
    },
    [count, angleStep]
  );

  const triggerSettlePulse = useCallback(() => {
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    setSettlePulse(true);
    settleTimerRef.current = window.setTimeout(() => {
      settleTimerRef.current = null;
      setSettlePulse(false);
    }, SETTLE_PULSE_MS);
  }, []);

  const beginUserRotation = useCallback(() => {
    isEntryRef.current = false;
    entryStartRef.current = null;
    settleFiredRef.current = false;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    setSettlePulse(false);
  }, []);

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
    currentAngleRef.current = ENTRY_START_ANGLE;
    targetAngleRef.current = 0;
    isEntryRef.current = true;
    entryStartRef.current = null;
    settleFiredRef.current = true;

    let rafId = 0;
    let prevNow = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
      prevNow = now;

      let next = currentAngleRef.current;

      if (isDraggingRef.current) {
        next = targetAngleRef.current;
      } else if (isEntryRef.current) {
        if (entryStartRef.current === null) {
          entryStartRef.current = now;
        }
        const elapsed = now - entryStartRef.current;
        const progress = clamp01(elapsed / ENTRY_DURATION_MS);
        const eased = easeEditorial(progress);
        next = ENTRY_START_ANGLE + (0 - ENTRY_START_ANGLE) * eased;
        if (progress >= 1) {
          next = 0;
          isEntryRef.current = false;
          settleFiredRef.current = true;
        }
      } else {
        const diff = targetAngleRef.current - currentAngleRef.current;
        if (Math.abs(diff) < SETTLE_PULSE_THRESHOLD_DEG && !settleFiredRef.current) {
          settleFiredRef.current = true;
          triggerSettlePulse();
        }
        if (Math.abs(diff) < SNAP_EPSILON_DEG) {
          next = targetAngleRef.current;
        } else {
          const alpha = 1 - Math.exp(-dt * LERP_DECAY_RATE);
          next = currentAngleRef.current + diff * alpha;
        }
      }

      if (next !== currentAngleRef.current) {
        currentAngleRef.current = next;
        setCurrentAngle(next);
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (navTimerRef.current !== null) {
        window.clearTimeout(navTimerRef.current);
        navTimerRef.current = null;
      }
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }
    };
  }, [triggerSettlePulse]);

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

      beginUserRotation();
      const nextTarget =
        Math.round(targetAngleRef.current / angleStep) * angleStep +
        (delta > 0 ? angleStep : -angleStep);
      targetAngleRef.current = nextTarget;
      setAriaActiveIndex(wrapIndex(nextTarget));
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [count, angleStep, beginUserRotation, wrapIndex]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || e.button !== 0 || count === 0) return;
    const el = wheelRef.current;
    if (!el) return;

    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }

    isEntryRef.current = false;
    entryStartRef.current = null;
    settleFiredRef.current = true;
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    setSettlePulse(false);

    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = e.clientY - cy;

    dragStartXRef.current = e.clientX;
    dragStartAngleRef.current = currentAngleRef.current;
    dragMovedRef.current = false;
    dragSuppressClickRef.current = false;

    if (Math.hypot(dx, dy) >= CENTER_DRAG_RADIUS_PX) {
      dragUseRadialRef.current = true;
      dragLastPointerAngleRef.current = (Math.atan2(dy, dx) * 180) / Math.PI;
      dragAccumDeltaRef.current = 0;
    } else {
      dragUseRadialRef.current = false;
    }

    isDraggingRef.current = true;
    setIsDragging(true);
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || count === 0) return;
    const el = wheelRef.current;
    if (!el) return;

    let nextAngle = dragStartAngleRef.current;
    if (dragUseRadialRef.current) {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const curPointerAngle = (Math.atan2(e.clientY - cy, e.clientX - cx) * 180) / Math.PI;
      const stepDelta = ((curPointerAngle - dragLastPointerAngleRef.current + 540) % 360) - 180;
      dragLastPointerAngleRef.current = curPointerAngle;
      dragAccumDeltaRef.current += stepDelta;
      nextAngle = dragStartAngleRef.current - dragAccumDeltaRef.current;
    } else {
      nextAngle = dragStartAngleRef.current - (e.clientX - dragStartXRef.current) * 0.5;
    }

    if (Math.abs(nextAngle - dragStartAngleRef.current) > 3) {
      if (!dragMovedRef.current) {
        dragMovedRef.current = true;
        dragSuppressClickRef.current = true;
        try {
          if (!el.hasPointerCapture(e.pointerId)) {
            el.setPointerCapture(e.pointerId);
          }
        } catch {
          // Ignore synthetic events without active pointerId
        }
      }
    }

    targetAngleRef.current = nextAngle;
    currentAngleRef.current = nextAngle;
    setCurrentAngle(nextAngle);
    setAriaActiveIndex(wrapIndex(nextAngle));
  };

  const finishDrag = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    setIsDragging(false);

    const el = wheelRef.current;
    if (el) {
      try {
        if (el.hasPointerCapture(e.pointerId)) {
          el.releasePointerCapture(e.pointerId);
        }
      } catch {
        // Ignore synthetic release errors
      }
    }

    if (dragMovedRef.current && angleStep > 0) {
      const snapped = Math.round(currentAngleRef.current / angleStep) * angleStep;
      targetAngleRef.current = snapped;
      settleFiredRef.current = false;
      setAriaActiveIndex(wrapIndex(snapped));
      window.setTimeout(() => {
        dragSuppressClickRef.current = false;
      }, 60);
    } else {
      dragSuppressClickRef.current = false;
    }
    dragMovedRef.current = false;
  };

  const handleItemClick = (index: number, slug: string) => {
    if (dragSuppressClickRef.current || count === 0) return;

    if (navTimerRef.current !== null) {
      window.clearTimeout(navTimerRef.current);
      navTimerRef.current = null;
    }

    beginUserRotation();
    const baseTarget = Math.round(targetAngleRef.current / angleStep) * angleStep;
    const baseMod = wrapIndex(baseTarget);
    const half = Math.floor(count / 2);
    const deltaSlots = ((index - baseMod + count + half) % count) - half;
    const nextTarget = baseTarget + deltaSlots * angleStep;
    targetAngleRef.current = nextTarget;
    setAriaActiveIndex(index);

    navTimerRef.current = window.setTimeout(() => {
      navTimerRef.current = null;
      navigateToProject(slug);
    }, CLICK_NAV_DELAY_MS);
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (count === 0) return;

    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      beginUserRotation();
      const nextTarget = Math.round(targetAngleRef.current / angleStep) * angleStep + angleStep;
      targetAngleRef.current = nextTarget;
      setAriaActiveIndex(wrapIndex(nextTarget));
      return;
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      beginUserRotation();
      const nextTarget = Math.round(targetAngleRef.current / angleStep) * angleStep - angleStep;
      targetAngleRef.current = nextTarget;
      setAriaActiveIndex(wrapIndex(nextTarget));
      return;
    }
    if (e.key === "Home") {
      e.preventDefault();
      beginUserRotation();
      targetAngleRef.current = 0;
      setAriaActiveIndex(0);
      return;
    }
    if (e.key === "End") {
      e.preventDefault();
      beginUserRotation();
      targetAngleRef.current = (count - 1) * angleStep;
      setAriaActiveIndex(count - 1);
      return;
    }
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      const activeProject = projects[ariaActiveIndex];
      if (activeProject) {
        navigateToProject(activeProject.slug);
      }
    }
  };

  if (count === 0) return null;

  const visualActiveIndex = wrapIndex(currentAngle);

  return (
    <div className="project-wheel-wrap">
      <div
        ref={wheelRef}
        className="project-wheel"
        role="listbox"
        aria-label="Project wheel"
        tabIndex={0}
        aria-activedescendant={`wheel-item-${ariaActiveIndex}`}
        data-settle={settlePulse ? "true" : undefined}
        data-dragging={isDragging ? "true" : undefined}
        data-current-angle={currentAngle.toFixed(2)}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
      >
        <div role="presentation" className="project-wheel-stage">
          {projects.map((project, i) => {
            const isVisualActive = i === visualActiveIndex;
            const isAriaSelected = i === ariaActiveIndex;
            const itemAngle = i * angleStep - currentAngle;

            return (
              <div
                key={project.slug}
                id={`wheel-item-${i}`}
                role="option"
                aria-selected={isAriaSelected}
                aria-label={`${project.title} — ${project.industry}`}
                className={`project-wheel-item${isVisualActive ? " is-active" : ""}`}
                style={{
                  zIndex: isVisualActive ? 20 : 10,
                  transform: `rotate(${itemAngle}deg)`,
                }}
                onClick={() => handleItemClick(i, project.slug)}
              >
                <div
                  className="project-wheel-arm"
                  style={{ transform: `translateY(-${RADIUS}px)` }}
                >
                  <div
                    className="project-wheel-counter"
                    style={{ transform: `rotate(${-itemAngle}deg)` }}
                  >
                    <div
                      className={`project-wheel-content${isVisualActive ? " is-active" : " is-inactive"}`}
                    >
                      {isVisualActive ? (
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
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Sibling hidden anchor lets RouteCurtain intercept programmatic wheel navigation */}
      <a
        ref={navAnchorRef}
        href={`/projects/${projects[ariaActiveIndex]?.slug ?? ""}`}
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
