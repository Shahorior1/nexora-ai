"use client";

import { motion, useReducedMotion } from "framer-motion";
import {
  ArrowUpRight,
  Globe,
  Hammer,
  MessageSquare,
  MousePointer2,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { PromptComposer } from "@/components/landing/prompt-composer";
import { SiteThumb } from "@/components/ui/site-thumb";
import { cn } from "@/lib/utils";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  const reduce = useReducedMotion();

  return (
    <section className="relative overflow-hidden pb-20 pt-[calc(120px+env(safe-area-inset-top))] sm:pt-[calc(136px+env(safe-area-inset-top))]">
      {/* Atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute inset-0 grid-mask" />
        <div
          className="absolute left-1/2 top-[-18%] h-[620px] w-[900px] -translate-x-1/2 rounded-full blur-[110px]"
          style={{
            background:
              "radial-gradient(ellipse, rgb(var(--accent) / 0.26) 0%, rgba(99,102,241,0.10) 42%, transparent 70%)",
          }}
        />
        <div className="absolute -left-40 top-[36%] size-[420px] rounded-full bg-fuchsia-500/[0.055] blur-[100px]" />
        <div className="absolute -right-40 top-[20%] size-[380px] rounded-full bg-indigo-500/[0.08] blur-[100px]" />
        <div className="absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-bg/80 to-transparent" />
      </div>

      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="relative mx-auto flex max-w-[900px] flex-col items-center text-center">
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-7 flex items-center gap-2"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-line/[0.1] bg-line/[0.03] py-1 pl-1.5 pr-3 backdrop-blur">
              <span className="flex items-center gap-1.5 rounded-full bg-accent/15 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-accent-soft">
                <span className="live-dot" />
                Live sample
              </span>
              <span className="text-[11px] text-muted">
                NEXORA 1.0 · Phase 2 · free providers
              </span>
            </span>
          </motion.div>

          <h1 className="relative flex flex-col items-center text-[clamp(44px,11.5vw,118px)] font-medium leading-[0.9] tracking-[-0.045em]">
            {["Imagine it.", "Build it."].map((line, index) => (
              <span key={line} className="block overflow-hidden pb-[0.06em]">
                <motion.span
                  className="block muted-gradient"
                  initial={reduce ? false : { y: "110%", opacity: 0 }}
                  animate={{ y: "0%", opacity: 1 }}
                  transition={{ duration: 1, delay: 0.1 + index * 0.11, ease }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
            <span className="block overflow-hidden pb-[0.1em]">
              <motion.span
                className="display block italic text-gradient pr-[0.06em]"
                initial={reduce ? false : { y: "110%", opacity: 0 }}
                animate={{ y: "0%", opacity: 1 }}
                transition={{ duration: 1, delay: 0.32, ease }}
              >
                Launch it.
              </motion.span>
            </span>
          </h1>

          <motion.p
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.5, ease }}
            className="mt-7 max-w-[560px] text-balance text-[14.5px] leading-relaxed text-muted sm:text-[15.5px]"
          >
            NEXORA is a design studio you talk to. Describe a website in one
            sentence — it designs the layout, writes the copy, and builds a real
            site you can refine in conversation.
          </motion.p>

          <motion.div
            initial={reduce ? false : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.45, ease }}
            className="mt-9 flex w-full justify-center"
          >
            <PromptComposer />
          </motion.div>

          <motion.div
            initial={reduce ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted/70"
          >
            <span className="flex items-center gap-1.5">
              <Hammer className="size-3" /> No design brief
            </span>
            <span className="size-0.5 rounded-full bg-muted/30" />
            <span className="flex items-center gap-1.5">
              <Globe className="size-3" /> Production-grade code
            </span>
            <span className="size-0.5 rounded-full bg-muted/30" />
            <span className="flex items-center gap-1.5">
              <MessageSquare className="size-3" /> Refine by chat
            </span>
          </motion.div>
        </div>

        {/* Product frame */}
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 44, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1.15, delay: 0.6, ease }}
          className="relative mx-auto mt-16 max-w-[1120px] sm:mt-20"
        >
          <div
            className="pointer-events-none absolute -inset-x-10 -bottom-16 top-10 -z-10 blur-3xl"
            style={{
              background:
                "radial-gradient(ellipse at 50% 55%, rgb(var(--accent) / 0.2), transparent 66%)",
            }}
          />
          <div className="relative overflow-hidden rounded-2xl border border-line/[0.12] bg-surface/80 p-1.5 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur sm:rounded-[22px] sm:p-2">
            <div className="overflow-hidden rounded-xl border border-line/[0.08] bg-bg sm:rounded-2xl">
              <HeroWorkspace />
            </div>
          </div>

          <motion.div
            animate={reduce ? undefined : { y: [0, -7, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -left-6 top-[30%] hidden lg:block"
          >
            <div className="flex items-center gap-2.5 rounded-xl border border-line/[0.1] bg-elevated/90 px-3 py-2.5 shadow-lift backdrop-blur-xl">
              <span className="flex size-7 items-center justify-center rounded-lg bg-emerald-400/10 text-emerald-400">
                <MousePointer2 className="size-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-fg">Preview is live</p>
                <p className="font-mono text-[9px] text-muted">norr-studio · 42ms</p>
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={reduce ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute -right-5 bottom-[18%] hidden lg:block"
          >
            <div className="flex items-center gap-2.5 rounded-xl border border-line/[0.1] bg-elevated/90 px-3 py-2.5 shadow-lift backdrop-blur-xl">
              <span className="flex size-7 items-center justify-center rounded-lg bg-accent/15 text-accent-soft">
                <Sparkles className="size-3.5" />
              </span>
              <div>
                <p className="text-[11px] font-medium text-fg">3 files changed</p>
                <p className="font-mono text-[9px] text-muted">Pollinations Free · 18s</p>
              </div>
              <ArrowUpRight className="size-3.5 text-muted" />
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

function HeroWorkspace() {
  return (
    <div className="relative">
      {/* Window chrome */}
      <div className="flex h-9 items-center justify-between border-b border-line/[0.07] bg-surface/60 px-3 sm:h-10 sm:px-4">
        <div className="flex items-center gap-1.5">
          <span className="size-2 rounded-full bg-[#ff5f57]/70" />
          <span className="size-2 rounded-full bg-[#febc2e]/70" />
          <span className="size-2 rounded-full bg-[#28c840]/70" />
          <span className="ml-2 hidden items-center gap-1.5 font-mono text-[9px] text-muted sm:flex">
            <span className="rounded bg-line/[0.06] px-1.5 py-0.5">norr-studio</span>
            <span className="text-muted/50">/</span>
            <span className="text-muted/70">app/page.tsx</span>
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="hidden items-center gap-1 rounded-md border border-line/[0.08] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.12em] text-muted sm:flex">
            <span className="size-1 rounded-full bg-emerald-400" /> Saved
          </span>
          <span className="rounded-md bg-fg px-2 py-1 text-[8.5px] font-medium text-bg">Share</span>
        </div>
      </div>

      <div className="flex h-[300px] sm:h-[380px] md:h-[440px]">
        {/* Chat */}
        <div className="hidden w-[34%] shrink-0 flex-col border-r border-line/[0.07] bg-surface/30 p-3 sm:flex lg:p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="flex size-4 items-center justify-center rounded-[5px] bg-accent/15 text-accent-soft">
                <Sparkles className="size-2.5" />
              </span>
              <span className="text-[10px] font-medium text-fg">NEXORA Agent</span>
            </div>
            <span className="font-mono text-[8px] text-muted">pollinations · openai-fast</span>
          </div>

          <div className="mt-4 flex-1 space-y-2.5 overflow-hidden">
            <MiniBubble side="assistant">
              What are we building today?
            </MiniBubble>
            <MiniBubble side="user">
              A portfolio for an Oslo architecture studio. Warm, editorial,
              oversized serif.
            </MiniBubble>
            <MiniBubble side="assistant" accent>
              On it. I&apos;ll set up an editorial hero, a selected-work grid and
              a studio statement.
              <div className="mt-2 space-y-1 border-t border-line/[0.08] pt-2 font-mono text-[8px] text-muted">
                <div className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-emerald-400" /> app/page.tsx
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-emerald-400" /> components/hero.tsx
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="size-1 rounded-full bg-emerald-400" /> app/globals.css
                </div>
              </div>
            </MiniBubble>
          </div>

          <div className="mt-2 rounded-lg border border-line/[0.1] bg-bg/70 p-2">
            <p className="text-[9px] text-muted/60">Refine the hero spacing…</p>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="font-mono text-[7.5px] text-muted/50">Pollinations Free</span>
              <span className="flex size-4 items-center justify-center rounded bg-accent text-white">
                <ArrowUpRight className="size-2.5" />
              </span>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="relative flex flex-1 flex-col bg-inset/60">
          <div className="flex h-8 items-center justify-between border-b border-line/[0.06] px-3">
            <div className="flex items-center gap-2 font-mono text-[8px] text-muted">
              <span className="flex gap-1">
                <span className="size-1.5 rounded-full bg-line/20" />
                <span className="size-1.5 rounded-full bg-line/20" />
                <span className="size-1.5 rounded-full bg-line/20" />
              </span>
              <span className="hidden rounded border border-line/[0.08] bg-bg/50 px-2 py-0.5 sm:inline">
                norr-studio.nexora.app
              </span>
            </div>
            <div className="flex items-center gap-1">
              <span className="rounded bg-line/[0.06] px-1.5 py-0.5 font-mono text-[7.5px] text-muted">
                Desktop
              </span>
              <span className="px-1.5 py-0.5 font-mono text-[7.5px] text-muted/50">Tablet</span>
              <span className="px-1.5 py-0.5 font-mono text-[7.5px] text-muted/50">Mobile</span>
            </div>
          </div>
          <div className="relative flex-1 overflow-hidden p-2 sm:p-3">
            <div className="relative h-full w-full overflow-hidden rounded-lg border border-line/[0.08] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.5)]">
              <SiteThumb variant="norr" className="h-full" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniBubble({
  children,
  side,
  accent,
}: {
  children: React.ReactNode;
  side: "user" | "assistant";
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-lg px-2.5 py-2 text-[9.5px] leading-relaxed",
        side === "user"
          ? "ml-5 border border-line/[0.08] bg-line/[0.04] text-fg/85"
          : accent
            ? "border border-accent/[0.18] bg-accent/[0.07] text-fg/85"
            : "mr-3 border border-line/[0.07] bg-surface/60 text-muted",
      )}
    >
      {children}
    </div>
  );
}
