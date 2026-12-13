"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { PromptComposer } from "@/components/landing/prompt-composer";
import { SiteThumb } from "@/components/ui/site-thumb";
import { TEMPLATES } from "@/lib/data";

export function NewBuildButton({
  label = "New project",
  className,
}: {
  label?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={
          className ??
          "btn-accent group h-9 gap-1.5 pl-3.5 pr-3 text-[12px]"
        }
      >
        <Plus className="size-3.5" />
        {label}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-10 backdrop-blur-md sm:py-[8vh]"
            onClick={() => setOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[600px] overflow-hidden rounded-2xl border border-line/[0.12] bg-bg shadow-[0_50px_120px_-30px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-start justify-between border-b border-line/[0.07] px-5 py-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-[15px] font-medium tracking-[-0.01em] text-fg">
                      Start a new build
                    </h2>
                    <span className="demo-badge">free</span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-muted">
                    One sentence is enough. You can refine everything after.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                  aria-label="Close"
                >
                  <X className="size-4" />
                </button>
              </div>

              <div className="px-5 py-5">
                <PromptComposer variant="compact" autoFocus onSubmitted={() => setOpen(false)} />
              </div>

              <div className="border-t border-line/[0.07] px-5 py-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-muted/60">
                    Or start from a template
                  </p>
                  <Link
                    href="/dashboard/templates"
                    onClick={() => setOpen(false)}
                    className="flex items-center gap-1 text-[10.5px] text-muted transition-colors hover:text-fg"
                  >
                    Browse all <ArrowUpRight className="size-2.5" />
                  </Link>
                </div>
                <div className="grid grid-cols-4 gap-2">
                  {TEMPLATES.slice(0, 4).map((template) => (
                    <Link
                      key={template.id}
                      href={`/builder/${template.id}?prompt=${encodeURIComponent(template.prompt)}&template=${template.id}&fresh=1`}
                      onClick={() => setOpen(false)}
                      className="group overflow-hidden rounded-lg border border-line/[0.08] transition-colors hover:border-line/[0.2]"
                    >
                      <SiteThumb variant={template.thumb} className="aspect-[4/3]" />
                      <span className="block px-1.5 py-1 text-[9.5px] text-muted transition-colors group-hover:text-fg">
                        {template.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
