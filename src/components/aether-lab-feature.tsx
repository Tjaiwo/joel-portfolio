import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ExternalLink, Gamepad2 } from "lucide-react";
import { RevealOnScroll } from "@/components/reveal-on-scroll";
import { RevealText } from "@/components/reveal-text";

const LIVE_URL = "https://aether-vox-webgpu.vercel.app";

const LAB_STATS = [
  { value: "120.7 KB", label: "WASM Core", sublabel: "Rust no_std" },
  { value: "0", label: "External Deps", sublabel: "Math, physics & WebGPU" },
  { value: "120 Hz", label: "Parkour", sublabel: "Wall-run, slide & dash" },
  { value: "4-Player", label: "WebRTC Co-op", sublabel: "Zero backend servers" },
] as const;

export function AetherLabFeature() {
  return (
    <section
      id="playable-lab"
      className="lp-section border-t-4 border-[var(--border)]"
      aria-label="Playable WebGPU Engineering Lab"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-4 mb-8 lg:mb-10">
        <div className="relative inline-block">
          <span className="jp-sticker jp-accent -top-4 -right-9 -rotate-2" aria-hidden="true">
            実験
          </span>
          <p className="lp-section-label">CH.03.5 // PLAYABLE R&amp;D LAB</p>
          <RevealText as="h2" className="lp-heading !mb-0">
            Built from scratch. <em>Playable right now.</em>
          </RevealText>
        </div>
        <a
          href={LIVE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs font-bold uppercase tracking-[0.08em] text-primary underline decoration-dashed underline-offset-4 hover:opacity-80 transition-opacity"
        >
          Launch AETHER-RUN ↗
        </a>
      </div>

      <RevealOnScroll className="rpg-palette-surface relative overflow-hidden border-4 border-[var(--border)] bg-[#1C1C20] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221]">
        {/* Subtle halftone accent matching Dense Index */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "radial-gradient(#EDEAE2 1.1px, transparent 1.1px)",
            backgroundSize: "12px 12px",
          }}
        />

        <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
          {/* Left: Showcase visual mosaic */}
          <div className="flex flex-col border-b-4 lg:border-b-0 lg:border-r-4 border-[#EDEAE2]/15">
            <a
              href={LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden bg-[#0E1015] aspect-[16/9]"
              aria-label="Play AETHER-VOX / AETHER-RUN in browser"
            >
              <Image
                src="/screenshots/case-studies/aether-vox/hero-vista.webp"
                alt="AETHER-RUN sky-ruin archway blasting open with real-time WebGPU voxel debris"
                width={1280}
                height={720}
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 border-2 border-[#EDEAE2]/80 bg-[#1C1C20]/90 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#EDEAE2]">
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#38e0ff] animate-pulse" />
                Live WebGPU Demo
              </span>
            </a>

            <div className="grid grid-cols-2 border-t-2 border-[#EDEAE2]/15">
              <div className="relative overflow-hidden aspect-[16/9] border-r-2 border-[#EDEAE2]/15 bg-[#0E1015]">
                <Image
                  src="/screenshots/case-studies/aether-vox/desktop-sky-course.webp"
                  alt="Floating WFC sky-ruin wall-run corridor in AETHER-RUN"
                  width={1280}
                  height={720}
                  sizes="(max-width: 1024px) 50vw, 29vw"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] bg-[#1C1C20]/85 px-1.5 py-0.5 text-[#EDEAE2]/90">
                  120Hz Sky-Ruins
                </span>
              </div>
              <div className="relative overflow-hidden aspect-[16/9] bg-[#0E1015]">
                <Image
                  src="/screenshots/case-studies/aether-vox/desktop-coop.webp"
                  alt="Peer-to-peer WebRTC co-op voxel mech avatar with floating nameplate"
                  width={1280}
                  height={720}
                  sizes="(max-width: 1024px) 50vw, 29vw"
                  className="w-full h-full object-cover"
                />
                <span className="absolute bottom-1.5 left-2 font-mono text-[9px] font-bold uppercase tracking-[0.12em] bg-[#1C1C20]/85 px-1.5 py-0.5 text-[#EDEAE2]/90">
                  P2P WebRTC Co-op
                </span>
              </div>
            </div>
          </div>

          {/* Right: Editorial specs & CTAs */}
          <div className="flex flex-col justify-between p-6 sm:p-8 lg:p-9 gap-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1.5 bg-[#9A3221] px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-[0.14em] text-[#EDEAE2]">
                  <Gamepad2 size={12} aria-hidden="true" />
                  Personal Engine · 2026
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#EDEAE2]/65">
                  Rust · WASM · Raw WebGPU · WGSL
                </span>
              </div>

              <h3 className="font-serif text-3xl sm:text-4xl leading-[1.02] tracking-tight text-[#EDEAE2] mb-4">
                AETHER-VOX <span className="text-[#EDEAE2]/45">/</span>{" "}
                <em className="text-[#38e0ff] not-italic font-sans font-black tracking-tight">
                  AETHER-RUN
                </em>
              </h3>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#EDEAE2]/80 mb-5">
                A zero-dependency procedural voxel engine and 120Hz parkour game compiled from{" "}
                <code className="font-mono text-xs text-[#ffcf56]">#![no_std]</code> Rust to{" "}
                <code className="font-mono text-xs text-[#ffcf56]">wasm32</code> and rendered with
                hand-authored WGSL shaders. Features Wave Function Collapse sky-ruins, sparse 3D
                brickmap raytracing, destructible rigid-body debris, procedural WebAudio, and
                serverless WebRTC co-op.
              </p>

              {/* Telemetry 4-up grid */}
              <div className="grid grid-cols-2 gap-3 border-t-2 border-b-2 border-dashed border-[#EDEAE2]/20 py-4">
                {LAB_STATS.map((stat) => (
                  <div key={stat.label}>
                    <div className="font-mono text-xl sm:text-2xl font-black tracking-tight text-[#EDEAE2]">
                      {stat.value}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.1em] text-[#38e0ff]">
                      {stat.label}
                    </div>
                    <div className="text-[11px] text-[#EDEAE2]/55">{stat.sublabel}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <a
                href={LIVE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 border-2 border-[#EDEAE2] bg-[#9A3221] px-5 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#EDEAE2] shadow-[4px_4px_0_#EDEAE2] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
              >
                Play Live Demo
                <ExternalLink size={14} aria-hidden="true" />
              </a>
              <Link
                href="/projects/aether-vox"
                className="inline-flex items-center gap-1.5 border-2 border-[#EDEAE2]/40 bg-transparent px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.12em] text-[#EDEAE2] transition-colors hover:border-[#38e0ff] hover:text-[#38e0ff]"
              >
                Read Case Study
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </RevealOnScroll>
    </section>
  );
}
