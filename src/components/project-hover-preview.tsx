"use client";

import { useEffect, useRef, useState } from "react";

const PANEL_FALLBACK_HEIGHT = 240;
const TOP_CLAMP = 88;
const BOTTOM_CLAMP = 24;
const LERP_TAU_SEC = 0.14;

/**
 * Single desktop-only right-side hover preview panel for STAGE project cards.
 * Uses event delegation on [data-stage-grid], clip-path reveal on first open,
 * image crossfade on subsequent cards, and rAF lerp for vertical row tracking.
 */
export function ProjectHoverPreview() {
  const [canMountPanel, setCanMountPanel] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const fineHover =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      window.innerWidth >= 768;

    if (!fineHover) {
      setCanMountPanel(false);
      return;
    }
    setCanMountPanel(true);
  }, []);

  useEffect(() => {
    if (!canMountPanel) return;

    const panelEl = panelRef.current;
    const imgEl = imgRef.current;
    const stageGrid = document.querySelector<HTMLElement>("[data-stage-grid]");
    if (!panelEl || !imgEl || !stageGrid) return;

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      panelEl.style.opacity = "0";
      panelEl.style.pointerEvents = "none";
      return;
    }

    let isOpen = false;
    let currentSrc = "";
    let currentY = 0;
    let targetY = 0;
    let rafId: number | null = null;
    let openRafId: number | null = null;
    let lastTime = 0;

    const stopLerp = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTime = 0;
    };

    const startLerp = () => {
      if (rafId !== null) return;
      lastTime = performance.now();
      const tick = (now: number) => {
        const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
        lastTime = now;
        const alpha = 1 - Math.exp(-dt / LERP_TAU_SEC);
        currentY += (targetY - currentY) * alpha;

        if (Math.abs(targetY - currentY) < 0.5) {
          currentY = targetY;
          panelEl.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
          rafId = null;
          return;
        }

        panelEl.style.transform = `translate3d(0, ${currentY.toFixed(2)}px, 0)`;
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    };

    const onPointerOver = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      if (window.innerWidth < 768) return;
      if (stageGrid.closest("[hidden]")) return;

      const card = (e.target as Element | null)?.closest<HTMLElement>(".lp-card");
      if (!card || !stageGrid.contains(card)) return;

      const previewEl = card.querySelector<HTMLElement>("[data-preview]");
      const previewSrc = previewEl?.dataset.preview;
      if (!previewSrc) return;

      const cardRect = card.getBoundingClientRect();
      const panelH = panelEl.offsetHeight || PANEL_FALLBACK_HEIGHT;
      const maxTop = Math.max(TOP_CLAMP, window.innerHeight - panelH - BOTTOM_CLAMP);
      const clampedY = Math.max(
        TOP_CLAMP,
        Math.min(maxTop, cardRect.top + cardRect.height / 2 - panelH / 2)
      );

      if (!isOpen) {
        isOpen = true;
        currentY = clampedY;
        targetY = clampedY;
        panelEl.style.transform = `translate3d(0, ${clampedY.toFixed(2)}px, 0)`;
        panelEl.style.backgroundImage = "";

        if (openRafId !== null) {
          cancelAnimationFrame(openRafId);
        }
        imgEl.style.transition = "none";
        imgEl.style.clipPath = "inset(50% 50% 50% 50% round 8px)";
        imgEl.style.transform = "scale(1.08)";
        imgEl.style.opacity = "1";
        imgEl.src = previewSrc;
        currentSrc = previewSrc;
        void imgEl.offsetWidth;

        panelEl.style.opacity = "1";
        openRafId = requestAnimationFrame(() => {
          imgEl.style.transition =
            "clip-path 0.75s var(--ease-editorial), transform 0.75s var(--ease-editorial), opacity var(--duration-fast) var(--ease-editorial)";
          imgEl.style.clipPath = "inset(0% 0% 0% 0% round 8px)";
          imgEl.style.transform = "scale(1)";
          openRafId = null;
        });
        return;
      }

      targetY = clampedY;
      startLerp();

      if (previewSrc !== currentSrc) {
        panelEl.style.backgroundImage = currentSrc ? `url("${currentSrc}")` : "";
        imgEl.style.transition = "none";
        imgEl.style.clipPath = "inset(0% 0% 0% 0% round 8px)";
        imgEl.style.transform = "scale(1)";
        imgEl.style.opacity = "0";
        imgEl.src = previewSrc;
        currentSrc = previewSrc;
        void imgEl.offsetWidth;
        imgEl.style.transition = "opacity var(--duration-fast) var(--ease-editorial)";
        imgEl.style.opacity = "1";
      }
    };

    const closePanel = () => {
      isOpen = false;
      stopLerp();
      if (openRafId !== null) {
        cancelAnimationFrame(openRafId);
        openRafId = null;
      }
      panelEl.style.opacity = "0";
    };

    const onResize = () => {
      if (window.innerWidth < 768) {
        closePanel();
        setCanMountPanel(false);
      }
    };

    stageGrid.addEventListener("pointerover", onPointerOver);
    stageGrid.addEventListener("pointerleave", closePanel);
    window.addEventListener("resize", onResize);

    return () => {
      stopLerp();
      if (openRafId !== null) cancelAnimationFrame(openRafId);
      stageGrid.removeEventListener("pointerover", onPointerOver);
      stageGrid.removeEventListener("pointerleave", closePanel);
      window.removeEventListener("resize", onResize);
    };
  }, [canMountPanel]);

  if (!canMountPanel) return null;

  return (
    <div
      ref={panelRef}
      className="preview-panel"
      aria-hidden="true"
      style={{ opacity: 0, pointerEvents: "none" }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={imgRef} alt="" className="preview-panel-img" />
    </div>
  );
}
