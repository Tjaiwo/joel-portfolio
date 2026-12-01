"use client";

import { m } from "framer-motion";

export type SlashPhase = "charge" | "slash" | "split";

interface NinjaSlashStageProps {
  title: string;
  phase: SlashPhase;
  jpSub?: string;
}

/**
 * Custom inline-SVG twin shinobi silhouettes that strike diagonally across the screen
 * and pull apart along the cut line (< 1s total).
 */
export function NinjaSlashStage({
  title,
  phase,
  jpSub = "参上",
}: NinjaSlashStageProps) {
  const isSlashing = phase === "slash";
  const isSplitting = phase === "split";
  const showBlade = isSlashing || isSplitting;

  return (
    <>
      {/* Top-Left Diagonal Curtain Half + Lunge Shinobi */}
      <m.div
        initial={{ x: 0, y: 0 }}
        animate={isSplitting ? { x: "-105%", y: "-105%" } : { x: 0, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#0A0A0A]"
        style={{ clipPath: "polygon(0 0, 100% 0, 0 100%)" }}
      >
        <m.svg
          viewBox="0 0 260 220"
          aria-hidden="true"
          className="absolute left-[4vw] top-[8vh] w-44 h-36 sm:w-64 sm:h-52 md:w-80 md:h-64 pointer-events-none"
          initial={{ x: -24, y: -12, scale: 0.96, opacity: 0.95 }}
          animate={
            isSlashing || isSplitting
              ? { x: 28, y: 24, scale: 1.05, opacity: 1 }
              : { x: 0, y: 0, scale: 1, opacity: 0.95 }
          }
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Flowing crimson hachimaki headband ribbons */}
          <path
            d="M 88 54 C 54 44, 28 32, 10 18 C 34 24, 58 32, 92 44 Z"
            fill="#E06B56"
          />
          <path
            d="M 86 60 C 56 58, 34 52, 14 44 C 36 46, 58 48, 88 54 Z"
            fill="#9A3221"
          />
          {/* Gleaming katana held in forward slash arc */}
          <polygon
            points="158,94 252,166 244,174 148,104"
            fill="#FAFAF8"
          />
          <polygon
            points="148,104 244,174 238,176 144,108"
            fill="#E06B56"
          />
          {/* Tsuba guard & tsuka hilt */}
          <rect x="136" y="88" width="14" height="5" transform="rotate(38 143 90)" fill="#E06B56" />
          {/* Silhouette body (hooded head, torso lunge, trailing cape/scarf, braced legs) */}
          <path
            d="M 102 42 C 114 42, 122 50, 122 61 C 122 70, 114 77, 104 78 L 128 96 L 146 92 L 154 102 L 128 112 L 148 158 L 130 166 L 106 130 L 72 174 L 54 166 L 84 114 L 52 106 L 44 92 L 84 82 C 84 62, 88 42, 102 42 Z"
            fill="#161616"
            stroke="#FAFAF8"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Crimson eye slit & headband wrap */}
          <path d="M 88 53 L 121 55 L 120 60 L 87 58 Z" fill="#E06B56" />
          <polygon points="109,62 118,61 116,66" fill="#FAFAF8" />
        </m.svg>
      </m.div>

      {/* Bottom-Right Diagonal Curtain Half + Counter-Leap Shinobi */}
      <m.div
        initial={{ x: 0, y: 0 }}
        animate={isSplitting ? { x: "105%", y: "105%" } : { x: 0, y: 0 }}
        transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 bg-[#0A0A0A]"
        style={{ clipPath: "polygon(100% 0, 100% 100%, 0 100%)" }}
      >
        <m.svg
          viewBox="0 0 260 220"
          aria-hidden="true"
          className="absolute right-[4vw] bottom-[7vh] w-44 h-36 sm:w-64 sm:h-52 md:w-80 md:h-64 pointer-events-none"
          initial={{ x: 24, y: 12, scale: 0.96, opacity: 0.95 }}
          animate={
            isSlashing || isSplitting
              ? { x: -28, y: -24, scale: 1.05, opacity: 1 }
              : { x: 0, y: 0, scale: 1, opacity: 0.95 }
          }
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Trailing crimson shinobi scarf */}
          <path
            d="M 168 118 C 204 128, 228 142, 248 164 C 222 154, 198 144, 162 130 Z"
            fill="#E06B56"
          />
          <path
            d="M 170 112 C 206 116, 228 124, 246 138 C 222 132, 198 128, 166 122 Z"
            fill="#9A3221"
          />
          {/* Reversed katana sweeping upward-left across the cut */}
          <polygon
            points="102,118 8,44 16,36 112,108"
            fill="#FAFAF8"
          />
          <polygon
            points="112,108 16,36 22,34 116,104"
            fill="#E06B56"
          />
          <rect x="108" y="106" width="14" height="5" transform="rotate(38 115 108)" fill="#E06B56" />
          {/* Agile leaped shinobi silhouette */}
          <path
            d="M 156 80 C 144 80, 136 88, 136 99 C 136 108, 144 115, 154 116 L 128 110 L 114 102 L 106 112 L 136 130 L 118 176 L 138 184 L 160 144 L 194 188 L 210 176 L 178 126 L 210 116 L 216 100 L 174 98 C 174 88, 168 80, 156 80 Z"
            fill="#161616"
            stroke="#FAFAF8"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
          {/* Headband & fierce eye flash */}
          <path d="M 137 91 L 170 93 L 169 98 L 136 96 Z" fill="#E06B56" />
          <polygon points="149,100 140,99 142,104" fill="#FAFAF8" />
        </m.svg>
      </m.div>

      {/* Center Page Title & [JA] Stamp Emblem (clears fast on split) */}
      <m.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={
          isSplitting
            ? { opacity: 0, scale: 1.06 }
            : { opacity: 1, scale: 1 }
        }
        transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-6 text-center pointer-events-none"
      >
        <span
          className="px-2.5 py-0.5 border-2 border-[#E06B56] bg-[#0A0A0A] text-[#E06B56] text-xs font-black tracking-[0.16em]"
          style={{ fontFamily: "var(--font-manga-heading)" }}
        >
          [JA] · {jpSub}
        </span>
        <span
          className="text-[clamp(2.75rem,9vw,6.5rem)] leading-[0.92] uppercase tracking-[0.02em] text-[#FAFAF8]"
          style={{ fontFamily: "var(--font-manga-heading)" }}
        >
          {title}
        </span>
      </m.div>

      {/* Diagonal Crimson + Razor-White Katana Slash & Spark Lines */}
      {showBlade && (
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <m.line
            x1="100"
            y1="0"
            x2="0"
            y2="100"
            stroke="#E06B56"
            strokeWidth="2.8"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={
              isSplitting ? { pathLength: 1, opacity: 0 } : { pathLength: 1, opacity: 1 }
            }
            transition={{ duration: 0.14, ease: "easeOut" }}
          />
          <m.line
            x1="100"
            y1="0"
            x2="0"
            y2="100"
            stroke="#FAFAF8"
            strokeWidth="0.9"
            initial={{ pathLength: 0, opacity: 1 }}
            animate={
              isSplitting ? { pathLength: 1, opacity: 0 } : { pathLength: 1, opacity: 1 }
            }
            transition={{ duration: 0.12, ease: "easeOut" }}
          />
        </svg>
      )}
    </>
  );
}
