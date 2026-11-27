"use client";

import { useRef } from "react";
import { m, useScroll, useTransform } from "framer-motion";

interface HeroParallaxBgProps {
  heroImage: string;
  heroImageAlt: string;
}

/**
 * Minimal client parallax background island for case study hero headers.
 */
export function HeroParallaxBg({ heroImage, heroImageAlt }: HeroParallaxBgProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);

  return (
    <div ref={ref} className="absolute inset-0 -z-10">
      <m.div data-hero-parallax className="absolute inset-0" style={{ y: imageY }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={heroImage}
          alt={heroImageAlt}
          className="h-[120%] w-full object-cover object-top"
          loading="eager"
          fetchPriority="high"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/85 via-black/85 to-black/85" />
      </m.div>
    </div>
  );
}
