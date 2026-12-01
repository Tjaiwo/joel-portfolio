"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

type PreloaderPhase = "idle" | "dash" | "strike" | "split" | "done" | "reduced";

const JAGGED_LEFT_CLIP =
  "polygon(0% 0%, 100% 0%, 78% 22%, 82% 28%, 54% 52%, 58% 58%, 28% 82%, 32% 88%, 0% 100%)";

const JAGGED_RIGHT_CLIP =
  "polygon(100% 0%, 100% 100%, 0% 100%, 32% 88%, 28% 82%, 58% 58%, 54% 52%, 82% 28%, 78% 22%)";

function NinjaLeftSvg() {
  return (
    <svg
      viewBox="0 0 280 220"
      aria-hidden="true"
      className="w-44 h-36 sm:w-64 sm:h-52 md:w-80 md:h-64 overflow-visible"
    >
      {/* Flowing headband tails */}
      <path
        d="M 88 58 C 52 48, 26 36, 6 22 C 32 30, 56 38, 92 48 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="1.5"
      />
      <path
        d="M 86 64 C 54 62, 30 56, 10 46 C 34 50, 58 52, 88 58 Z"
        fill="#0A0A0A"
      />
      {/* Crouched agile Ninja silhouette facing right with drawn Katana */}
      <path
        d="M 104 42 C 117 42, 126 51, 126 63 C 126 73, 118 81, 108 82 L 136 96 L 166 86 L 172 95 L 144 110 L 164 166 L 143 173 L 118 134 L 74 176 L 52 167 L 88 118 L 48 112 L 42 97 L 86 86 C 86 64, 90 42, 104 42 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Katana blade extending aggressively right toward cross point */}
      <path
        d="M 164 88 L 274 52 L 266 64 L 168 96 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="2"
      />
      {/* Tsuba guard & eye glint */}
      <rect x="160" y="82" width="6" height="16" transform="rotate(-18 163 90)" fill="#FAFAF8" />
      <polygon points="111,61 122,59 119,65" fill="#FAFAF8" />
    </svg>
  );
}

function NinjaRightSvg() {
  return (
    <svg
      viewBox="0 0 280 220"
      aria-hidden="true"
      className="w-44 h-36 sm:w-64 sm:h-52 md:w-80 md:h-64 overflow-visible"
    >
      {/* Flowing scarf tail trailing right */}
      <path
        d="M 192 58 C 228 48, 254 36, 274 22 C 248 30, 224 38, 188 48 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="1.5"
      />
      <path
        d="M 194 64 C 226 62, 250 56, 270 46 C 246 50, 222 52, 192 58 Z"
        fill="#0A0A0A"
      />
      {/* Mirrored mid-leap Ninja silhouette facing left */}
      <path
        d="M 176 38 C 163 38, 154 47, 154 59 C 154 69, 162 77, 172 78 L 144 92 L 114 82 L 108 91 L 136 106 L 116 152 L 136 160 L 162 124 L 204 170 L 226 160 L 192 114 L 232 106 L 238 91 L 194 82 C 194 60, 190 38, 176 38 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Katana blade slashing inward left toward cross point */}
      <path
        d="M 116 84 L 6 122 L 14 134 L 112 92 Z"
        fill="#0A0A0A"
        stroke="#FAFAF8"
        strokeWidth="2"
      />
      {/* Tsuba guard & eye glint */}
      <rect x="112" y="79" width="6" height="16" transform="rotate(20 115 87)" fill="#FAFAF8" />
      <polygon points="169,57 158,55 161,61" fill="#FAFAF8" />
    </svg>
  );
}

