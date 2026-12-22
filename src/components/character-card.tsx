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
    <figure className="editorial-image-frame">
      <div className="relative overflow-hidden bg-[var(--secondary)]">
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          priority={priority}
          fetchPriority={priority ? "high" : undefined}
          className="w-full h-auto object-cover block grayscale-[15%] contrast-[1.03] transition-transform duration-700 ease-out hover:scale-[1.02]"
        />
      </div>
      <figcaption className="flex items-center justify-between px-4 py-3 border-t border-[var(--border)] bg-[var(--card)] font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--muted-foreground)]">
        <span>{caption}</span>
        <span>Portrait</span>
      </figcaption>
    </figure>
  );
}
