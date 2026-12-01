"use client";

import { Component, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";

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

function SamuraiStandby() {
  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-transparent pointer-events-none"
    >
      <span
        className="jp-accent text-4xl md:text-6xl font-black text-[var(--primary)] opacity-25 select-none"
        style={{ fontFamily: "var(--font-manga-jp)" }}
      >
        侍
      </span>
    </div>
  );
}

const LazySamuraiScene = dynamic(() => import("@/components/samurai-scene"), {
  ssr: false,
  loading: () => <SamuraiStandby />,
});

const REACTION_BUBBLES = [
  { sfx: "ドン!", text: "Let's ship." },
  { sfx: "おい!", text: "Stay sharp." },
  { sfx: "シャキーン!", text: "Built to convert." },
];

export function SamuraiAvatar({
  scrollProgress,
  guideKanji = "案内人",
}: {
  scrollProgress?: number;
  guideKanji?: string;
}) {
  const [sceneReady, setSceneReady] = useState(false);
  const [reaction, setReaction] = useState<{ sfx: string; text: string } | null>(null);
  const [lastReaction, setLastReaction] = useState<"idle" | "slash" | "bubble">("idle");
  const bubbleTimerRef = useRef<number | null>(null);

  // Defer WebGL initialization until after initial paint / idle so LCP and TBT stay unblocked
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
        // Leave standby card when WebGL is unavailable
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

  const handleSamuraiClick = () => {
    if (Math.random() < 0.5) {
      setLastReaction("slash");
      window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
      return;
    }

    const pick =
      REACTION_BUBBLES[Math.floor(Math.random() * REACTION_BUBBLES.length)] ||
      REACTION_BUBBLES[0];
    setReaction(pick);
    setLastReaction("bubble");

    if (bubbleTimerRef.current !== null) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => {
      bubbleTimerRef.current = null;
      setReaction(null);
    }, 2400);
  };

  return (
    <div
      aria-hidden="true"
      data-samurai-hud="true"
      data-samurai-last-reaction={lastReaction}
      className="samurai-hud-dock pointer-events-none fixed bottom-4 right-4 z-[45] w-[120px] h-[150px] md:bottom-8 md:right-8 md:w-[250px] md:h-[300px]"
    >
      <div className="manga-panel pointer-events-none relative w-full h-full !p-1 md:!p-1.5 !overflow-visible">
        {/* Manga Speech Bubble Popup */}
        {reaction && (
          <div
            data-samurai-speech-bubble="true"
            className="pointer-events-none absolute -top-12 right-0 md:-top-14 md:right-2 z-30 whitespace-nowrap bg-[var(--card)] text-[var(--foreground)] border-[3px] border-[var(--border)] shadow-[4px_4px_0_var(--border)] px-2.5 py-1 md:px-3 md:py-1.5"
          >
            <span
              className="jp-accent mr-1.5 text-xs md:text-sm font-black text-[var(--primary)]"
              style={{ fontFamily: "var(--font-manga-jp)" }}
            >
              {reaction.sfx}
            </span>
            <span
              className="text-[11px] md:text-xs font-bold uppercase tracking-[0.06em]"
              style={{ fontFamily: "var(--font-sans)" }}
            >
              {reaction.text}
            </span>
            <span
              aria-hidden="true"
              className="absolute -bottom-2 right-5 md:right-8 w-3 h-3 bg-[var(--card)] border-r-[3px] border-b-[3px] border-[var(--border)] rotate-45"
            />
          </div>
        )}

        {/* Clipped inner canvas viewport */}
        <div className="pointer-events-none relative w-full h-full overflow-hidden bg-[var(--card)]">
          {/* Halftone Screentone Background */}
          <div
            className="halftone pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(var(--border) 1.25px, transparent 1.25px)",
              backgroundSize: "5px 5px",
              opacity: 0.18,
            }}
          />

          {/* Top Noto Sans JP Guide Label */}
          <div
            className="jp-accent pointer-events-none absolute top-1.5 left-1.5 md:top-2.5 md:left-2.5 z-20 px-1.5 py-0.5 md:px-2 md:py-1 bg-[#0A0A0A] text-[#FAFAF8] border border-[var(--primary)] text-[10px] md:text-xs font-black leading-none tracking-[0.12em] select-none"
            style={{ fontFamily: "var(--font-manga-jp)" }}
          >
            {guideKanji}
          </div>

          {/* Interactive R3F Procedural Samurai Canvas */}
          {sceneReady ? (
            <SamuraiErrorBoundary fallback={<SamuraiStandby />}>
              <Suspense fallback={<SamuraiStandby />}>
                <LazySamuraiScene
                  scrollProgress={scrollProgress}
                  onSamuraiClick={handleSamuraiClick}
                />
              </Suspense>
            </SamuraiErrorBoundary>
          ) : (
            <SamuraiStandby />
          )}
        </div>
      </div>
    </div>
  );
}
