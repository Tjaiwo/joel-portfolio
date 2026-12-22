import Image from "next/image";

interface CharacterCardProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  priority?: boolean;
  caption?: string;
}

export function CharacterCard({
  src,
  alt,
  width,
  height,
  sizes,
  priority = false,
  caption = "Joel Akinlosotu · Lagos",
}: CharacterCardProps) {
  return (
    <div className="relative group">
      {/* Subtle manga speed-line burst on hover */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-3 z-0 opacity-0 transition-opacity duration-200 group-hover:opacity-20"
        style={{
          background:
            "repeating-conic-gradient(from 0deg, transparent 0deg 4deg, var(--primary) 4deg 5deg)",
        }}
      />

      <figure className="relative z-10 editorial-image-frame p-2">
        <div className="relative overflow-hidden bg-[#0A0A0A] border-2 border-[var(--border)]">
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes={sizes}
            priority={priority}
            fetchPriority={priority ? "high" : undefined}
            className="w-full h-auto object-cover block grayscale contrast-[1.35] transition-transform duration-300 ease-out group-hover:scale-[1.04]"
          />

          {/* Subtle manga halftone screentone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-20"
            style={{
              backgroundImage: "radial-gradient(rgba(10, 10, 10, 0.4) 1.2px, transparent 1.2px)",
              backgroundSize: "5px 5px",
            }}
          />

          {/* Clean English studio tag (no Japanese text) */}
          <div
            aria-hidden="true"
            className="absolute top-3 left-3 z-10 px-2.5 py-1 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] font-mono text-[10px] font-bold uppercase tracking-[0.14em]"
          >
            DEV // LAGOS
          </div>

          {/* Reticle corners on hover */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 z-10 border-2 border-dashed border-[var(--obsidian-accent)] opacity-0 scale-95 transition-all duration-200 group-hover:opacity-100 group-hover:scale-100"
          />
        </div>
        <figcaption className="flex items-center justify-between px-3 pt-2.5 pb-1 bg-[var(--card)] font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--foreground)]">
          <span>{caption}</span>
          <span className="text-[var(--primary)]">Portrait</span>
        </figcaption>
      </figure>
    </div>
  );
}
