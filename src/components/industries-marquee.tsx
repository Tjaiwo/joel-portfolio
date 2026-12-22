"use client";

import { useEffect, useRef } from "react";

const INDUSTRIES = [
  "Aviation",
  "Industrial",
  "Media",
  "E-Commerce",
  "Architecture",
  "Photography",
  "Real Estate",
  "Energy",
  "Mining",
  "Construction",
  "Luxury Goods",
  "Corporate",
  "Law",
];

export function IndustriesMarquee() {
  const trackRef = useRef<HTMLDivElement>(null);
  const doubled = [...INDUSTRIES, ...INDUSTRIES];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const width = entry.contentRect.width;
        const duration = width / 2 / 34;
        track.style.animationDuration = `${duration}s`;
      }
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <section className="relative flex w-full items-stretch bg-[var(--obsidian)] text-[var(--obsidian-ink)] border-y border-[var(--obsidian-rule)] overflow-hidden">
      <div className="relative z-10 flex items-center bg-[var(--obsidian)] px-6 py-4 md:px-10 shrink-0 border-r border-[var(--obsidian-rule)]">
        <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--obsidian-accent)] whitespace-nowrap">
          Sectors
        </span>
      </div>

      <div className="flex-1 overflow-hidden flex items-center relative [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
        <div className="marquee-track flex items-center py-4" ref={trackRef} style={{ paddingLeft: "1.5rem" }}>
          {doubled.map((industry, i) => (
            <span
              key={i}
              className="flex items-center font-serif text-lg md:text-xl font-normal tracking-[-0.015em] text-[var(--obsidian-ink)]/90 whitespace-nowrap pr-10"
            >
              {industry}
              <span className="ml-10 text-[var(--obsidian-accent)]/60 font-mono text-xs" aria-hidden="true">
                ·
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