export function NinjaPreloader() {
  const [phase, setPhase] = useState<PreloaderPhase>("idle");
  const [redFlash, setRedFlash] = useState(false);

  useEffect(() => {
    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReduced) {
      setPhase("reduced");
      document.body.style.overflow = "hidden";
      document.documentElement.dataset.preloaderLock = "1";
      const doneReduced = window.setTimeout(() => {
        document.body.style.overflow = "auto";
        delete document.documentElement.dataset.preloaderLock;
        setPhase("done");
      }, 300);
      return () => {
        window.clearTimeout(doneReduced);
        document.body.style.overflow = "auto";
        delete document.documentElement.dataset.preloaderLock;
      };
    }

    document.body.style.overflow = "hidden";
    document.documentElement.dataset.preloaderLock = "1";
    setPhase("dash");

    // Phase A (0.0s - 0.4s): Dash
    // Phase B (0.4s - 0.8s): Strike + 100ms red (#9A3221) flash + Zangeki slash
    const strikeTimer = window.setTimeout(() => {
      setPhase("strike");
      setRedFlash(true);
      window.dispatchEvent(new CustomEvent("ja-slash-trigger"));
    }, 400);

    const flashOffTimer = window.setTimeout(() => {
      setRedFlash(false);
    }, 540);

    // Phase C (0.8s - 1.2s): Split into jagged halves
    const splitTimer = window.setTimeout(() => {
      setPhase("split");
    }, 800);

    // Phase D (1.2s): Cleanup
    const doneTimer = window.setTimeout(() => {
      document.body.style.overflow = "auto";
      delete document.documentElement.dataset.preloaderLock;
      setPhase("done");
    }, 1200);

    return () => {
      window.clearTimeout(strikeTimer);
      window.clearTimeout(flashOffTimer);
      window.clearTimeout(splitTimer);
      window.clearTimeout(doneTimer);
      document.body.style.overflow = "auto";
      delete document.documentElement.dataset.preloaderLock;
    };
  }, []);

  if (phase === "done") {
    return null;
  }

  if (phase === "idle") {
    return (
      <div
        aria-hidden="true"
        data-preloader-phase="mount"
        className="fixed inset-0 z-[9999] bg-[#0A0A0A] pointer-events-none"
      />
    );
  }

  if (phase === "reduced") {
    return (
      <motion.div
        aria-hidden="true"
        data-preloader-phase="reduced"
        initial={{ opacity: 1 }}
        animate={{ opacity: 0 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className="fixed inset-0 z-[9999] bg-[#0A0A0A] pointer-events-none"
      />
    );
  }

  const isStriking = phase === "strike";
  const isSplitting = phase === "split";
  const showSlash = isStriking || isSplitting;

  return (
    <div
      aria-hidden="true"
      data-preloader-phase={phase}
      style={{ clipPath: "inset(0)" }}
      className={`fixed inset-0 z-[9999] overflow-hidden select-none ${
        isSplitting ? "pointer-events-none" : "pointer-events-auto"
      }`}
    >
      {/* Left Jagged Half (with Ninja Left) */}
      <motion.div
        initial={{ x: 0, y: 0 }}
        animate={isSplitting ? { x: "-105%", y: "-105%" } : { x: 0, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#0A0A0A]"
        style={{ clipPath: JAGGED_LEFT_CLIP }}
      >
        {/* 100ms Red Flash Backdrop + High-Contrast White Strike Field */}
        <motion.div
          animate={{ opacity: redFlash ? 1 : 0 }}
          transition={{ duration: 0.08 }}
          className="absolute inset-0 bg-[#9A3221]"
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,760px)] h-[min(92vw,760px)] rounded-full border-8 border-[#9A3221] bg-[#FAFAF8]/95 opacity-95" />
        <motion.div
          animate={{ opacity: redFlash ? 0.92 : 0 }}
          transition={{ duration: 0.08 }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,760px)] h-[min(92vw,760px)] rounded-full bg-[#9A3221]"
        />

        {/* Massive Kanji 斬 (Slash) in left half */}
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0.22, scale: 1 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-black leading-none text-[#0A0A0A] select-none pointer-events-none"
          style={{
            fontFamily: "var(--font-manga-heading), var(--font-manga-jp)",
            fontSize: "clamp(10rem, 26vw, 20rem)",
          }}
        >
          斬
        </motion.span>

        {/* Ninja Left: dashes -100% -> 30%, jumps y:-20 on strike */}
        <motion.div
          className="absolute inset-y-0 left-0 w-full flex items-center"
          initial={{ x: "-100%", y: 0 }}
          animate={
            isStriking || isSplitting
              ? { x: "30%", y: -20 }
              : { x: "30%", y: 0 }
          }
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <div className="-translate-x-1/2">
            <NinjaLeftSvg />
          </div>
        </motion.div>
      </motion.div>

      {/* Right Jagged Half (with Ninja Right) */}
      <motion.div
        initial={{ x: 0, y: 0 }}
        animate={isSplitting ? { x: "105%", y: "105%" } : { x: 0, y: 0 }}
        transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#0A0A0A]"
        style={{ clipPath: JAGGED_RIGHT_CLIP }}
      >
        <motion.div
          animate={{ opacity: redFlash ? 1 : 0 }}
          transition={{ duration: 0.08 }}
          className="absolute inset-0 bg-[#9A3221]"
        />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,760px)] h-[min(92vw,760px)] rounded-full border-8 border-[#9A3221] bg-[#FAFAF8]/95 opacity-95" />
        <motion.div
          animate={{ opacity: redFlash ? 0.92 : 0 }}
          transition={{ duration: 0.08 }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(92vw,760px)] h-[min(92vw,760px)] rounded-full bg-[#9A3221]"
        />

        {/* Massive Kanji 斬 (Slash) in right half */}
        <motion.span
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 0.22, scale: 1 }}
          transition={{ duration: 0.32, ease: "easeOut" }}
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 font-black leading-none text-[#0A0A0A] select-none pointer-events-none"
          style={{
            fontFamily: "var(--font-manga-heading), var(--font-manga-jp)",
            fontSize: "clamp(10rem, 26vw, 20rem)",
          }}
        >
          斬
        </motion.span>

        {/* Ninja Right: dashes 100% -> 70%, leaps y:-20 on strike */}
        <motion.div
          className="absolute inset-y-0 left-0 w-full flex items-center"
          initial={{ x: "100%", y: 0 }}
          animate={
            isStriking || isSplitting
              ? { x: "70%", y: -20 }
              : { x: "70%", y: 0 }
          }
          transition={{ type: "spring", stiffness: 260, damping: 22 }}
        >
          <div className="-translate-x-1/2">
            <NinjaRightSvg />
          </div>
        </motion.div>
      </motion.div>

      {/* Blinding White Zangeki Diagonal Slash + Katana Blade Flash */}
      {showSlash && (
        <>
          <motion.div
            initial={{ clipPath: "polygon(100% 0%, 100% 0%, 100% 0%, 100% 0%)", opacity: 1 }}
            animate={
              isSplitting
                ? {
                    clipPath: "polygon(97% 0%, 100% 0%, 3% 100%, 0% 100%)",
                    opacity: 0,
                  }
                : {
                    clipPath: "polygon(96% 0%, 100% 0%, 4% 100%, 0% 100%)",
                    opacity: 1,
                  }
            }
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute inset-0 bg-[#FAFAF8] pointer-events-none"
          />

          {/* Stark White/Red Jagged Blade Flash emitting where Katanas cross */}
          <motion.svg
            viewBox="0 0 200 200"
            aria-hidden="true"
            initial={{ scale: 0.4, opacity: 1 }}
            animate={
              isSplitting
                ? { scale: 1.4, opacity: 0 }
                : { scale: 1.15, opacity: 1 }
            }
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-56 h-56 sm:w-80 sm:h-80 pointer-events-none"
          >
            <polygon
              points="100,4 114,76 192,28 128,94 196,112 122,122 168,194 102,130 34,186 78,116 6,98 80,82"
              fill="#9A3221"
            />
            <polygon
              points="100,22 109,82 170,42 120,96 174,108 115,116 150,172 100,122 50,166 84,112 28,98 86,86"
              fill="#FAFAF8"
            />
          </motion.svg>
        </>
      )}
    </div>
  );
}
