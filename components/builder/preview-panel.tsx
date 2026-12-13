"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Globe,
  Loader2,
  Lock,
  Maximize2,
  Minimize2,
  RotateCw,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

export type Device = "desktop" | "tablet" | "mobile";

const DEVICE_LABEL: Record<Device, string> = {
  desktop: "1440 × 900",
  tablet: "834 × 1112",
  mobile: "390 × 844",
};

const WIDTH_CLASS: Record<Device, string> = {
  desktop: "w-full",
  tablet: "w-full max-w-[834px] lg:w-[86%]",
  mobile: "w-full max-w-[390px] lg:w-[46%]",
};

const GENERATION_STEPS = [
  "Reading the brief",
  "Checking the free model",
  "Writing the website",
  "Compiling live preview",
];

export function PreviewPanel({
  device,
  version,
  generating,
  generationStep,
  generatingTitle,
  fullscreen,
  onToggleFullscreen,
  html,
  projectName,
  sample,
  providerLabel,
  canGenerate,
  onGenerate,
}: {
  device: Device;
  version: number;
  generating: boolean;
  generationStep: number;
  generatingTitle: string;
  fullscreen: boolean;
  onToggleFullscreen: () => void;
  html?: string;
  projectName: string;
  sample: boolean;
  providerLabel: string;
  canGenerate: boolean;
  onGenerate: () => void;
}) {
  const [reloadKey, setReloadKey] = useState(0);
  const slug = slugify(projectName);

  return (
    <div
      className={cn(
        "flex h-full min-h-0 w-full min-w-0 flex-1 flex-col",
        fullscreen ? "fixed inset-0 z-[65] bg-bg" : "bg-inset/50",
      )}
    >
      {/* Browser chrome */}
      <div className="flex h-10 shrink-0 items-center gap-2 border-b border-line/[0.07] bg-surface/30 px-2.5 sm:px-3">
        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="size-2 rounded-full bg-[#ff5f57]/60" />
          <span className="size-2 rounded-full bg-[#febc2e]/60" />
          <span className="size-2 rounded-full bg-[#28c840]/60" />
        </div>
        <div className="hidden items-center gap-0.5 text-muted/40 sm:flex">
          <button
            type="button"
            className="flex size-6 items-center justify-center rounded transition-colors hover:bg-line/[0.05] hover:text-muted"
            aria-label="Back"
          >
            <ChevronLeft className="size-3" />
          </button>
          <button
            type="button"
            className="flex size-6 items-center justify-center rounded text-muted/30 transition-colors hover:bg-line/[0.05] hover:text-muted"
            aria-label="Forward"
          >
            <ChevronRight className="size-3" />
          </button>
        </div>

        <div className="mx-auto flex h-6 w-full max-w-[360px] items-center gap-1.5 rounded-md border border-line/[0.07] bg-bg/50 px-2">
          <Lock className="size-2.5 text-emerald-400/60" />
          <span className="truncate font-mono text-[9px] text-muted/70">{slug}.nexora.app</span>
          <span className="ml-auto rounded border border-line/[0.08] px-1 py-px font-mono text-[7px] uppercase tracking-[0.06em] text-muted/40">
            {sample ? "sample" : html ? "local" : "empty"}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="flex size-8 items-center justify-center rounded-lg text-muted/50 transition-colors hover:bg-line/[0.05] hover:text-fg"
            aria-label="Reload preview"
            title="Reload preview"
          >
            <RotateCw className="size-3" />
          </button>
          <a
            href="/preview-placeholder"
            onClick={(event) => event.preventDefault()}
            className="hidden size-6 items-center justify-center rounded text-muted/50 transition-colors hover:bg-line/[0.05] hover:text-fg sm:flex"
            title="Preview is sandboxed inside the builder"
            aria-label="Open preview (sandboxed)"
          >
            <Globe className="size-3" />
          </a>
          <button
            type="button"
            onClick={onToggleFullscreen}
            className="flex size-8 items-center justify-center rounded-lg text-muted/50 transition-colors hover:bg-line/[0.05] hover:text-fg"
            aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen preview"}
            title={fullscreen ? "Exit fullscreen" : "Fullscreen preview"}
          >
            {fullscreen ? <Minimize2 className="size-3" /> : <Maximize2 className="size-3" />}
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0 dot-mask opacity-40" />
        <div
          className="pointer-events-none absolute left-1/2 top-1/2 size-[60%] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[100px]"
          style={{ background: "radial-gradient(circle, rgb(var(--accent) / 0.35), transparent 70%)" }}
        />

        <div className="relative flex h-full w-full items-center justify-center p-2.5 sm:p-4">
          <div
            className={cn(
              "relative h-full overflow-hidden bg-white shadow-[0_25px_80px_-30px_rgba(0,0,0,0.7)] transition-[width,border-radius] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]",
              WIDTH_CLASS[device],
              device === "desktop"
                ? "rounded-lg border border-line/[0.12]"
                : "rounded-[26px] border-[6px] border-[#14141c] ring-1 ring-white/10 sm:border-[8px]",
            )}
          >
            {device === "mobile" && (
              <div className="absolute left-1/2 top-1.5 z-10 h-[14px] w-[72px] -translate-x-1/2 rounded-full bg-[#14141c]" />
            )}
            {device === "tablet" && (
              <div className="absolute left-1/2 top-1 z-10 size-[4px] -translate-x-1/2 rounded-full bg-white/25" />
            )}

            {html ? (
              <iframe
                key={`${version}-${reloadKey}`}
                srcDoc={html}
                title={`${projectName} live preview`}
                sandbox="allow-scripts allow-forms"
                className="h-full w-full border-0 bg-white"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-[#0b0b11] px-6 text-center">
                <span className="flex size-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-violet-300">
                  <Sparkles className="size-5" />
                </span>
                <h3 className="mt-4 text-[13px] font-medium text-white/80">
                  {canGenerate ? "Ready to build" : "No website yet"}
                </h3>
                <p className="mt-1.5 max-w-[300px] text-[11px] leading-relaxed text-white/40">
                  {canGenerate
                    ? "Connect a free provider and generate the first version from your brief. Nothing is pre-filled."
                    : "Add a brief in the chat to describe the site you want."}
                </p>
                {canGenerate && (
                  <button
                    type="button"
                    onClick={onGenerate}
                    disabled={generating}
                    className="btn-accent mt-4 h-8 gap-1.5 px-3 text-[10.5px]"
                  >
                    {generating ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <Sparkles className="size-3" />
                    )}
                    Generate with free AI
                  </button>
                )}
              </div>
            )}

            {generating && (
              <div className="pointer-events-none absolute inset-x-0 top-0 z-20">
                <div className="h-px w-full animate-scan bg-gradient-to-r from-transparent via-accent-soft to-transparent shadow-[0_0_20px_4px_rgba(139,92,246,0.35)]" />
              </div>
            )}
          </div>
        </div>

        <span className="pointer-events-none absolute bottom-2.5 left-3 hidden items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/35 sm:flex">
          <span className="size-1 rounded-full bg-emerald-400/60" />
          Sandboxed preview — read-only to the app
        </span>
        <span className="pointer-events-none absolute bottom-2.5 right-3 hidden font-mono text-[8px] uppercase tracking-[0.1em] text-muted/35 sm:block">
          {DEVICE_LABEL[device]} · v1.{version}
        </span>

        <AnimatePresence>
          {generating && (
            <GenerationOverlay
              step={generationStep}
              title={generatingTitle}
              providerLabel={providerLabel}
            />
          )}
        </AnimatePresence>
      </div>

      {/* Status bar */}
      <div className="flex h-7 shrink-0 items-center gap-3 border-t border-line/[0.07] bg-surface/40 px-3 font-mono text-[8px] uppercase tracking-[0.08em] text-muted/45">
        <span className="flex items-center gap-1.5">
          <span className="size-1 rounded-full bg-emerald-400/80" />
          {sample ? "sample preview" : html ? "live preview" : "empty project"}
        </span>
        <span className="hidden items-center gap-1.5 sm:flex">
          <span className="text-muted/25">/</span> {slug}
        </span>
        <span className="hidden items-center gap-1.5 md:flex">
          <span className="text-muted/25">/</span> {DEVICE_LABEL[device]}
        </span>
        <span className="ml-auto hidden items-center gap-1.5 text-emerald-400/60 sm:flex">
          <Check className="size-2.5" /> no build step
        </span>
        <span className="ml-auto flex items-center gap-1.5 sm:ml-0">
          {providerLabel || "free tier"}
        </span>
      </div>
    </div>
  );
}

