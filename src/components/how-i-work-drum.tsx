"use client";

import { useEffect, useRef } from "react";
import { HOW_I_WORK_STEPS } from "@/data/how-i-work";

const STEP_ANGLE = 52;
const R_DESKTOP = 240;
const R_MOBILE = 175;
const RUNWAY_DESKTOP = 2100;
const RUNWAY_MOBILE = 1500;
const MOBILE_BREAKPOINT = 767;

/**
 * Scroll-coupled 3D horizontal drumroll section driven by a passive scroll listener + rAF.
 * Keeps front card at z = 0 to prevent raster scaling blur; collapses to static grid under reduced motion.
 */
export function HowIWorkDrum() {
  const sectionRef = useRef<HTMLElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let rafId: number | null = null;

    const applyScroll = () => {
      rafId = null;
      const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
      const runway = isMobile ? RUNWAY_MOBILE : RUNWAY_DESKTOP;
      const radius = isMobile ? R_MOBILE : R_DESKTOP;

      const rectTop = sectionEl.getBoundingClientRect().top;
      const p = Math.min(1, Math.max(0, -rectTop / runway));
      const activeFloat = p * (HOW_I_WORK_STEPS.length - 1);

      const counterEl = counterRef.current;
      if (counterEl) {
        const idx = Math.round(activeFloat);
        counterEl.textContent = HOW_I_WORK_STEPS[idx]?.code ?? HOW_I_WORK_STEPS[0].code;
      }

      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const deg = (activeFloat - i) * STEP_ANGLE;
        const absDeg = Math.abs(deg);

        if (absDeg > 90) {
          card.inert = true;
          card.style.visibility = "hidden";
          card.style.opacity = "0";
          card.style.zIndex = "0";
          card.style.transform = `translate(0%, -50%) rotateX(${deg.toFixed(4)}deg)`;
          return;
        }

        const rad = (deg * Math.PI) / 180;
        const y = -radius * Math.sin(rad);
        const z = radius * (Math.cos(rad) - 1);
        const t = Math.min(1, absDeg / STEP_ANGLE);
        const opacity = Math.max(0.18, 1 - t * 0.82);
        const scale = Math.max(0.88, 1 - t * 0.12);

        card.inert = absDeg > 8;
        card.style.visibility = "visible";
        card.style.zIndex = String(Math.round(100 - absDeg));
        card.style.opacity = opacity.toFixed(4);
        card.style.transform =
          `translate(0%, -50%) translate3d(0px, ${y.toFixed(3)}px, ${z.toFixed(4)}px) ` +
          `rotateX(${deg.toFixed(4)}deg) scale(${scale.toFixed(4)}, ${scale.toFixed(4)})`;
      });
    };

    const scheduleUpdate = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(applyScroll);
    };

    applyScroll();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      cardRefs.current.forEach((card) => {
        if (card) card.inert = false;
      });
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      className="drum-section border-t border-b border-dashed border-[var(--primary)]"
      aria-labelledby="how-i-work-heading"
    >
      <div className="drum-sticky">
        <div className="mx-auto w-full max-w-[1400px] px-4 md:px-10">
          <div className="manga-panel drum-flashback-panel flex w-full flex-col">
            <div className="mb-2 flex items-center justify-between gap-4 border-b border-dashed border-[var(--border)]/40 pb-2 font-mono text-xs uppercase tracking-[0.08em]">
              <span className="text-[var(--muted-foreground)]">
                Process{" "}
                <span className="jp-accent ml-2 text-[var(--primary)]" aria-hidden="true">
                  工程
                </span>
              </span>
              <span ref={counterRef} className="text-[var(--primary)] tabular-nums">
                {HOW_I_WORK_STEPS[0].code}
              </span>
            </div>

            <h2 id="how-i-work-heading" className="lp-heading !mb-3 text-center">
              How I <em>work.</em>
            </h2>

            <div className="drum-stage">
              {HOW_I_WORK_STEPS.map((step, i) => (
                <article
                  key={step.number}
                  ref={(el) => {
                    cardRefs.current[i] = el;
                  }}
                  className="drum-card"
                >
                  <p className="mb-2 font-mono text-[22px] leading-none text-[var(--primary)] tabular-nums">
                    {step.number}
                  </p>
                  <h3
                    className="text-[28px] font-normal leading-[1.06] uppercase tracking-[0.05em] text-[var(--foreground)] sm:text-[40px] lg:text-[48px]"
                  >
                    {step.title}
                  </h3>
                  <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted-foreground)] sm:text-base">
                    {step.body}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
