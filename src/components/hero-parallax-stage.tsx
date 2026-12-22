"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * Multi-plane 2.5D architectural parallax stage framing the sculpted isometric monolith.
 * Uses GPU-only translate3d transforms driven by scroll position and subtle desktop pointer drift.
 * Gracefully degrades to a crisp static gallery frame under prefers-reduced-motion or touch input.
 */
export function HeroParallaxStage() {
  const stageRef = useRef<HTMLDivElement>(null);
  const backLayerRef = useRef<HTMLDivElement>(null);
  const midLayerRef = useRef<HTMLDivElement>(null);
  const foreLayerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const back = backLayerRef.current;
    const mid = midLayerRef.current;
    const fore = foreLayerRef.current;
    if (!stage || !back || !mid || !fore) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const hasFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    let rafId: number | null = null;
    let targetPx = 0;
    let targetPy = 0;
    let curPx = 0;
    let curPy = 0;
    let scrollFactor = 0;

    const updateScroll = () => {
      const rect = stage.getBoundingClientRect();
      const viewH = window.innerHeight || 900;
      const raw = (rect.top + rect.height / 2 - viewH / 2) / viewH;
      scrollFactor = Math.max(-1, Math.min(1, raw));
      scheduleTick();
    };

    const applyTransforms = () => {
      back.style.transform = `translate3d(${(curPx * -10).toFixed(2)}px, ${(curPy * -8 + scrollFactor * -18).toFixed(2)}px, 0) scale(1.12)`;
      mid.style.transform = `translate3d(${(curPx * 14).toFixed(2)}px, ${(curPy * 12 + scrollFactor * 20).toFixed(2)}px, 0)`;
      fore.style.transform = `translate3d(${(curPx * 20).toFixed(2)}px, ${(curPy * 14 + scrollFactor * 28).toFixed(2)}px, 0)`;
    };

    const tick = () => {
      curPx += (targetPx - curPx) * 0.09;
      curPy += (targetPy - curPy) * 0.09;
      applyTransforms();
      if (Math.abs(targetPx - curPx) > 0.002 || Math.abs(targetPy - curPy) > 0.002) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
      }
    };

    const scheduleTick = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      targetPx = Math.max(-1, Math.min(1, ((e.clientX - rect.left) / rect.width) * 2 - 1));
      targetPy = Math.max(-1, Math.min(1, ((e.clientY - rect.top) / rect.height) * 2 - 1));
      scheduleTick();
    };

    const onPointerLeave = () => {
      targetPx = 0;
      targetPy = 0;
      scheduleTick();
    };

    updateScroll();
    window.addEventListener("scroll", updateScroll, { passive: true });
    if (hasFinePointer) {
      stage.addEventListener("pointermove", onPointerMove, { passive: true });
      stage.addEventListener("pointerleave", onPointerLeave, { passive: true });
    }

    return () => {
      window.removeEventListener("scroll", updateScroll);
      if (hasFinePointer) {
        stage.removeEventListener("pointermove", onPointerMove);
        stage.removeEventListener("pointerleave", onPointerLeave);
      }
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className="relative isolate flex flex-col justify-between border-t border-[var(--border)] bg-[var(--obsidian)] px-6 py-10 text-[var(--obsidian-ink)] lg:border-t-0 lg:border-l lg:border-[var(--obsidian-rule)] lg:px-12 lg:py-12 overflow-hidden min-h-[460px] lg:min-h-[600px]"
    >
      {/* Plane 0: Architectural drafting backdrop */}
      <div
        ref={backLayerRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 will-change-transform"
        style={{ transform: "translate3d(0,0,0) scale(1.12)" }}
      >
        <Image
          src="/hero/hero-backdrop.webp"
          alt=""
          fill
          sizes="(max-width: 1024px) 100vw, 45vw"
          className="object-cover object-center opacity-55"
          priority
        />
      </div>

      {/* Soft gallery vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1]"
        style={{
          background:
            "radial-gradient(circle at 50% 45%, rgba(230, 106, 86, 0.08) 0%, rgba(17, 18, 20, 0.18) 48%, rgba(17, 18, 20, 0.72) 100%)",
        }}
      />

      {/* Top exhibition plate header */}
      <div
        className="relative z-20 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--obsidian-muted)]"
        aria-hidden="true"
      >
        <span>Fig. 01 — Systems Architecture</span>
        <span className="text-[var(--obsidian-accent)]">Edition 2026</span>
      </div>

      {/* Plane 1: Isometric architectural monolith */}
      <div className="relative z-10 my-6 flex flex-1 items-center justify-center">
        <div
          ref={midLayerRef}
          className="relative w-full max-w-[320px] sm:max-w-[370px] lg:max-w-[420px] aspect-[3/4] will-change-transform"
        >
          <Image
            src="/hero/hero-monolith.webp"
            alt="Isometric architectural sculpture representing custom web engineering and editorial design"
            fill
            sizes="(max-width: 1024px) 82vw, 34vw"
            className="object-contain object-center drop-shadow-[0_28px_42px_rgba(0,0,0,0.55)] select-none pointer-events-none"
            priority
          />
        </div>

        {/* Plane 2: Subtle floating coordinate caption */}
        <div
          ref={foreLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          <div className="absolute bottom-2 left-0 sm:left-2 border border-[var(--obsidian-rule)] bg-[var(--obsidian)]/88 backdrop-blur-md px-3.5 py-2.5 rounded-[2px]">
            <div className="font-mono text-[9px] uppercase tracking-[0.16em] text-[var(--obsidian-accent)] leading-none mb-1.5">
              Practice
            </div>
            <div className="flex items-baseline gap-2.5">
              <span className="font-serif text-lg leading-none text-[var(--obsidian-ink)] tracking-[-0.02em]">
                Design &amp; Code
              </span>
              <span className="font-mono text-[10px] text-[var(--obsidian-muted)]">
                [JA]
              </span>
            </div>
          </div>

          <span className="absolute top-6 right-2 font-mono text-[10px] tracking-[0.12em] text-[var(--obsidian-muted)]/70">
            6.52°N · 3.38°E
          </span>
        </div>
      </div>

      {/* Bottom architectural datum rail */}
      <div
        className="relative z-20 flex items-center justify-between border-t border-[var(--obsidian-rule)] pt-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--obsidian-muted)]"
        aria-hidden="true"
      >
        <span>Next.js · WordPress · WebGPU</span>
        <span className="text-[var(--obsidian-ink)]">14 Shipped Builds</span>
      </div>
    </div>
  );
}