function GenerationOverlay({
  step,
  title,
  providerLabel,
}: {
  step: number;
  title: string;
  providerLabel: string;
}) {
  const progress = Math.min(96, 12 + step * 27);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-30 flex items-center justify-center bg-bg/65 p-4 backdrop-blur-[6px]"
    >
      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 10, scale: 0.98 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-[330px] overflow-hidden rounded-2xl border border-line/[0.12] bg-surface/95 p-5 shadow-[0_40px_100px_-20px_rgba(0,0,0,0.8)] backdrop-blur-2xl"
      >
        <div className="flex items-start justify-between">
          <div className="relative flex size-11 items-center justify-center">
            <span className="absolute inset-0 animate-spin-slow rounded-full border border-accent/25 border-t-accent-soft" />
            <span
              className="absolute inset-1.5 rounded-full border border-fuchsia-400/15 border-b-fuchsia-400/50"
              style={{ animation: "spin-slow 4s linear infinite reverse" }}
            />
            <span className="flex size-7 items-center justify-center rounded-full bg-accent/15 shadow-[0_0_20px_rgba(139,92,246,0.35)]">
              <Sparkles className="size-3.5 text-accent-soft" />
            </span>
          </div>
          <span className="rounded-[4px] border border-emerald-400/20 bg-emerald-400/[0.07] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-emerald-400/80">
            free tier
          </span>
        </div>

        <h3 className="mt-4 text-[14px] font-medium tracking-[-0.01em] text-fg">{title}</h3>
        <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
          Streaming from {providerLabel || "a free provider"}. Stops at the free limit — no paid
          model is used.
        </p>

        <div className="mt-4 space-y-2">
          {GENERATION_STEPS.map((label, index) => {
            const done = index < step;
            const active = index === step;
            return (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={cn(
                    "flex size-4 items-center justify-center rounded-full border",
                    done
                      ? "border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                      : active
                        ? "border-accent/40 bg-accent/10 text-accent-soft"
                        : "border-line/[0.1] text-muted/25",
                  )}
                >
                  {done ? (
                    <Check className="size-2.5" strokeWidth={3} />
                  ) : active ? (
                    <Loader2 className="size-2.5 animate-spin" />
                  ) : (
                    <span className="size-1 rounded-full bg-current" />
                  )}
                </span>
                <span
                  className={cn(
                    "text-[10.5px]",
                    done
                      ? "text-muted/50 line-through decoration-muted/20"
                      : active
                        ? "text-fg/85"
                        : "text-muted/40",
                  )}
                >
                  {label}
                </span>
                {active && (
                  <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.08em] text-accent-soft/70">
                    live
                  </span>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 h-1 overflow-hidden rounded-full bg-line/[0.08]">
          <motion.div
            className="relative h-full rounded-full bg-gradient-to-r from-accent via-accent-soft to-fuchsia-400"
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <span className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/40 to-transparent" />
          </motion.div>
        </div>
        <div className="mt-2 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.08em] text-muted/40">
          <span>No card · no auto-upgrade</span>
          <span>{progress}%</span>
        </div>
      </motion.div>
    </motion.div>
  );
}

function slugify(value: string) {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "site"
  );
}
