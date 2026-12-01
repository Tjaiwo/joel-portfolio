"use client";

import { useEffect, useState } from "react";
import { m, AnimatePresence } from "framer-motion";

const STORAGE_KEY = "ja:intro-played";

type IntroPhase = "idle" | "charge" | "slash" | "split" | "done";

export function NinjaPreloader() {
  const [phase, setPhase] = useState<IntroPhase>("idle");

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let alreadyPlayed = false;
    try {
      alreadyPlayed = window.sessionStorage.getItem(STORAGE_KEY) === "1";
    } catch {
      alreadyPlayed = false;
    }

    if (prefersReduced || alreadyPlayed) {
      delete document.documentElement.dataset.preloaderLock;
      setPhase("done");
      return;
    }

    document.documentElement.dataset.preloaderLock = "1";
    setPhase("charge");

    const slashTimer = window.setTimeout(() => {
      setPhase("slash");
    }, 550);

    const splitTimer = window.setTimeout(() => {
      setPhase("split");
    }, 880);

    const doneTimer = window.setTimeout(() => {
      try {
        window.sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        // Ignore storage errors in restricted contexts
      }
      delete document.documentElement.dataset.preloaderLock;
      setPhase("done");
    }, 1420);

    return () => {
      window.clearTimeout(slashTimer);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
      delete document.documentElement.dataset.preloaderLock;
    };
  }, []);

  if (phase === "idle" || phase === "done") {
    return null;
  }

  const isSplitting = phase === "split";
  const showSlash = phase === "slash" || phase === "split";

  return (
    <AnimatePresence>
      <div
        aria-hidden="true"
        data-preloader-phase={phase}
        style={{ clipPath: "inset(0)" }}
        className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
          isSplitting ? "pointer-events-none" : "pointer-events-auto"
        }`}
      >
        {/* Top-left triangular half */}
        <m.div
          initial={{ x: 0, y: 0 }}
          animate={isSplitting ? { x: "-105%", y: "-105%" } : { x: 0, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-[#0A0A0A]"
          style={{
            clipPath: "polygon(0 0, 100% 0, 0 100%)",
          }}
        >
          {/* Left ninja blade silhouette accent */}
          <svg
            viewBox="0 0 240 240"
            className="absolute top-6 left-6 w-28 h-28 md:w-40 md:h-40 text-[#E06B56]/30"
            fill="currentColor"
          >
            <polygon points="0,0 220,24 92,92 24,220" />
            <polygon points="48,48 160,82 82,160" className="text-[#FAFAF8]/15" fill="currentColor" />
          </svg>
        </m.div>

        {/* Bottom-right triangular half */}
        <m.div
          initial={{ x: 0, y: 0 }}
          animate={isSplitting ? { x: "105%", y: "105%" } : { x: 0, y: 0 }}
          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 bg-[#0A0A0A]"
          style={{
            clipPath: "polygon(100% 0, 100% 100%, 0 100%)",
          }}
        >
          {/* Right ninja blade silhouette accent */}
          <svg
            viewBox="0 0 240 240"
            className="absolute bottom-6 right-6 w-28 h-28 md:w-40 md:h-40 text-[#E06B56]/30"
            fill="currentColor"
          >
            <polygon points="240,240 20,216 148,148 216,20" />
            <polygon points="192,192 80,158 158,80" className="text-[#FAFAF8]/15" fill="currentColor" />
          </svg>
        </m.div>

        {/* Center [JA] + Awakening Japanese Kanji emblem */}
        <m.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={
            isSplitting
              ? { opacity: 0, scale: 1.08 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 pointer-events-none"
        >
          <span
            className="text-[clamp(3.75rem,12vw,7.5rem)] leading-none tracking-[-0.02em] text-[#FAFAF8]"
            style={{ fontFamily: "var(--font-manga-heading)" }}
          >
            [JA]
          </span>
          <span
            className="jp-accent text-xl md:text-2xl font-black tracking-[0.25em] text-[#E06B56]"
            style={{ fontFamily: "var(--font-manga-jp)" }}
          >
            覚醒
          </span>
        </m.div>

        {/* Diagonal crimson ninja katana slash */}
        {showSlash && (
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full pointer-events-none"
          >
            <m.line
              x1="100"
              y1="0"
              x2="0"
              y2="100"
              stroke="#E06B56"
              strokeWidth="2.2"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={
                isSplitting
                  ? { pathLength: 1, opacity: 0 }
                  : { pathLength: 1, opacity: 1 }
              }
              transition={{ duration: 0.2, ease: "easeOut" }}
            />
            <m.line
              x1="100"
              y1="0"
              x2="0"
              y2="100"
              stroke="#FAFAF8"
              strokeWidth="0.7"
              initial={{ pathLength: 0, opacity: 1 }}
              animate={
                isSplitting
                  ? { pathLength: 1, opacity: 0 }
                  : { pathLength: 1, opacity: 1 }
              }
              transition={{ duration: 0.18, ease: "easeOut" }}
            />
          </svg>
        )}
      </div>
    </AnimatePresence>
  );
}
