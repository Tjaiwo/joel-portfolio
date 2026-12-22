"use client";

import { useRef, type RefObject } from "react";
import { useRouter } from "next/navigation";
import { Command } from "cmdk";
import { Title as DialogTitle, Description as DialogDescription } from "@radix-ui/react-dialog";
import { m } from "framer-motion";
import { Search, ArrowUpRight, Copy, Github } from "lucide-react";
import { toast } from "@/hooks/use-toast";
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

const CONTACT_EMAIL = "hello@joelakinlosotu.xyz";
const GITHUB_URL = "https://github.com/Tjaiwo";

const ITEM_CLASS =
  "group editorial-row-link flex items-center justify-between gap-3 px-4 py-2.5 text-sm rounded-[2px] cursor-pointer select-none text-[var(--obsidian-ink)] data-[selected=true]:bg-[var(--obsidian-accent)]/15 data-[selected=true]:text-[var(--obsidian-ink)] focus-visible:outline-2 focus-visible:outline-[var(--obsidian-accent)] focus-visible:outline-offset-[-2px]";

const GROUP_HEADING_TOP_CLASS =
  "mb-3 [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[var(--obsidian-muted)]";

const GROUP_HEADING_CLASS =
  "mb-3 pt-3 border-t border-[var(--obsidian-rule)] [&_[cmdk-group-heading]]:px-4 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:font-mono [&_[cmdk-group-heading]]:text-[10px] [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.14em] [&_[cmdk-group-heading]]:text-[var(--obsidian-muted)]";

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
      // Fallback handled by showing email in toast
    }
    toast({
      title: "Email copied",
      description: CONTACT_EMAIL,
      className:
        "bg-[var(--popover)] text-[var(--popover-foreground)] border border-[var(--border)] shadow-lg",
    });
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
        overlayClassName="fixed inset-0 z-[110] bg-[#0B0C0E]/70 backdrop-blur-sm"
        contentClassName="fixed inset-0 z-[120] flex flex-col justify-start pt-14 sm:pt-20 px-4 sm:px-6 pb-6 outline-none pointer-events-none"
      >
        <DialogTitle className="sr-only">Command palette</DialogTitle>
        <DialogDescription className="sr-only">
          Search pages, projects, and quick actions
        </DialogDescription>

        <m.div
          initial={{ opacity: 0, y: -12, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: durations.fast, ease: easings.editorial }}
          className="pointer-events-auto relative z-10 w-full max-w-[680px] mx-auto max-h-[min(78vh,620px)] flex flex-col border-4 border-[var(--obsidian-rule)] bg-[var(--obsidian)] text-[var(--obsidian-ink)] shadow-[8px_8px_0_var(--primary)] overflow-hidden"
        >
          {/* Top bar */}
          <div className="flex items-center justify-between gap-2 px-5 py-2.5 bg-[var(--primary)] text-[var(--primary-foreground)] border-b-4 border-[var(--obsidian-rule)] font-mono text-[11px] font-bold uppercase tracking-[0.14em]">
            <span>Command Menu</span>
            <span>Quick Navigation</span>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-3.5 px-5 py-4 border-b-4 border-[var(--obsidian-accent)] bg-[var(--obsidian-surface)]">
            <Search size={20} className="text-[var(--obsidian-accent)] shrink-0" aria-hidden="true" />
            <Command.Input
              placeholder="SEARCH PROJECTS, PAGES, OR ACTIONS..."
              className="w-full bg-transparent text-2xl sm:text-3xl uppercase tracking-[0.025em] text-[var(--obsidian-ink)] placeholder:text-[var(--obsidian-muted)] focus:outline-none"
              style={{ fontFamily: "var(--font-manga-heading)" }}
            />
            <button
              type="button"
              onClick={closeAndRestoreFocus}
              className="px-3 py-1 border-2 border-[var(--obsidian-rule)] bg-[#0A0A0A] font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--obsidian-ink)] hover:bg-[var(--obsidian-ink)] hover:text-[#0A0A0A] transition-colors cursor-pointer shrink-0"
              aria-label="Close command palette"
            >
              Esc
            </button>
          </div>

          <Command.List className="flex-1 overflow-y-auto p-3 sm:p-4">
            <Command.Empty className="py-12 text-center font-mono text-xs uppercase tracking-[0.1em] text-[var(--obsidian-muted)]">
              No matching pages, projects, or actions.
            </Command.Empty>

            <Command.Group heading="Pages" className={GROUP_HEADING_TOP_CLASS}>
              {[
                { label: "Home", path: "/", value: "Home Work" },
                { label: "Archive", path: "/archive", value: "Archive Index All Projects" },
                { label: "About", path: "/about", value: "About Bio Experience" },
                { label: "Contact", path: "/contact", value: "Contact Hire Enquiry" },
              ].map((page) => (
                <Command.Item
                  key={page.path}
                  value={page.value}
                  onSelect={() => navigateTo(page.path)}
                  className={ITEM_CLASS}
                >
                  <span className="font-medium">{page.label}</span>
                  <span className="font-mono text-xs text-[var(--obsidian-muted)]">
                    {page.path}
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Projects" className={GROUP_HEADING_CLASS}>
              {projects.map((project) => (
                <Command.Item
                  key={project.slug}
                  value={`${project.title} ${project.industry}`}
                  keywords={[project.title, project.industry, ...project.services]}
                  onSelect={() => navigateTo(`/projects/${project.slug}`)}
                  className={ITEM_CLASS}
                >
                  <span className="font-medium truncate min-w-0 flex-1">{project.title}</span>
                  <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-[var(--obsidian-muted)] max-w-[44%] sm:max-w-none shrink-0">
                    <span className="truncate">{project.industry}</span>
                    <ArrowUpRight size={13} className="text-[var(--obsidian-accent)] shrink-0" aria-hidden="true" />
                  </span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="Actions" className={GROUP_HEADING_CLASS}>
              <Command.Item
                value="Copy email"
                keywords={["email", "mail", CONTACT_EMAIL]}
                onSelect={handleCopyEmail}
                className={ITEM_CLASS}
              >
                <span className="inline-flex items-center gap-2.5 font-medium">
                  <Copy size={14} className="text-[var(--obsidian-muted)]" aria-hidden="true" />
                  Copy email address
                </span>
                <span className="font-mono text-[11px] text-[var(--obsidian-muted)]">
                  {CONTACT_EMAIL}
                </span>
              </Command.Item>

              <Command.Item
                value="Open on GitHub"
                keywords={["github", "code", "Tjaiwo"]}
                onSelect={handleOpenGithub}
                className={ITEM_CLASS}
              >
                <span className="inline-flex items-center gap-2.5 font-medium">
                  <Github size={14} className="text-[var(--obsidian-muted)]" aria-hidden="true" />
                  Open GitHub profile
                </span>
                <ArrowUpRight size={13} className="text-[var(--obsidian-muted)]" aria-hidden="true" />
              </Command.Item>
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between px-5 py-2.5 border-t border-[var(--obsidian-rule)] bg-[var(--obsidian-surface)] font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--obsidian-muted)]">
            <span>↑↓ Navigate · ↵ Open</span>
            <span>Esc Close</span>
          </div>
        </m.div>
      </Command.Dialog>
    </>
  );
}
