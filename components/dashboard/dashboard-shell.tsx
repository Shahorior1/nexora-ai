"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  Bell,
  BookOpen,
  ChevronDown,
  Command,
  FolderKanban,
  LayoutGrid,
  LayoutTemplate,
  LifeBuoy,
  Menu,
  Plus,
  Search,
  Sparkles,
  Wand2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { BrandMark, Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const NAV = [
  {
    label: "Workspace",
    items: [
      { href: "/dashboard", label: "Overview", icon: LayoutGrid },
      { href: "/dashboard/projects", label: "Projects", icon: FolderKanban },
      { href: "/dashboard/templates", label: "Templates", icon: LayoutTemplate },
      { href: "/builder/norr-studio", label: "AI Builder", icon: Wand2, accent: true },
    ],
  },
  {
    label: "Studio",
    items: [
      { href: "/dashboard#activity", label: "Activity", icon: Activity },
      { href: "/#models", label: "Usage & limits", icon: Sparkles },
    ],
  },
];

const SECONDARY = [
  { href: "/#workflow", label: "Documentation", icon: BookOpen },
  { href: "/#workspace", label: "Support", icon: LifeBuoy },
];

function useActive(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard";
  if (href.includes("#")) return false;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 shrink-0 items-center justify-between px-5">
        <Link href="/" onClick={onNavigate} aria-label="NEXORA AI home">
          <Logo />
        </Link>
      </div>

      <div className="px-3">
        <button
          type="button"
          className="group flex w-full items-center gap-2.5 rounded-xl border border-line/[0.08] bg-line/[0.025] p-2.5 text-left transition-colors hover:bg-line/[0.05]"
        >
          <span className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-indigo-500 text-[10px] font-semibold text-white">
            NX
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[12px] font-medium text-fg">
              Local studio
            </span>
            <span className="flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/60">
              Free tier <span className="size-0.5 rounded-full bg-muted/40" /> no card
            </span>
          </span>
          <ChevronDown className="size-3 text-muted transition-transform group-hover:translate-y-0.5" />
        </button>
      </div>

      <nav className="scroll-thin mt-6 flex-1 overflow-y-auto px-3 pb-4">
        {NAV.map((group) => (
          <div key={group.label} className="mb-5">
            <p className="mb-2 px-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-muted/45">
              {group.label}
            </p>
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const active = useActive(pathname, item.href);
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={onNavigate}
                    className={cn(
                      "group relative flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] transition-all",
                      active
                        ? "bg-line/[0.055] text-fg"
                        : "text-muted hover:bg-line/[0.03] hover:text-fg",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="sidebar-active"
                        className="absolute left-0 top-2 h-5 w-[2px] rounded-full bg-accent shadow-[0_0_12px_rgba(139,92,246,0.7)]"
                      />
                    )}
                    <item.icon
                      className={cn(
                        "size-[15px] shrink-0 transition-colors",
                        active ? "text-accent-soft" : "text-muted/70 group-hover:text-fg",
                      )}
                    />
                    <span className="flex-1">{item.label}</span>
                    {item.accent && (
                      <span className="size-1 rounded-full bg-accent-soft shadow-[0_0_8px_rgba(167,139,250,.8)]" />
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}

        <div className="mb-5">
          <p className="mb-2 px-2.5 font-mono text-[8.5px] uppercase tracking-[0.18em] text-muted/45">
            Resources
          </p>
          <div className="space-y-0.5">
            {SECONDARY.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={onNavigate}
                className="group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[12.5px] text-muted transition-colors hover:bg-line/[0.03] hover:text-fg"
              >
                <item.icon className="size-[15px] text-muted/70 group-hover:text-fg" />
                {item.label}
                <ArrowUpRight className="ml-auto size-3 opacity-0 transition-opacity group-hover:opacity-50" />
              </Link>
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-line/[0.07] p-3" id="usage">
        <div className="rounded-xl border border-emerald-400/12 bg-gradient-to-b from-emerald-400/[0.06] to-transparent p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted">
              Free providers
            </span>
            <span className="font-mono text-[9px] text-emerald-400/80">$0 budget</span>
          </div>
          <p className="mt-2 text-[10px] leading-relaxed text-muted/70">
            No card, no credits, no upgrade path. Generation stops at the provider&apos;s
            free limit.
          </p>
          <Link
            href="/#models"
            onClick={onNavigate}
            className="mt-2.5 flex w-full items-center justify-between text-[11px] text-emerald-400/80 transition-opacity hover:opacity-80"
          >
            Free tiers &amp; limits
            <ArrowUpRight className="size-3" />
          </Link>
        </div>

        <Link
          href="/dashboard"
          onClick={onNavigate}
          className="mt-2 flex items-center gap-2.5 rounded-xl p-2 transition-colors hover:bg-line/[0.04]"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-gradient-to-br from-[#c084fc] to-[#6d28d9] text-[10px] font-semibold text-white">
            NX
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[11.5px] font-medium text-fg">
              Local workspace
            </span>
            <span className="block truncate text-[9.5px] text-muted">
              stored in this browser
            </span>
          </span>
          <ChevronDown className="size-3 text-muted" />
        </Link>
      </div>
    </div>
  );
}

function CommandPalette({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");

  const actions = [
    { label: "New project", detail: "Open a fresh AI build", href: "/builder/norr-studio?fresh=1", icon: Plus },
    { label: "Go to overview", detail: "Dashboard home", href: "/dashboard", icon: LayoutGrid },
    { label: "All projects", detail: "Manage your builds", href: "/dashboard/projects", icon: FolderKanban },
    { label: "Template library", detail: "8 curated starting points", href: "/dashboard/templates", icon: LayoutTemplate },
    { label: "Open sample builder", detail: "Norr Studio workspace", href: "/builder/norr-studio", icon: Wand2 },
    { label: "Back to landing page", detail: "nexora.ai", href: "/", icon: ArrowUpRight },
  ];

  const filtered = actions.filter((action) =>
    `${action.label} ${action.detail}`.toLowerCase().includes(query.toLowerCase()),
  );

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-black/55 px-4 pt-[16vh] backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.18 }}
            onClick={(event) => event.stopPropagation()}
            className="w-full max-w-[520px] overflow-hidden rounded-2xl border border-line/[0.12] bg-elevated/95 shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
          >
            <div className="flex items-center gap-3 border-b border-line/[0.08] px-4">
              <Search className="size-4 text-muted" />
              <input
                autoFocus
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search the studio…"
                className="h-12 flex-1 bg-transparent text-[13px] text-fg outline-none placeholder:text-muted/50"
              />
              <span className="kbd">esc</span>
            </div>
            <div className="max-h-[320px] overflow-y-auto p-2">
              <p className="px-2 pb-1.5 pt-1 font-mono text-[8.5px] uppercase tracking-[0.16em] text-muted/50">
                Navigate
              </p>
              {filtered.length === 0 && (
                <p className="px-3 py-8 text-center text-[12px] text-muted">
                  Nothing matches “{query}”.
                </p>
              )}
              {filtered.map((action) => (
                <button
                  key={action.label}
                  type="button"
                  onClick={() => {
                    onClose();
                    router.push(action.href);
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-2.5 py-2.5 text-left transition-colors hover:bg-line/[0.05]"
                >
                  <span className="flex size-7 items-center justify-center rounded-lg border border-line/[0.08] bg-line/[0.03] text-muted">
                    <action.icon className="size-3.5" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[12.5px] text-fg">{action.label}</span>
                    <span className="block text-[10.5px] text-muted">{action.detail}</span>
                  </span>
                  <ArrowUpRight className="size-3 text-muted/40" />
                </button>
              ))}
            </div>
            <div className="flex items-center gap-4 border-t border-line/[0.07] px-4 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/50">
              <span className="flex items-center gap-1.5">
                <span className="kbd">↵</span> open
              </span>
              <span className="flex items-center gap-1.5">
                <span className="kbd">esc</span> close
              </span>
              <span className="ml-auto flex items-center gap-1.5">
                <BrandMark className="size-3.5 rounded-[4px]" /> local-first
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Breadcrumbs() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const labels: Record<string, string> = {
    dashboard: "Studio",
    projects: "Projects",
    templates: "Templates",
    builder: "Builder",
    settings: "Settings",
  };

  return (
    <div className="flex min-w-0 items-center gap-2 text-[12px]">
      <span className="hidden font-mono text-[9px] uppercase tracking-[0.16em] text-muted/50 sm:block">
        NEXORA
      </span>
      <span className="hidden h-3.5 w-px bg-line/[0.1] sm:block" />
      {segments.map((segment, index) => (
        <span key={`${segment}-${index}`} className="flex min-w-0 items-center gap-2">
          {index > 0 && <span className="text-muted/30">/</span>}
          <span
            className={cn(
              "truncate capitalize",
              index === segments.length - 1 ? "text-fg" : "text-muted",
            )}
          >
            {labels[segment] ?? segment.replace(/-/g, " ")}
          </span>
        </span>
      ))}
    </div>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((value) => !value);
      }
      if (event.key === "Escape") {
        setPaletteOpen(false);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-[100dvh] bg-bg">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[248px] border-r border-line/[0.07] bg-surface/30 backdrop-blur-xl lg:block">
        <SidebarContent />
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="fixed inset-y-0 left-0 z-[51] w-[min(268px,86vw)] border-r border-line/[0.1] bg-bg pb-[env(safe-area-inset-bottom)] lg:hidden"
            >
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 z-10 flex size-8 items-center justify-center rounded-lg text-muted hover:bg-line/[0.05] hover:text-fg"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="lg:pl-[248px]">
        <header className="sticky top-0 z-30 border-b border-line/[0.07] bg-bg/75 pt-[env(safe-area-inset-top)] backdrop-blur-2xl">
          <div className="mx-auto flex h-16 max-w-[1500px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="flex size-9 items-center justify-center rounded-lg border border-line/[0.08] text-muted lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu className="size-4" />
            </button>

            <Breadcrumbs />
            <span className="demo-badge ml-1 hidden sm:inline-flex">local-first</span>

            <div className="ml-auto flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="group hidden h-8 items-center gap-2 rounded-lg border border-line/[0.08] bg-line/[0.02] pl-2.5 pr-1.5 text-[11.5px] text-muted transition-colors hover:border-line/[0.16] hover:text-fg md:flex"
              >
                <Search className="size-3.5" />
                <span className="pr-8">Search studio</span>
                <span className="flex items-center gap-0.5 rounded border border-line/[0.1] bg-line/[0.03] px-1 py-0.5 font-mono text-[8.5px]">
                  <Command className="size-2.5" />K
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaletteOpen(true)}
                className="flex size-9 items-center justify-center rounded-lg text-muted hover:bg-line/[0.05] hover:text-fg md:hidden"
                aria-label="Search"
              >
                <Search className="size-4" />
              </button>
              <ThemeToggle className="size-9" />
              <button
                type="button"
                title="Notifications are not wired yet"
                className="relative hidden size-9 items-center justify-center rounded-lg text-muted/60 transition-colors hover:bg-line/[0.05] hover:text-fg sm:flex"
                aria-label="Notifications (not wired yet)"
              >
                <Bell className="size-4" />
              </button>
              <span className="mx-1 hidden h-5 w-px bg-line/[0.08] sm:block" />
              <Link
                href="/dashboard"
                className="btn-accent group h-9 gap-1.5 pl-3 pr-2.5 text-[11.5px] sm:h-8"
                title="Start a new build from the dashboard composer"
              >
                <Plus className="size-3.5" />
                New build
              </Link>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </div>
  );
}
