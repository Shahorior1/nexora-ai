"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "#workspace", label: "Workspace" },
  { href: "#templates", label: "Templates" },
  { href: "#models", label: "Models" },
  { href: "#workflow", label: "Workflow" },
];

export function LandingNav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 pt-[env(safe-area-inset-top)]">
      <div
        className={cn(
          "transition-all duration-500",
          scrolled
            ? "border-b border-line/[0.07] bg-bg/70 backdrop-blur-2xl"
            : "border-b border-transparent bg-transparent",
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-[1240px] items-center justify-between gap-2 px-4 sm:px-8">
          <Link href="/" className="group flex items-center" aria-label="NEXORA AI home">
            <Logo />
          </Link>

          <nav className="hidden items-center gap-1 md:flex">
            {LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3.5 py-2 text-[13px] text-muted transition-colors hover:text-fg"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <ThemeToggle className="hidden sm:inline-flex" />
            <Link
              href="/dashboard"
              className="btn-ghost hidden h-9 px-4 text-[12.5px] sm:inline-flex"
              title="No login yet — the studio is local-first"
            >
              Studio
            </Link>
            <Link
              href="/dashboard"
              className="btn-primary group h-9 shrink-0 gap-1.5 pl-3 pr-2.5 text-[12.5px] sm:pl-4 sm:pr-3"
            >
              <span className="hidden sm:inline">Start building</span>
              <span className="sm:hidden">Build</span>
              <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="btn-ghost size-9 p-0 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="size-4" />
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 h-[100dvh] overflow-y-auto bg-bg/95 pb-[env(safe-area-inset-bottom)] pt-[env(safe-area-inset-top)] backdrop-blur-2xl md:hidden"
          >
            <div className="flex h-[68px] items-center justify-between px-5">
              <Logo />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="btn-ghost size-9 p-0"
                aria-label="Close menu"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="flex flex-col px-5 pt-8">
              {LINKS.map((link, i) => (
                <motion.a
                  key={link.href}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i }}
                  className="flex items-center justify-between border-b border-line/[0.08] py-5 text-2xl tracking-tight text-fg"
                >
                  {link.label}
                  <span className="font-mono text-[10px] text-muted">0{i + 1}</span>
                </motion.a>
              ))}
              <div className="mt-8 flex items-center gap-3">
                <ThemeToggle />
                <Link
                  href="/dashboard"
                  onClick={() => setOpen(false)}
                  className="btn-primary h-11 flex-1 gap-2"
                >
                  Open studio <ArrowRight className="size-4" />
                </Link>
              </div>
              <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
                Phase 2 · Local-first · free providers
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
