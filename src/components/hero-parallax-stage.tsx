"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/**
 * Multi-plane 2.5D editorial parallax stage for the right hero panel.
 * Uses GPU-only translate3d transforms driven by scroll position and subtle desktop pointer drift.
 * Gracefully degrades to a crisp static composition under prefers-reduced-motion or touch input.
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
      // Normalized -1..+1 around viewport center, clamped gently
      const raw = (rect.top + rect.height / 2 - viewH / 2) / viewH;
      scrollFactor = Math.max(-1, Math.min(1, raw));
      scheduleTick();
    };

    const applyTransforms = () => {
      // Plane 0: blueprint backdrop (receding depth)
      back.style.transform = `translate3d(${(curPx * -10).toFixed(2)}px, ${(curPy * -8 + scrollFactor * -18).toFixed(2)}px, 0) scale(1.12)`;
      // Plane 1: isometric monolith (primary hero subject)
      mid.style.transform = `translate3d(${(curPx * 14).toFixed(2)}px, ${(curPy * 12 + scrollFactor * 22).toFixed(2)}px, 0)`;
      // Plane 2: floating registration stamps & hanko badge (closest plane)
      fore.style.transform = `translate3d(${(curPx * 24).toFixed(2)}px, ${(curPy * 18 + scrollFactor * 34).toFixed(2)}px, 0)`;
    };

    const tick = () => {
      curPx += (targetPx - curPx) * 0.1;
      curPy += (targetPy - curPy) * 0.1;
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
      className="manga-hero-slash-right relative isolate z-0 flex flex-col justify-between border-t-4 border-[var(--border)] bg-[#1C1C20] px-6 py-14 text-[#EDEAE2] md:-ml-16 md:border-t-0 md:border-l-4 md:px-14 md:pl-24 lg:py-16 overflow-hidden min-h-[460px] md:min-h-[580px]"
    >
      {/* Plane 0: Architectural blueprint drafting backdrop */}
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
          sizes="(max-width: 768px) 100vw, 45vw"
          className="object-cover object-center opacity-85"
          priority
        />
      </div>

      {/* Subtle screenprint dot grain overlay */}
      <div
        className="pointer-events-none absolute inset-0 z-[1] opacity-[0.14]"
        style={{
          backgroundImage: "radial-gradient(#EDEAE2 1.2px, transparent 1.2px)",
          backgroundSize: "9px 9px",
        }}
        aria-hidden="true"
      />

      {/* Top metadata rail */}
      <div
        className="relative z-20 flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.16em] text-[#B8B5AD]"
        aria-hidden="true"
      >
        <span>SYS.EDITION_26</span>
        <span className="text-[#E06B56] font-bold">ACTION // 構築</span>
      </div>

      {/* Plane 1: Transparent RGBA brutalist isometric monolith */}
      <div className="relative z-10 my-4 flex flex-1 items-center justify-center">
        <div
          ref={midLayerRef}
          className="relative w-full max-w-[330px] sm:max-w-[370px] lg:max-w-[410px] aspect-[3/4] will-change-transform"
        >
          <Image
            src="/hero/hero-monolith.webp"
            alt="Isometric architectural illustration representing custom web design and systems engineering"
            fill
            sizes="(max-width: 768px) 82vw, 34vw"
            className="object-contain object-center drop-shadow-[0_18px_28px_rgba(0,0,0,0.45)] select-none pointer-events-none"
            priority
          />
        </div>

        {/* Plane 2: Floating editorial monogram badge & registration ticks */}
        <div
          ref={foreLayerRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 will-change-transform"
        >
          {/* Floating JP stamp (upper right of monolith) */}
          <span className="jp-accent absolute top-3 right-1 sm:right-4 border-[3px] border-[#FAFAF8] bg-[#9A3221] px-2.5 py-1 text-lg sm:text-xl font-black leading-none tracking-[0.12em] text-[#FAFAF8] -rotate-3 shadow-[5px_5px_0_#0A0A0A]">
            自己紹介
          </span>

          {/* Crisp studio plate (bottom left) */}
          <div className="absolute bottom-2 left-0 sm:left-2 border-[3px] border-[#EDEAE2] bg-[#1C1C20]/95 px-3 py-2 shadow-[5px_5px_0_#E06B56]">
            <div className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#E06B56] leading-none mb-1">
              STUDIO MONOGRAM
            </div>
            <div className="flex items-baseline gap-2.5">
              <span
                className="text-2xl leading-none tracking-[0.04em] text-[#FAFAF8]"
                style={{ fontFamily: "var(--font-manga-heading)" }}
              >
                [JA]
              </span>
              <span className="jp-accent text-xs font-black tracking-[0.14em] text-[#EDEAE2]/85">
                設計と実装
              </span>
            </div>
          </div>

          {/* Minimal drafting corner crosshair */}
          <span className="absolute top-12 left-2 font-mono text-xs text-[#E06B56]/75 leading-none">
            +
          </span>
          <span className="absolute bottom-14 right-3 font-mono text-xs text-[#EDEAE2]/50 leading-none">
            +
          </span>
        </div>
      </div>

      {/* Bottom stats rail */}
      <div
        className="relative z-20 flex items-center justify-between border-t border-dashed border-[#FAFAF8]/40 pt-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[#FAFAF8]"
        aria-hidden="true"
      >
        <span>50+ SITES SHIPPED</span>
        <span>95% CLIENT RETENTION</span>
      </div>
    </div>
  );
}
