"use client";

import { Component, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { THEME_CHANGE_EVENT } from "@/components/coffee-toggle";
import type { AttireTone } from "@/components/samurai-scene";

class SamuraiErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function NinjaStandby() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 flex items-center justify-center bg-transparent"
    >
      <span
        className="jp-accent text-3xl md:text-5xl font-black text-[var(--primary)] opacity-35 select-none drop-shadow-[2px_2px_0_#0A0A0A]"
        style={{ fontFamily: "var(--font-manga-jp)" }}
      >
        忍
      </span>
    </div>
  );
}

const LazySamuraiScene = dynamic(() => import("@/components/samurai-scene"), {
  ssr: false,
  loading: () => <NinjaStandby />,
});

const REACTION_BUBBLES = [
  { sfx: "シュッ!", text: "Ninpo!" },
  { sfx: "ドン!", text: "Let's ship." },
  { sfx: "シャキーン!", text: "Stay sharp." },
];

// Waypoints sweep cleanly left <-> right across sections on scroll (0..1)
const SCROLL_WAYPOINTS = [
  { t: 0.0, x: 0.86, y: 0.62 },
  { t: 0.18, x: 0.04, y: 0.45 },
  { t: 0.38, x: 0.86, y: 0.36 },
  { t: 0.58, x: 0.05, y: 0.56 },
  { t: 0.78, x: 0.85, y: 0.28 },
  { t: 1.0, x: 0.84, y: 0.62 },
];

const CHECKPOINTS = [0.14, 0.32, 0.5, 0.68, 0.85];

function interpolatePos(t: number, vw: number, vh: number, mobile: boolean) {
  const boxW = mobile ? 96 : 148;
  const boxH = mobile ? 116 : 176;
  const padX = mobile ? 10 : 20;
  const topSafe = mobile ? 76 : 92;
  const bottomSafe = mobile ? 92 : 108;

  const clampedT = Math.min(1, Math.max(0, t));
  let segStart = SCROLL_WAYPOINTS[0];
  let segEnd = SCROLL_WAYPOINTS[SCROLL_WAYPOINTS.length - 1];
  for (let i = 0; i < SCROLL_WAYPOINTS.length - 1; i++) {
    if (clampedT >= SCROLL_WAYPOINTS[i].t && clampedT <= SCROLL_WAYPOINTS[i + 1].t) {
      segStart = SCROLL_WAYPOINTS[i];
      segEnd = SCROLL_WAYPOINTS[i + 1];
      break;
    }
  }
  const span = Math.max(0.0001, segEnd.t - segStart.t);
  const local = (clampedT - segStart.t) / span;
  const smooth = local * local * (3 - 2 * local);

  const rx = segStart.x + (segEnd.x - segStart.x) * smooth;
  const ry = segStart.y + (segEnd.y - segStart.y) * smooth;

  const usableW = Math.max(0, vw - boxW - padX * 2);
  const usableH = Math.max(0, vh - boxH - topSafe - bottomSafe);

  const x = Math.round(padX + rx * usableW);
  const y = Math.round(topSafe + ry * usableH);
  return { x, y, boxW, boxH, rx };
}

function getCheckpointBand(t: number) {
  let band = 0;
  for (let i = 0; i < CHECKPOINTS.length; i++) {
    if (t >= CHECKPOINTS[i]) band = i + 1;
  }
  return band;
}

function sampleBackdropAttire(cx: number, cy: number): AttireTone {
  const isDarkTheme = document.documentElement.classList.contains("dark");
  if (typeof document.elementsFromPoint !== "function") {
    return isDarkTheme ? "white" : "black";
  }

  const stack = document.elementsFromPoint(cx, cy);
  for (const el of stack) {
    if (el.closest("[data-samurai-hud]")) continue;
    const bg = getComputedStyle(el).backgroundColor;
    const m = bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) continue;
    const alpha = m[4] !== undefined ? parseFloat(m[4]) : 1;
    if (alpha <= 0.35) continue;
    const luminance = 0.299 * Number(m[1]) + 0.587 * Number(m[2]) + 0.114 * Number(m[3]);
    return luminance < 128 ? "white" : "black";
  }

  return isDarkTheme ? "white" : "black";
}

