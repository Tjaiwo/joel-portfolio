"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useRouter } from "next/navigation";

export type WheelProject = {
  slug: string;
  title: string;
  industry: string;
  year: string;
  cardImage: string;
  cardWidth: number;
  cardHeight: number;
};

const RADIUS = 340;
const ENTRY_START_ANGLE = -180;
const ENTRY_DURATION_MS = 600;
const LERP_DECAY_RATE = 13.8; // Exponential decay so 40deg reaches ~37.5deg at 200ms and <0.5deg by ~317ms
const SETTLE_PULSE_THRESHOLD_DEG = 0.5;
const SNAP_EPSILON_DEG = 0.05;
const SETTLE_PULSE_MS = 420;
const CLICK_NAV_DELAY_MS = 300;
const WHEEL_THROTTLE_MS = 100;
const CENTER_DRAG_RADIUS_PX = 36;
const HINT_STORAGE_KEY = "ja:wheel-hint-dismissed";
const BLANK_IMG =
  "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function circularSlotDistance(a: number, b: number, total: number): number {
  const d = Math.abs(a - b);
  return Math.min(d, total - d);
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
  const [hintDismissed] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    try {
      return window.sessionStorage.getItem(HINT_STORAGE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const [hasDragged, setHasDragged] = useState(false);
  const [loadedIndices, setLoadedIndices] = useState<Set<number>>(() => {
    const init = new Set<number>();
    for (let i = 0; i < count; i++) {
      if (circularSlotDistance(i, 0, count) <= 2) init.add(i);
    }
    return init;
  });

  const currentAngleRef = useRef(ENTRY_START_ANGLE);
  const targetAngleRef = useRef(0);
  const isEntryRef = useRef(true);
  const entryElapsedRef = useRef(0);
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
    entryElapsedRef.current = 0;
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
    setLoadedIndices((prev) => {
      let next: Set<number> | null = null;
      for (let i = 0; i < count; i++) {
        if (circularSlotDistance(i, ariaActiveIndex, count) <= 2 && !prev.has(i)) {
          if (!next) next = new Set(prev);
          next.add(i);
        }
      }
      return next ?? prev;
    });
  }, [ariaActiveIndex, count]);

  useEffect(() => {
    currentAngleRef.current = ENTRY_START_ANGLE;
    targetAngleRef.current = 0;
    isEntryRef.current = true;
    entryElapsedRef.current = 0;
    settleFiredRef.current = true;

    let rafId = 0;
    let prevNow = performance.now();

    const tick = (now: number) => {
      const rawDtMs = now - prevNow;
      const dt = Math.min(0.05, Math.max(0.001, rawDtMs / 1000));
      prevNow = now;

      let next = currentAngleRef.current;

      if (isDraggingRef.current) {
        next = targetAngleRef.current;
      } else if (isEntryRef.current) {
        entryElapsedRef.current += Math.min(200, Math.max(1, rawDtMs));
        const progress = clamp01(entryElapsedRef.current / ENTRY_DURATION_MS);
        const eased = 1 - Math.pow(1 - progress, 2.5);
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
    entryElapsedRef.current = 0;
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
    if (!hasDragged) {
      setHasDragged(true);
      try {
        window.sessionStorage.setItem(HINT_STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors in restricted contexts
      }
    }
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
          <div className="project-wheel-track" aria-hidden="true">
            <div className="project-wheel-ticks" aria-hidden="true">
              {projects.map((project, i) => (
                <span
                  key={project.slug}
                  className={`project-wheel-tick${i === 0 ? " is-top" : ""}`}
                  style={{ transform: `rotate(${i * angleStep}deg) translateY(-${RADIUS}px)` }}
                />
              ))}
            </div>
          </div>

          <div className="project-wheel-center" aria-hidden="true">
            <span className="project-wheel-caption">Selected</span>
            <span className="project-wheel-index">
              {String(ariaActiveIndex + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <span className="project-wheel-current">
              {projects[ariaActiveIndex]?.title ?? ""}
            </span>
          </div>

          {projects.map((project, i) => {
            const isVisualActive = i === visualActiveIndex;
            const isAriaSelected = i === ariaActiveIndex;
            const itemAngle = i * angleStep - currentAngle;
            const signedAngle = (((itemAngle % 360) + 540) % 360) - 180;
            const absAngle = Math.abs(signedAngle);
            const scale = Math.max(0.42, 1 - (absAngle / 40) * 0.28);
            const opacity = Math.max(0.12, 1 - (absAngle / 40) * 0.32);
            const sign = signedAngle > 0 ? 1 : signedAngle < 0 ? -1 : 0;
            const rotateY = Math.min(60, absAngle * 0.6) * sign;
            const slotDist = circularSlotDistance(i, ariaActiveIndex, count);
            const isPriority = slotDist <= 1;
            const shouldLoad = loadedIndices.has(i);

            return (
              <div
                key={project.slug}
                id={`wheel-item-${i}`}
                role="option"
                aria-selected={isAriaSelected}
                aria-label={`${project.title} — ${project.industry}`}
                data-angle={signedAngle.toFixed(2)}
                data-scale={scale.toFixed(3)}
                data-opacity={opacity.toFixed(3)}
                data-rotate-y={rotateY.toFixed(2)}
                className={`project-wheel-item${isVisualActive ? " is-active" : ""}`}
                style={
                  {
                    "--angle-abs": absAngle.toFixed(2),
                    zIndex: 100 - Math.round(absAngle),
                    transform: `rotate(${itemAngle}deg)`,
                  } as CSSProperties
                }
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
                      className="project-wheel-content"
                      style={{
                        opacity,
                        transform: `translate(-50%, -50%) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(4)})`,
                      }}
                    >
                      <div className="project-wheel-card">
                        <div className="project-wheel-thumb">
                          <img
                            src={shouldLoad ? project.cardImage : BLANK_IMG}
                            alt=""
                            width={project.cardWidth}
                            height={project.cardHeight}
                            loading={isPriority ? "eager" : "lazy"}
                            fetchPriority={isPriority ? "high" : "auto"}
                            decoding="async"
                            draggable={false}
                          />
                        </div>
                        <div
                          className="project-wheel-info"
                          data-info-hidden={absAngle >= 60 ? "true" : undefined}
                        >
                          <span className="project-wheel-title">{project.title}</span>
                          <span className="project-wheel-meta">
                            {project.industry} · {project.year}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {!hintDismissed && (
        <p
          className="project-wheel-hint"
          aria-hidden="true"
          data-hidden={hasDragged ? "true" : undefined}
        >
          drag to spin · arrows to step · ↵ to open
        </p>
      )}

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
