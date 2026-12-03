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
  codeLabel = "FOUNDER // LAGOS",
}: CharacterCardProps) {
  return (
    <div className="character-card-stage">
      <div className="character-card p-2">
        <div className="relative overflow-hidden bg-[var(--secondary)]">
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

          <div
            aria-hidden="true"
            className="absolute bottom-3 left-3 z-10 px-2.5 py-1 bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            {codeLabel}
          </div>
        </div>
      </div>
    </div>
  );
}
