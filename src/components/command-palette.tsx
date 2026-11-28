"use client";

import { useRef, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Title as DialogTitle, Description as DialogDescription } from "@radix-ui/react-dialog";
import { m } from "framer-motion";
import { Search, ArrowUpRight, Copy, SunMoon, Github } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { THEME_CHANGE_EVENT } from "@/components/coffee-toggle";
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
  "flex items-center justify-between gap-3 px-3 py-2.5 text-sm cursor-pointer select-none transition-colors text-[var(--popover-foreground)] data-[selected=true]:bg-[var(--secondary)] focus-visible:outline-2 focus-visible:outline-[var(--primary)] focus-visible:outline-offset-[-2px]";

export default function CommandPalette({
  open,
  onOpenChange,
  projects,
  returnFocusTo,
}: CommandPaletteProps) {
  const router = useRouter();
  const navigatingRef = useRef(false);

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
        "bg-[var(--popover)] text-[var(--popover-foreground)] border border-dashed border-[var(--border)]",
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

  return (
    <>
      <span className="sr-only" role="status" aria-live="polite">
        {open ? "Command palette opened" : ""}
      </span>

      <Command.Dialog
        open={open}
        onOpenChange={handleOpenChange}
        label="Command palette"
        overlayClassName="fixed inset-0 z-[110] bg-black/60 backdrop-blur-[2px]"
        contentClassName="fixed left-1/2 top-[12vh] z-[120] w-[calc(100%-2rem)] max-w-[560px] -translate-x-1/2 outline-none"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search pages, projects, and quick actions
        </DialogDescription>

        <m.div
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: durations.fast, ease: easings.editorial }}
          className="border border-dashed border-[var(--border)] bg-[var(--popover)] text-[var(--popover-foreground)] shadow-2xl overflow-hidden"
          style={{ fontFamily: "var(--font-mono)" }}
        >
          <div className="flex items-center gap-3 px-4 border-b border-dashed border-[var(--border)]/40">
            <Search size={15} className="text-[var(--muted-foreground)] shrink-0" aria-hidden="true" />
            <Command.Input
              placeholder="Search pages, projects..."
              className="w-full h-12 bg-transparent text-sm text-[var(--popover-foreground)] placeholder:text-[var(--muted-foreground)] focus:outline-none"
            />
            <button
              type="button"
              onClick={closeAndRestoreFocus}
              className="text-[10px] uppercase tracking-[0.08em] px-2 py-1 border border-[var(--border)]/40 text-[var(--muted-foreground)] hover:text-[var(--foreground)] shrink-0"
              aria-label="Close command palette"
            >
              Esc
            </button>
          </div>

          <Command.List className="max-h-[min(60vh,380px)] overflow-y-auto p-2">
            <Command.Empty className="py-8 text-center text-xs text-[var(--muted-foreground)]">
              No matching pages, projects, or actions.
            </Command.Empty>

            <Command.Group
              heading="Pages"
              className="mb-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
            >
              <Command.Item
                value="Home Work"
                onSelect={() => navigateTo("/")}
                className={ITEM_CLASS}
              >
                <span>Home</span>
                <span className="text-[11px] text-[var(--muted-foreground)]">/</span>
              </Command.Item>
              <Command.Item
                value="About"
                onSelect={() => navigateTo("/about")}
                className={ITEM_CLASS}
              >
                <span>About</span>
                <span className="text-[11px] text-[var(--muted-foreground)]">/about</span>
              </Command.Item>
              <Command.Item
                value="Archive Index All Projects"
                onSelect={() => navigateTo("/archive")}
                className={ITEM_CLASS}
              >
                <span>Archive</span>
                <span className="text-[11px] text-[var(--muted-foreground)]">/archive</span>
              </Command.Item>
              <Command.Item
                value="Contact"
                onSelect={() => navigateTo("/contact")}
                className={ITEM_CLASS}
              >
                <span>Contact</span>
                <span className="text-[11px] text-[var(--muted-foreground)]">/contact</span>
              </Command.Item>
            </Command.Group>

            <Command.Group
              heading="Jump to Project"
              className="mb-2 border-t border-dashed border-[var(--border)]/25 pt-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
            >
              {projects.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.title} ${project.industry}`}
                  keywords={[project.title, project.industry, ...project.services]}
                  onSelect={() => navigateTo(`/projects/${project.slug}`)}
                  className={ITEM_CLASS}
                >
                  <span className="truncate">{project.title}</span>
                  <span className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)] shrink-0">
                    {project.industry}
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group
              heading="Actions"
              className="border-t border-dashed border-[var(--border)]/25 pt-2 [&_[cmdk-group-heading]]:px-3 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-[var(--muted-foreground)]"
            >
              <Command.Item
                value="Copy email"
                keywords={["email", "mail", CONTACT_EMAIL]}
                onSelect={handleCopyEmail}
                className={ITEM_CLASS}
              >
                <span className="inline-flex items-center gap-2">
                  <Copy size={13} aria-hidden="true" />
                  Copy email
                </span>
                <span className="text-[11px] text-[var(--muted-foreground)]">
                  {CONTACT_EMAIL}
                </span>
              </Command.Item>

              <Command.Item
                value="Toggle theme"
                keywords={["dark", "light", "mode", "coffee"]}
                onSelect={handleToggleTheme}
                className={ITEM_CLASS}
              >
                <span className="inline-flex items-center gap-2">
                  <SunMoon size={13} aria-hidden="true" />
                  Toggle theme
                </span>
                <span className="text-[11px] text-[var(--muted-foreground)]">Dark / Light</span>
              </Command.Item>

              <Command.Item
                value="Open on GitHub"
                keywords={["github", "code", "Tjaiwo"]}
                onSelect={handleOpenGithub}
                className={ITEM_CLASS}
              >
                <span className="inline-flex items-center gap-2">
                  <Github size={13} aria-hidden="true" />
                  Open on GitHub
                </span>
                <ArrowUpRight size={12} className="text-[var(--muted-foreground)]" aria-hidden="true" />
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between px-4 py-2 border-t border-dashed border-[var(--border)]/30 text-[10px] uppercase tracking-[0.06em] text-[var(--muted-foreground)]">
            <span>↑↓ navigate · ↵ select</span>
            <span>Esc close</span>
          </div>
        </m.div>
      </Command.Dialog>
    </>
  );
}
