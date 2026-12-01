"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Title as DialogTitle, Description as DialogDescription } from "@radix-ui/react-dialog";
import { m } from "framer-motion";
import { Search, ArrowUpRight, Copy, SunMoon, Github, Zap, Volume2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { THEME_CHANGE_EVENT } from "@/components/coffee-toggle";
import { isSfxEnabled, setSfxEnabled } from "@/lib/ninja-sfx";
import { durations, easings } from "@/motion/tokens";

export type CommandProjectItem = {
  slug: string;
  title: string;
  industry: string;
  services: string[];
};

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: CommandProjectItem[];
  returnFocusTo?: RefObject<HTMLElement | null>;
}

const CONTACT_EMAIL = "joelakinlosotu@gmail.com";
const GITHUB_URL = "https://github.com/Tjaiwo";

const ITEM_CLASS =
  "group rpg-item-active flex items-center justify-between gap-3 px-5 py-3 text-sm sm:text-base font-bold uppercase tracking-[0.04em] cursor-pointer select-none transition-colors text-[#FAFAF8] focus-visible:outline-2 focus-visible:outline-[var(--primary)] focus-visible:outline-offset-[-2px]";

const GROUP_HEADING_TOP_CLASS =
  "mb-4 [&_[cmdk-group-heading]]:px-5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[var(--primary)]";

const GROUP_HEADING_CLASS =
  "mb-4 pt-3 border-t-2 border-dashed border-[#FAFAF8]/20 [&_[cmdk-group-heading]]:px-5 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-sm [&_[cmdk-group-heading]]:font-black [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[var(--primary)]";

