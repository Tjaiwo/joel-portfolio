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
    <section className="relative flex w-full items-stretch bg-[var(--primary)] text-[var(--primary-foreground)] border-y-4 border-[var(--border)] overflow-hidden">
      <div className="relative z-10 flex items-center bg-[#0A0A0A] px-6 py-4 md:px-10 shrink-0 border-r-4 border-[var(--border)]">
        <span className="font-mono text-[11px] font-bold uppercase tracking-[0.14em] text-[#FAFAF8] whitespace-nowrap">
          Sectors
        </span>
      </div>

      <div className="flex-1 overflow-hidden flex items-center relative [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
        <div className="marquee-track flex items-center py-4" ref={trackRef} style={{ paddingLeft: "1.5rem" }}>
          {doubled.map((industry, i) => (
            <span
              key={i}
              className="flex items-center text-lg md:text-xl uppercase tracking-[0.06em] text-[var(--primary-foreground)] whitespace-nowrap pr-10"
              style={{ fontFamily: "var(--font-manga-heading)" }}
            >
              {industry}
              <span className="ml-10 text-[var(--primary-foreground)]/50 font-mono text-xs" aria-hidden="true">
                ✦
              </span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
