"use client";

import dynamic from "next/dynamic";

const LazySamuraiScene = dynamic(() => import("@/components/samurai-scene"), {
  ssr: false,
  loading: () => (
    <div
      aria-hidden="true"
      className="absolute inset-0 flex items-center justify-center bg-transparent pointer-events-none"
    >
      <span
        className="jp-accent text-7xl font-black text-[var(--primary)] opacity-25 select-none"
        style={{ fontFamily: "var(--font-manga-jp)" }}
      >
        侍
      </span>
    </div>
  ),
});

interface SamuraiAvatarProps {
  scrollProgress?: number;
  roleKanji?: string;
  codeLabel?: string;
}

export function SamuraiAvatar({
  scrollProgress,
  roleKanji = "開発者",
  codeLabel = "DEV // LAGOS",
}: SamuraiAvatarProps) {
  return (
    <div className="character-card-stage">
      {/* Hover anime focus-lines flash behind panel */}
      <div className="character-card-focus" aria-hidden="true" />

      <div
        className="character-card manga-panel !p-2"
        data-samurai-portrait="true"
      >
        <div className="relative aspect-[3/4] min-h-[340px] sm:min-h-[420px] w-full overflow-hidden bg-[var(--card)]">
          {/* Comic Halftone Texture Backdrop */}
          <div
            aria-hidden="true"
            className="halftone"
            style={{
              backgroundImage: "radial-gradient(var(--border) 1.25px, transparent 1.25px)",
              backgroundSize: "6px 6px",
              opacity: 0.2,
            }}
          />

          {/* Lazy-Loaded R3F Procedural 3D Samurai Canvas (absolute, inset: 0) */}
          <LazySamuraiScene scrollProgress={scrollProgress} />

          {/* Top-left tactical index badge */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-3 left-3 z-20 px-2.5 py-1 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {codeLabel}
          </div>

          {/* Vertical Japanese role strip layered OVER the 3D Canvas */}
          <div
            aria-hidden="true"
            className="jp-accent pointer-events-none absolute top-3 right-3 z-20 px-2 py-3 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#E06B56] text-2xl font-black leading-none tracking-[0.16em] select-none"
            style={{
              writingMode: "vertical-rl",
              fontFamily: "var(--font-manga-jp)",
            }}
          >
            {roleKanji}
          </div>

          {/* Target lock reticle overlay */}
          <div className="character-card-reticle pointer-events-none" aria-hidden="true">
            <span className="absolute -top-1 -left-1 w-3 h-3 border-t-4 border-l-4 border-[#E06B56]" />
            <span className="absolute -top-1 -right-1 w-3 h-3 border-t-4 border-r-4 border-[#E06B56]" />
            <span className="absolute -bottom-1 -left-1 w-3 h-3 border-b-4 border-l-4 border-[#E06B56]" />
            <span className="absolute -bottom-1 -right-1 w-3 h-3 border-b-4 border-r-4 border-[#E06B56]" />
          </div>
        </div>
      </div>
    </div>
  );
}
