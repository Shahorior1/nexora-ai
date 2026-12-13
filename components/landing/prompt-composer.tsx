"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Loader2,
  Paperclip,
  Shuffle,
  Sparkles,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import {
  DEFAULT_FREE_MODEL,
  FREE_KIND_LABEL,
  FREE_MODELS,
  type FreeKind,
} from "@/lib/ai/catalog";
import { newProjectId } from "@/lib/projects-store";
import { PROMPT_IDEAS, TEMPLATES } from "@/lib/data";
import { cn } from "@/lib/utils";

export function PromptComposer({
  variant = "hero",
  initialPrompt = "",
  initialModel = DEFAULT_FREE_MODEL.key,
  autoFocus = false,
  onSubmitted,
}: {
  variant?: "hero" | "compact";
  initialPrompt?: string;
  /** Catalog key: provider:model */
  initialModel?: string;
  autoFocus?: boolean;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const [prompt, setPrompt] = useState(initialPrompt);
  const [modelKey, setModelKey] = useState(() =>
    FREE_MODELS.some((entry) => entry.key === initialModel)
      ? initialModel
      : DEFAULT_FREE_MODEL.key,
  );
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [ideaIndex, setIdeaIndex] = useState(0);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const selected = FREE_MODELS.find((entry) => entry.key === modelKey) ?? DEFAULT_FREE_MODEL;

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, variant === "hero" ? 168 : 120)}px`;
  }, [prompt, variant]);

  useEffect(() => {
    if (!autoFocus) return;
    const timer = setTimeout(() => textareaRef.current?.focus(), 350);
    return () => clearTimeout(timer);
  }, [autoFocus]);

  useEffect(() => {
    if (!open) return;
    const onClick = (event: MouseEvent) => {
      if (!dropdownRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function shuffleIdea() {
    const next = (ideaIndex + 1) % PROMPT_IDEAS.length;
    setIdeaIndex(next);
    setPrompt(PROMPT_IDEAS[next]);
    textareaRef.current?.focus();
  }

  function submit() {
    if (!prompt.trim() || loading) {
      if (!prompt.trim()) textareaRef.current?.focus();
      return;
    }
    setLoading(true);
    onSubmitted?.();

    const isTemplatePrompt = TEMPLATES.some((template) =>
      prompt.toLowerCase().includes(template.name.toLowerCase()),
    );
    const template = isTemplatePrompt
      ? TEMPLATES.find((t) => prompt.toLowerCase().includes(t.name.toLowerCase()))
      : TEMPLATES[0];

    const params = new URLSearchParams({
      prompt: prompt.trim(),
      provider: selected.provider,
      model: selected.id,
      fresh: "1",
    });
    if (template) params.set("template", template.id);

    // The builder performs the real request. A short pause makes the launch
    // feel physical without pretending work already happened.
    window.setTimeout(() => {
      router.push(`/builder/${newProjectId()}?${params.toString()}`);
    }, 450);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      submit();
    }
  }

  return (
    <div className={cn("relative w-full", variant === "hero" ? "max-w-[760px]" : "max-w-none")}>
      <div
        className="pointer-events-none absolute -inset-x-16 -bottom-20 -top-8 -z-10 opacity-60 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at 50% 60%, rgb(var(--accent) / 0.22), transparent 65%)",
        }}
      />
      <div
        className={cn(
          "relative rounded-[22px] p-px transition-all duration-500",
          focused
            ? "bg-gradient-to-b from-accent/60 via-accent/20 to-line/[0.06]"
            : "bg-gradient-to-b from-line/[0.16] via-line/[0.08] to-line/[0.04]",
        )}
      >
        <div
          className={cn(
            "relative rounded-[21px] bg-surface/95 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] backdrop-blur-xl",
            variant === "hero" ? "p-4 sm:p-5" : "p-3",
          )}
        >
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-accent/20 bg-accent/10 text-accent-soft">
              <Sparkles className="size-3.5" />
            </div>
            <textarea
              ref={textareaRef}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              rows={variant === "hero" ? 2 : 1}
              placeholder="Describe the website you want to build…"
              aria-label="Describe the website you want to build"
              className={cn(
                "scroll-thin min-h-[52px] w-full resize-none bg-transparent text-[14.5px] leading-relaxed text-fg outline-none placeholder:text-muted/55 sm:text-[15px]",
                variant === "compact" && "min-h-[40px] text-[13.5px]",
              )}
            />
          </div>

          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-line/[0.06] pt-3">
            <div className="flex items-center gap-1.5">
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setOpen((value) => !value)}
                  aria-expanded={open}
                  aria-haspopup="listbox"
                  className="flex h-9 items-center gap-1 rounded-lg border border-line/[0.1] bg-line/[0.03] px-2 text-[11.5px] text-fg transition-colors hover:bg-line/[0.06] sm:h-8"
                >
                  <span className="flex size-3.5 items-center justify-center rounded-[4px] bg-emerald-400/15">
                    <span className="size-1 rounded-full bg-emerald-400" />
                  </span>
                  <span className="max-w-[120px] truncate sm:max-w-none">{selected.name}</span>
                  <ChevronDown
                    className={cn("size-3 text-muted transition-transform", open && "rotate-180")}
                  />
                </button>

                <AnimatePresence>
                  {open && (
                    <motion.div
                      initial={{ opacity: 0, y: 6, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 6, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                      className="scroll-thin absolute bottom-[calc(100%+8px)] left-0 z-50 max-h-[min(58vh,360px)] w-[320px] overflow-y-auto rounded-xl border border-line/[0.1] bg-elevated p-1.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] backdrop-blur-2xl"
                      role="listbox"
                    >
                      <p className="px-2.5 pb-1.5 pt-1 font-mono text-[9.5px] uppercase tracking-[0.16em] text-muted">
                        Free models only
                      </p>
                      {FREE_MODELS.map((entry) => (
                        <button
                          key={entry.key}
                          type="button"
                          role="option"
                          aria-selected={entry.key === modelKey}
                          onClick={() => {
                            setModelKey(entry.key);
                            setOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-line/[0.05]",
                            entry.key === modelKey && "bg-line/[0.04]",
                          )}
                        >
                          <span
                            className={cn(
                              "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                              entry.key === modelKey
                                ? "border-accent bg-accent text-white"
                                : "border-line/[0.2] text-transparent",
                            )}
                          >
                            <Check className="size-2.5" strokeWidth={3} />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5">
                              <span className="text-[12.5px] font-medium text-fg">
                                {entry.name}
                              </span>
                              {entry.recommended && (
                                <span className="rounded-[3px] bg-accent/15 px-1 py-px font-mono text-[8px] uppercase tracking-wider text-accent-soft">
                                  Rec
                                </span>
                              )}
                              <span className="rounded-[3px] bg-emerald-400/10 px-1 py-px font-mono text-[7px] uppercase tracking-wider text-emerald-400/70">
                                {FREE_KIND_LABEL[entry.kind as FreeKind] ?? "free"}
                              </span>
                            </span>
                            <span className="mt-0.5 block text-[10.5px] leading-snug text-muted">
                              {entry.description}
                            </span>
                          </span>
                        </button>
                      ))}
                      <p className="border-t border-line/[0.07] px-2.5 pb-1 pt-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/70">
                        No card · keys stay server-side
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <span className="hidden h-5 w-px bg-line/[0.08] sm:block" />

              <button
                type="button"
                onClick={shuffleIdea}
                className="flex h-9 items-center gap-1.5 rounded-lg px-2 text-[11.5px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg sm:h-8"
                title="Surprise me with a prompt"
              >
                <Shuffle className="size-3.5" />
                <span className="hidden sm:inline">Surprise me</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                title="Attachments arrive in a later phase"
                className="relative flex h-9 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg sm:h-8"
                aria-label="Attach a reference (not available yet)"
              >
                <Paperclip className="size-3.5" />
                <span className="absolute -right-0.5 -top-0.5 size-1.5 rounded-full border border-surface bg-amber-400/70" />
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={loading}
                className="btn-accent group h-9 rounded-lg pl-3 pr-1.5 text-[11.5px] sm:h-8"
              >
                {loading ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin" />
                    Opening studio
                  </>
                ) : (
                  <>
                    Build site
                    <span className="ml-1 flex size-5 items-center justify-center rounded-md bg-white/15 transition-transform group-hover:translate-y-[-1px]">
                      <ArrowUp className="size-3" />
                    </span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1">
        <div className="flex flex-wrap items-center gap-1.5">
          {PROMPT_IDEAS.slice(0, 3).map((idea) => (
            <button
              key={idea}
              type="button"
              onClick={() => {
                setPrompt(idea);
                textareaRef.current?.focus();
              }}
              className="min-h-8 rounded-full border border-line/[0.08] bg-surface/40 px-3 py-1.5 text-[10.5px] text-muted backdrop-blur transition-colors hover:border-line/[0.16] hover:text-fg"
            >
              {idea.length > 38 ? `${idea.slice(0, 36)}…` : idea}
            </button>
          ))}
        </div>
        <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted/60">
          Free tier · no card · no fake output
        </span>
      </div>
    </div>
  );
}