export function SamuraiAvatar({ scrollProgress }: { scrollProgress?: number }) {
  const pathname = usePathname();
  const [sceneReady, setSceneReady] = useState(false);
  const [attireTone, setAttireTone] = useState<AttireTone>("black");
  const [reaction, setReaction] = useState<{ sfx: string; text: string } | null>(null);
  const [lastReaction, setLastReaction] = useState<"idle" | "flip" | "slash" | "bubble">("idle");
  const [pos, setPos] = useState({ x: 1120, y: 460, boxW: 148, boxH: 176, rx: 0.86 });
  const [reducedMotion, setReducedMotion] = useState(false);

  const bubbleTimerRef = useRef<number | null>(null);
  const lastBandRef = useRef(0);
  const lastXRef = useRef<number | null>(null);
  const posRef = useRef(pos);
  posRef.current = pos;

  const refreshContrastAt = useCallback((p: { x: number; y: number; boxW: number; boxH: number }) => {
    const cx = Math.min(window.innerWidth - 2, Math.max(2, p.x + p.boxW * 0.5));
    const cy = Math.min(window.innerHeight - 2, Math.max(2, p.y + p.boxH * 0.5));
    setAttireTone(sampleBackdropAttire(cx, cy));
  }, []);

  useEffect(() => {
    const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(rm);

    let contrastTimer: number | null = null;
    const updateLayout = (fireCheckpoints: boolean) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const mobile = vw < 768;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      const t =
        typeof scrollProgress === "number"
          ? scrollProgress
          : Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const next = interpolatePos(t, vw, vh, mobile);
      if (lastXRef.current !== null && !rm) {
        const dx = next.x - lastXRef.current;
        if (Math.abs(dx) > 4) {
          window.dispatchEvent(
            new CustomEvent("ja-ninja-dash", { detail: { dir: dx > 0 ? 1 : -1 } })
          );
        }
      }
      lastXRef.current = next.x;
      setPos(next);
      refreshContrastAt(next);

      // Re-sample once CSS translate3d settles on the destination section
      if (contrastTimer !== null) window.clearTimeout(contrastTimer);
      contrastTimer = window.setTimeout(() => {
        contrastTimer = null;
        refreshContrastAt(next);
      }, 300);

      if (fireCheckpoints && !rm) {
        const band = getCheckpointBand(t);
        if (band !== lastBandRef.current) {
          lastBandRef.current = band;
          if (band % 2 === 0 || band === 5) {
            window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
          }
          if (band >= 2) {
            window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
          }
        }
      }
    };

    updateLayout(false);

    const onScroll = () => updateLayout(true);
    const onResize = () => updateLayout(false);
    const onThemeSync = () => refreshContrastAt(posRef.current);

    const classObserver = new MutationObserver(() => {
      refreshContrastAt(posRef.current);
    });
    classObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener(THEME_CHANGE_EVENT, onThemeSync);

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener(THEME_CHANGE_EVENT, onThemeSync);
      classObserver.disconnect();
      if (contrastTimer !== null) window.clearTimeout(contrastTimer);
    };
  }, [scrollProgress, refreshContrastAt]);

  // Re-sample contrast after route transitions settle
  useEffect(() => {
    const id = window.setTimeout(() => {
      refreshContrastAt(posRef.current);
    }, 120);
    return () => window.clearTimeout(id);
  }, [pathname, refreshContrastAt]);

  // Defer WebGL mount until after initial paint / idle so LCP & TBT stay unblocked
  useEffect(() => {
    let cancelled = false;
    let timeoutId: number | null = null;
    let idleId: number | null = null;

    const enable = () => {
      if (cancelled) return;
      try {
        const probe = document.createElement("canvas");
        const hasWebGl = Boolean(probe.getContext("webgl2") || probe.getContext("webgl"));
        if (hasWebGl) setSceneReady(true);
      } catch {
        // Keep lightweight standby badge if WebGL is unavailable
      }
    };

    const win = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };

    if (typeof win.requestIdleCallback === "function") {
      idleId = win.requestIdleCallback(enable, { timeout: 650 });
    } else {
      timeoutId = window.setTimeout(enable, 450);
    }

    return () => {
      cancelled = true;
      if (idleId !== null && typeof win.cancelIdleCallback === "function") {
        win.cancelIdleCallback(idleId);
      }
      if (timeoutId !== null) window.clearTimeout(timeoutId);
      if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    };
  }, []);

  const showBubble = () => {
    const pick =
      REACTION_BUBBLES[Math.floor(Math.random() * REACTION_BUBBLES.length)] ||
      REACTION_BUBBLES[0];
    setReaction(pick);
    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      bubbleTimerRef.current = null;
      setReaction(null);
    }, 2200);
  };

  const handleNinjaClick = () => {
    const roll = Math.random();
    if (roll < 0.34) {
      setLastReaction("flip");
      window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
      return;
    }
    if (roll < 0.67) {
      setLastReaction("slash");
      window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
      return;
    }
    setLastReaction("bubble");
    window.dispatchEvent(new CustomEvent("ja-ninja-flip"));
    showBubble();
  };

  const onLeftSide = pos.rx < 0.45;

  return (
    <div
      aria-hidden="true"
      data-samurai-hud="true"
      data-samurai-attire={attireTone}
      data-samurai-last-reaction={lastReaction}
      className="samurai-hud-dock pointer-events-none fixed inset-0 z-[45] overflow-hidden bg-transparent"
    >
      <div
        data-samurai-mover="true"
        className="pointer-events-none absolute top-0 left-0 bg-transparent"
        style={{
          width: `${pos.boxW}px`,
          height: `${pos.boxH}px`,
          transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
          transition: reducedMotion
            ? "none"
            : "transform 280ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Side-aware floating comic speech bubble */}
        {reaction && (
          <div
            data-samurai-speech-bubble="true"
            className={`pointer-events-none absolute -top-11 z-30 whitespace-nowrap bg-[var(--card)] text-[var(--foreground)] border-[3px] border-[var(--border)] shadow-[4px_4px_0_var(--border)] px-2.5 py-1 ${
              onLeftSide ? "left-0" : "right-0"
            }`}
          >
            <span
              className="jp-accent mr-1.5 text-xs font-black text-[var(--primary)]"
              style={{ fontFamily: "var(--font-manga-jp)" }}
            >
              {reaction.sfx}
            </span>
            <span
              className="text-[11px] font-bold uppercase tracking-[0.06em]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {reaction.text}
            </span>
            <span
              aria-hidden="true"
              className={`absolute -bottom-2 w-2.5 h-2.5 bg-[var(--card)] border-r-[3px] border-b-[3px] border-[var(--border)] rotate-45 ${
                onLeftSide ? "left-6" : "right-6"
              }`}
            />
          </div>
        )}

        {/* Transparent Floating Interactive 3D Ninja Canvas */}
        {sceneReady ? (
          <SamuraiErrorBoundary fallback={<NinjaStandby />}>
            <Suspense fallback={<NinjaStandby />}>
              <LazySamuraiScene
                scrollProgress={scrollProgress}
                attireTone={attireTone}
                onSamuraiClick={handleNinjaClick}
              />
            </Suspense>
          </SamuraiErrorBoundary>
        ) : (
          <NinjaStandby />
        )}
      </div>
    </div>
  );
}