export default function CommandPalette({
  open,
  onOpenChange,
  projects,
  returnFocusTo,
}: CommandPaletteProps) {
  const router = useRouter();
  const navigatingRef = useRef(false);

  useEffect(() => {
    if (open) {
      window.dispatchEvent(new CustomEvent("ja-samurai-bow"));
    }
  }, [open]);

  const closeAndRestoreFocus = () => {
    onOpenChange(false);
    if (!navigatingRef.current) {
      requestAnimationFrame(() => {
        returnFocusTo?.current?.focus();
      });
    }
    navigatingRef.current = false;
  };

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      closeAndRestoreFocus();
    } else {
      onOpenChange(true);
    }
  };

  const navigateTo = (href: string) => {
    navigatingRef.current = true;
    onOpenChange(false);
    router.push(href);
  };

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(CONTACT_EMAIL);
      }
    } catch {
      // Fallback handled by showing the email in the toast
    }
    toast({
      title: "Email copied",
      description: CONTACT_EMAIL,
      className:
        "bg-[var(--popover)] text-[var(--popover-foreground)] border-2 border-[var(--border)]",
    });
    closeAndRestoreFocus();
  };

  const handleToggleTheme = () => {
    const isCurrentlyDark = document.documentElement.classList.contains("dark");
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: !isCurrentlyDark }));
    closeAndRestoreFocus();
  };

  const handleOpenGithub = () => {
    window.open(GITHUB_URL, "_blank", "noopener,noreferrer");
    closeAndRestoreFocus();
  };

  const handleToggleOverdrive = () => {
    window.dispatchEvent(new CustomEvent("ja-ninja-overdrive"));
    closeAndRestoreFocus();
  };

  const handleToggleSfx = () => {
    const next = !isSfxEnabled();
    setSfxEnabled(next);
    toast({
      title: next ? "Ninja SFX Active" : "Ninja SFX Muted",
      description: next ? "Web Audio synth cues enabled." : "Audio cues muted.",
      className:
        "bg-[var(--popover)] text-[var(--popover-foreground)] border-2 border-[var(--border)]",
    });
    closeAndRestoreFocus();
  };

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        {open ? "Command palette opened" : ""}
      </span>

      <Command.Dialog
        open={open}
        onOpenChange={handleOpenChange}
        label="Command palette"
        overlayClassName="fixed inset-0 z-[110] bg-[#1C1C20]/95"
        contentClassName="rpg-palette-surface fixed inset-0 z-[120] flex flex-col justify-start pt-6 sm:pt-10 md:pt-14 px-4 sm:px-8 md:px-12 pb-6 outline-none"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search pages, projects, and quick actions
        </DialogDescription>

        {/* Full-screen halftone atmospheric layer */}
        <div
          aria-hidden="true"
          className="halftone pointer-events-none"
          style={{
            backgroundImage: "radial-gradient(rgba(237, 234, 226, 0.22) 1.25px, transparent 1.25px)",
            backgroundSize: "8px 8px",
            opacity: 0.22,
          }}
        />

        <m.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: durations.fast, ease: easings.editorial }}
          className="rpg-palette-enter relative z-10 w-full max-w-[960px] mx-auto max-h-[calc(100vh-3rem)] flex flex-col border-4 border-[#DCD8CE] bg-[#1C1C20] text-[#EDEAE2] shadow-[8px_8px_0_#9A3221] overflow-hidden"
          style={{ fontFamily: "var(--font-sans)" }}
        >
          {/* RPG HUD Top Strip */}
          <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-2.5 bg-[#9A3221] text-[#FAFAF8] border-b-4 border-[#FAFAF8]">
            <div className="flex items-center gap-3 min-w-0">
              <span
                className="text-sm font-black tracking-[0.16em] whitespace-nowrap shrink-0"
                style={{ fontFamily: "var(--font-manga-jp)" }}
              >
                系統メニュー
              </span>
              <span
                className="hidden sm:inline text-xs uppercase tracking-[0.14em] whitespace-nowrap"
                style={{ fontFamily: "var(--font-mono)" }}
              >
                // TACTICAL COMMAND
              </span>
            </div>
            <button
              type="button"
              onClick={closeAndRestoreFocus}
              className="min-w-[44px] min-h-[36px] px-3 py-1 bg-[#0A0A0A] text-[#FAFAF8] border-2 border-[#FAFAF8] text-xs font-bold uppercase tracking-[0.12em] hover:bg-[#FAFAF8] hover:text-[#0A0A0A] transition-colors cursor-pointer"
              style={{ fontFamily: "var(--font-mono)" }}
              aria-label="Close command palette"
            >
              ESC
            </button>
          </div>

          {/* Massive Anton Search Bar with 4px var(--primary) Underline */}
          <div className="flex items-center gap-4 px-5 py-4 border-b-4 border-[var(--primary)] bg-[#242429]">
            <Search size={28} className="text-[var(--primary)] shrink-0" aria-hidden="true" />
            <Command.Input
              placeholder="SEARCH TARGETS OR COMMANDS..."
              className="w-full bg-transparent text-4xl sm:text-5xl leading-none uppercase tracking-[0.02em] text-[#EDEAE2] placeholder:text-[#B8B5AD] focus:outline-none"
              style={{ fontFamily: "var(--font-manga-heading)" }}
            />
          </div>

          {/* RPG Command List */}
          <Command.List className="flex-1 overflow-y-auto p-3 sm:p-5 bg-[#1C1C20]">
            <Command.Empty className="py-12 text-center text-sm font-mono uppercase tracking-[0.12em] text-[#B0AFA9]">
              No matching pages, projects, or actions.
            </Command.Empty>

            <Command.Group
              heading="移動 (Navigation)"
              className={GROUP_HEADING_TOP_CLASS}
              style={{ fontFamily: "var(--font-manga-jp)" }}
            >
              <Command.Item
                value="Home Work"
                onSelect={() => navigateTo("/")}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span>Home</span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  /
                </span>
              </Command.Item>
              <Command.Item
                value="About"
                onSelect={() => navigateTo("/about")}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span>About</span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  /about
                </span>
              </Command.Item>
              <Command.Item
                value="Archive Index All Projects"
                onSelect={() => navigateTo("/archive")}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span>Archive</span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  /archive
                </span>
              </Command.Item>
              <Command.Item
                value="Contact"
                onSelect={() => navigateTo("/contact")}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span>Contact</span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  /contact
                </span>
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="実績 (Works)"
              className={GROUP_HEADING_CLASS}
              style={{ fontFamily: "var(--font-manga-jp)" }}
            >
              {projects.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.title} ${project.industry}`}
                  keywords={[project.title, project.industry, ...project.services]}
                  onSelect={() => navigateTo(`/projects/${project.slug}`)}
                  className={ITEM_CLASS}
                  style={{ fontFamily: "var(--font-sans)" }}
                >
                  <span className="truncate min-w-0 flex-1">{project.title}</span>
                  <span
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8] max-w-[44%] sm:max-w-none shrink-0"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    <span className="truncate">{project.industry}</span>
                    <ArrowUpRight size={13} className="shrink-0" aria-hidden="true" />
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="実行 (Execute)"
              className={GROUP_HEADING_CLASS}
              style={{ fontFamily: "var(--font-manga-jp)" }}
            >
              <Command.Item
                value="Copy email"
                keywords={["email", "mail", CONTACT_EMAIL]}
                onSelect={handleCopyEmail}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Copy size={14} aria-hidden="true" />
                  Copy email
                </span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  {CONTACT_EMAIL}
                </span>
              </Command.Item>

              <Command.Item
                value="Toggle theme"
                keywords={["dark", "light", "mode", "ink"]}
                onSelect={handleToggleTheme}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <SunMoon size={14} aria-hidden="true" />
                  Toggle theme
                </span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  Dark / Light
                </span>
              </Command.Item>

              <Command.Item
                value="Boss Mode Overdrive"
                keywords={["overdrive", "bankai", "konami", "secret", "boss"]}
                onSelect={handleToggleOverdrive}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Zap size={14} aria-hidden="true" />
                  Boss Mode Overdrive
                </span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  BANKAI // 覚醒
                </span>
              </Command.Item>

              <Command.Item
                value="Toggle Ninja SFX"
                keywords={["sfx", "sound", "audio", "mute", "katana"]}
                onSelect={handleToggleSfx}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Volume2 size={14} aria-hidden="true" />
                  Toggle Ninja SFX
                </span>
                <span
                  className="text-xs font-bold text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  Synth Audio
                </span>
              </Command.Item>

              <Command.Item
                value="Open on GitHub"
                keywords={["github", "code", "Tjaiwo"]}
                onSelect={handleOpenGithub}
                className={ITEM_CLASS}
                style={{ fontFamily: "var(--font-sans)" }}
              >
                <span className="inline-flex items-center gap-2">
                  <Github size={14} aria-hidden="true" />
                  Open on GitHub
                </span>
                <ArrowUpRight
                  size={13}
                  className="text-[#B0AFA9] group-data-[selected=true]:text-[#FAFAF8]"
                  aria-hidden="true"
                />
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div
            className="flex items-center justify-between px-5 py-2.5 border-t-2 border-dashed border-[#DCD8CE]/25 bg-[#242429] text-xs uppercase tracking-[0.1em] text-[#B8B5AD]"
            style={{ fontFamily: "var(--font-mono)" }}
          >
            <span>↑↓ NAVIGATE · ↵ EXECUTE</span>
            <span>ESC ABORT</span>
          </div>
        </m.div>
      </Command.Dialog>
    </>
  );
}
