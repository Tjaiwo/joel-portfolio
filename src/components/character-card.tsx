import Image from "next/image";

interface CharacterCardProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  roleKanji?: string;
  codeLabel?: string;
}

export function CharacterCard({
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  roleKanji = "開発者",
  codeLabel = "UNIT // 01",
}: CharacterCardProps) {
  return (
    <div className="character-card-stage">
      {/* Hover anime focus-lines flash behind card */}
      <div className="character-card-focus" aria-hidden="true" />

      <div className="character-card p-2">
        <div className="relative overflow-hidden bg-[#0A0A0A]">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            className="character-card-img w-full h-auto object-cover block"
          />

          {/* Halftone screentone finish over portrait */}
          <div
            aria-hidden="true"
            className="halftone"
            style={{
              backgroundImage: "radial-gradient(rgba(10, 10, 10, 0.35) 1.2px, transparent 1.2px)",
              backgroundSize: "5px 5px",
              opacity: 0.24,
            }}
          />

          {/* Top-left tactical character index badge */}
          <div
            aria-hidden="true"
            className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {codeLabel}
          </div>

          {/* Vertical Japanese character dossier strip (top-right inside card) */}
          <div
            aria-hidden="true"
            className="jp-accent absolute top-3 right-3 z-10 px-2 py-3 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#E06B56] text-2xl font-black leading-none tracking-[0.16em] select-none pointer-events-none"
            style={{
              writingMode: "vertical-rl",
              fontFamily: "var(--font-manga-jp)",
            }}
          >
            {roleKanji}
          </div>

          {/* Target lock reticle overlay shown on hover */}
          <div className="character-card-reticle" aria-hidden="true">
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
