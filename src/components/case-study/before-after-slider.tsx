"use client";

import { useCallback, useRef, useState } from "react";
import { ArrowLeftRight } from "lucide-react";

export interface BeforeAfterImage {
  src: string;
  alt: string;
  label?: string;
}

interface BeforeAfterSliderProps {
  id: string;
  heading?: string;
  description?: string;
  before: BeforeAfterImage;
  after: BeforeAfterImage;
  caption?: string;
  initialPosition?: number;
  panelLabel: string;
  alignClass: string;
}

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

/**
 * Interactive pointer- and keyboard-accessible Before/After screenshot comparison slider.
 * Renders the former and redesigned states aligned edge-to-edge using horizontal clip-path masking.
 */
export function BeforeAfterSlider({
  id,
  heading,
  description,
  before,
  after,
  caption,
  initialPosition = 50,
  panelLabel,
  alignClass,
}: BeforeAfterSliderProps) {
  const [position, setPosition] = useState<number>(() => clampPercent(initialPosition));
  const stageRef = useRef<HTMLDivElement>(null);
  const draggingRef = useRef(false);

  const beforeLabel = before.label ?? "Before";
  const afterLabel = after.label ?? "After — Redesign";

  const updateFromClientX = useCallback((clientX: number) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width <= 0) return;
    const next = ((clientX - rect.left) / rect.width) * 100;
    setPosition(clampPercent(next));
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    draggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  };

  const stopDragging = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 15 : 5;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      setPosition((p) => clampPercent(p - step));
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      setPosition((p) => clampPercent(p + step));
    } else if (e.key === "Home") {
      e.preventDefault();
      setPosition(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setPosition(100);
    }
  };

  return (
    <section
      id={id}
      data-panel-label={panelLabel}
      className={`manga-panel-labeled manga-gutter w-full scroll-mt-20 space-y-6 p-6 sm:p-10 ${alignClass}`}
    >
      {(heading || description) && (
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {heading && (
              <h2
                className="text-3xl font-normal uppercase tracking-[0.02em] sm:text-5xl"
                style={{ fontFamily: "var(--font-manga-heading)" }}
              >
                {heading}
              </h2>
            )}
            {description && (
              <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
                {description}
              </p>
            )}
          </div>

          <div
            className="flex shrink-0 flex-wrap items-center gap-2 font-mono text-xs font-bold uppercase tracking-[0.08em]"
            role="group"
            aria-label="Comparison view presets"
          >
            <button
              type="button"
              onClick={() => setPosition(100)}
              className={`border-2 border-[var(--border)] px-3 py-1.5 transition-colors cursor-pointer ${
                position >= 95
                  ? "bg-[#0A0A0A] text-[#FAFAF8]"
                  : "bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--card)]"
              }`}
            >
              {beforeLabel}
            </button>
            <button
              type="button"
              onClick={() => setPosition(50)}
              className={`border-2 border-[var(--border)] px-3 py-1.5 transition-colors cursor-pointer ${
                position > 40 && position < 60
                  ? "bg-[#0A0A0A] text-[#FAFAF8]"
                  : "bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--card)]"
              }`}
            >
              50 / 50
            </button>
            <button
              type="button"
              onClick={() => setPosition(0)}
              className={`border-2 border-[var(--border)] px-3 py-1.5 transition-colors cursor-pointer ${
                position <= 5
                  ? "bg-[var(--primary)] text-[var(--primary-foreground)]"
                  : "bg-[var(--background)] text-[var(--foreground)] hover:bg-[var(--card)]"
              }`}
            >
              {afterLabel}
            </button>
          </div>
        </div>
      )}

      <figure className="relative">
        <div className="manga-img-shadow">
          <div className="manga-img-frame">
            <div className="manga-img-inner">
              <div
                ref={stageRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={stopDragging}
                onPointerCancel={stopDragging}
                style={{ touchAction: "pan-y" }}
                className="relative aspect-[16/10] w-full overflow-hidden select-none cursor-ew-resize bg-[#0A0A0A]"
              >
                {/* Bottom layer: redesigned (After) view */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={after.src}
                  alt={after.alt}
                  draggable={false}
                  loading="lazy"
                  className="pointer-events-none block h-full w-full select-none object-cover object-top"
                />

                {/* Top layer: former (Before) view clipped horizontally without distortion */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={before.src}
                    alt={before.alt}
                    draggable={false}
                    loading="lazy"
                    className="block h-full w-full select-none object-cover object-top"
                  />
                </div>

                {/* Corner labels */}
                {position > 8 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-3 z-10 border-2 border-[var(--border)] bg-[#0A0A0A]/90 px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[#FAFAF8]"
                  >
                    {beforeLabel}
                  </span>
                )}
                {position < 92 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 right-3 z-10 border-2 border-[var(--border)] bg-[var(--primary)] px-2.5 py-1 font-mono text-[11px] font-bold uppercase tracking-[0.12em] text-[var(--primary-foreground)]"
                  >
                    {afterLabel}
                  </span>
                )}

                {/* Vertical divider & interactive handle */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 z-20 -translate-x-1/2"
                  style={{ left: `${position}%` }}
                >
                  <div className="mx-auto h-full w-[3px] bg-[var(--border)] shadow-[0_0_0_1px_rgba(250,250,248,0.85)]" />
                </div>

                <button
                  type="button"
                  role="slider"
                  aria-label={`Compare ${beforeLabel} and ${afterLabel}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(position)}
                  onKeyDown={handleKeyDown}
                  style={{ left: `${position}%`, touchAction: "none" }}
                  className="absolute top-1/2 z-30 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center border-[3px] border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-[4px_4px_0_var(--border)] transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)] cursor-ew-resize"
                >
                  <ArrowLeftRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {caption && (
                <figcaption className="border-t-4 border-[var(--border)] bg-[var(--card)] px-4 py-3 text-sm text-muted-foreground">
                  {caption}
                </figcaption>
              )}
            </div>
          </div>
        </div>
      </figure>
    </section>
  );
}
