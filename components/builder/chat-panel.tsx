"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowUp,
  Check,
  ChevronDown,
  Cpu,
  FileCode2,
  MessageSquare,
  Paperclip,
  RotateCcw,
  Server,
  Sparkles,
  Square,
} from "lucide-react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { BrandMark } from "@/components/ui/logo";
import type { ProviderRuntimeInfo } from "@/lib/ai/client";
import { FREE_KIND_LABEL, type FreeKind } from "@/lib/ai/catalog";
import type { ChatMessage } from "@/lib/types";
import { cn } from "@/lib/utils";

const SUGGESTIONS = [
  "Make the hero more dramatic",
  "Tighten the mobile layout",
  "Add a pricing section",
  "Refine the headline copy",
];

const ERROR_HINT: Record<string, string> = {
  not_configured: "Open provider setup and add a free key, or start Ollama.",
  auth: "The key was rejected. Update it in .env.local and restart the server.",
  free_limit: "The free limit was reached. Nothing was upgraded or charged.",
  credits_exhausted: "Promo credits are exhausted. Nothing was purchased.",
  context_too_large: "Start a new chat or ask for a smaller edit.",
  provider_unreachable: "Check your connection, or run `ollama serve` locally.",
  model_unavailable: "Pick another free model from provider setup.",
  invalid_output: "Try again, or switch to a different free model.",
};

export function ChatPanel({
  messages,
  generating,
  provider,
  model,
  providers,
  providerLabel,
  modelLabel,
  projectName,
  fileCount,
  sample,
  onSend,
  onStop,
  onClear,
  onSelectModel,
  onOpenProviders,
}: {
  messages: ChatMessage[];
  generating: boolean;
  provider: string;
  model: string;
  providers: ProviderRuntimeInfo[];
  providerLabel: string;
  modelLabel: string;
  projectName: string;
  fileCount: number;
  sample: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
  onClear: () => void;
  onSelectModel: (provider: string, model: string) => void;
  onOpenProviders: () => void;
}) {
  const [value, setValue] = useState("");
  const [openModel, setOpenModel] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const ready = providers.filter((entry) => entry.ready && entry.models.length > 0);
  const selected = ready.find((entry) => entry.id === provider);
  const selectedKind = selected?.info.kind as FreeKind | undefined;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, generating]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`;
  }, [value]);

  function send(text?: string) {
    const content = (text ?? value).trim();
    if (!content || generating) return;
    onSend(content);
    setValue("");
  }

  function handleKey(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      send();
    }
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface/20">
      {/* Panel header */}
      <div className="flex h-[52px] shrink-0 items-center justify-between border-b border-line/[0.07] px-3.5">
        <div className="flex items-center gap-2.5">
          <span className="relative flex size-7 items-center justify-center rounded-lg border border-accent/25 bg-accent/10">
            <Sparkles className="size-3.5 text-accent-soft" />
            <span
              className={cn(
                "absolute -right-0.5 -top-0.5 size-1.5 rounded-full border border-bg",
                ready.length > 0 ? "bg-emerald-400" : "bg-amber-400",
              )}
            />
          </span>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-[12px] font-medium text-fg">NEXORA Agent</span>
              <span
                className={cn(
                  "rounded-[4px] border px-1 py-px font-mono text-[7.5px] uppercase tracking-[0.08em]",
                  ready.length > 0
                    ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-400/80"
                    : "border-amber-400/20 bg-amber-400/[0.07] text-amber-400/80",
                )}
              >
                {sample ? "sample" : ready.length > 0 ? "free" : "setup"}
              </span>
            </div>
            <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
              {modelLabel} · {selectedKind ? FREE_KIND_LABEL[selectedKind] : "no provider"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={onOpenProviders}
            title="Free provider setup"
            className="flex h-7 items-center gap-1 rounded-md px-1.5 text-muted/60 transition-colors hover:bg-line/[0.05] hover:text-fg"
          >
            <Server className="size-3" />
            <span className="hidden font-mono text-[8px] uppercase tracking-[0.06em] sm:inline">
              providers
            </span>
          </button>
          <button
            type="button"
            onClick={onClear}
            disabled={generating}
            title="Reset conversation"
            className="flex size-7 items-center justify-center rounded-md text-muted/60 transition-colors hover:bg-line/[0.05] hover:text-fg disabled:opacity-40"
            aria-label="Reset conversation"
          >
            <RotateCcw className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Context strip */}
      <div className="flex h-8 shrink-0 items-center gap-2 border-b border-line/[0.05] px-3.5">
        <span className="flex items-center gap-1.5 rounded border border-line/[0.07] bg-line/[0.02] px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-[0.06em] text-muted/60">
          <FileCode2 className="size-2.5" /> {fileCount} {fileCount === 1 ? "file" : "files"}
        </span>
        <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.06em] text-muted/40">
          <span className="size-1 rounded-full bg-emerald-400/70" /> context synced
        </span>
        <span className="ml-auto max-w-[120px] truncate font-mono text-[8px] text-muted/35">
          {projectName}
        </span>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="scroll-thin min-h-0 flex-1 overflow-y-auto px-3.5 py-4">
        <div className="space-y-4">
          {messages.map((message) => (
            <ChatBubble key={message.id} message={message} onOpenProviders={onOpenProviders} />
          ))}

          {generating && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5"
            >
              <span className="flex size-6 shrink-0 items-center justify-center rounded-md border border-accent/20 bg-accent/10">
                <Sparkles className="size-3 text-accent-soft" />
              </span>
              <div className="rounded-xl rounded-tl-sm border border-line/[0.07] bg-surface/50 px-3 py-2.5">
                <div className="flex items-center gap-1 py-0.5">
                  {[0, 1, 2].map((i) => (
                    <motion.span
                      key={i}
                      className="size-1 rounded-full bg-accent-soft/70"
                      animate={{ y: [0, -3, 0], opacity: [0.35, 1, 0.35] }}
                      transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.14 }}
                    />
                  ))}
                  <span className="ml-1.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/50">
                    {providerLabel} · streaming
                  </span>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </div>

      {/* Composer */}
      <div className="shrink-0 border-t border-line/[0.07] bg-surface/30 p-3">
        {!generating && messages.length > 0 && !sample && (
          <div className="scroll-thin mb-2 flex gap-1.5 overflow-x-auto pb-1">
            {SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => send(suggestion)}
                className="shrink-0 rounded-full border border-line/[0.08] bg-bg/40 px-2.5 py-1 text-[9.5px] text-muted transition-colors hover:border-line/[0.18] hover:text-fg"
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <div className="rounded-xl border border-line/[0.1] bg-bg/60 p-2 transition-colors focus-within:border-accent/40 focus-within:ring-4 focus-within:ring-accent/[0.06]">
          <textarea
            ref={textareaRef}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={handleKey}
            rows={1}
            placeholder={
              sample
                ? "This sample is static — start a new project to generate…"
                : fileCount === 0
                  ? "Describe the website you want to build…"
                  : "Describe a change, or ask for a new section…"
            }
            className="scroll-thin max-h-[120px] min-h-[40px] w-full resize-none bg-transparent px-1 py-1 text-[12px] leading-relaxed text-fg outline-none placeholder:text-muted/45"
          />
          <div className="mt-1 flex items-center justify-between">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                title="Attachments arrive in a later phase"
                className="relative flex size-7 items-center justify-center rounded-md text-muted/60 transition-colors hover:bg-line/[0.05] hover:text-fg"
                aria-label="Attach a reference (not available yet)"
              >
                <Paperclip className="size-3.5" />
                <span className="absolute right-1 top-1 size-1 rounded-full bg-amber-400/70" />
              </button>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setOpenModel((value) => !value)}
                  className="flex h-7 items-center gap-1 rounded-md px-1.5 font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted/50 transition-colors hover:bg-line/[0.05] hover:text-fg"
                  aria-expanded={openModel}
                  aria-haspopup="listbox"
                  title="Switch free model"
                >
                  <Cpu className="size-3" />
                  <span className="max-w-[92px] truncate">{modelLabel}</span>
                  <ChevronDown
                    className={cn("size-2.5 transition-transform", openModel && "rotate-180")}
                  />
                </button>

                <AnimatePresence>
                  {openModel && (
                    <>
                      <div className="fixed inset-0 z-40" onClick={() => setOpenModel(false)} />
                      <motion.div
                        initial={{ opacity: 0, y: 6, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.15 }}
                        className="scroll-thin absolute bottom-[calc(100%+8px)] left-0 z-50 max-h-[320px] w-[280px] overflow-y-auto rounded-xl border border-line/[0.1] bg-elevated p-1.5 shadow-lift backdrop-blur-2xl"
                        role="listbox"
                      >
                        <p className="px-2.5 pb-1.5 pt-1 font-mono text-[9px] uppercase tracking-[0.14em] text-muted">
                          Free models only
                        </p>
                        {ready.length === 0 && (
                          <p className="px-2.5 pb-2 text-[10.5px] leading-relaxed text-muted">
                            No provider is configured. Add a free key or start Ollama.
                          </p>
                        )}
                        {ready.map((entry) =>
                          entry.models.map((entryModel) => {
                            const active = entry.id === provider && entryModel.id === model;
                            return (
                              <button
                                key={`${entry.id}:${entryModel.id}`}
                                type="button"
                                role="option"
                                aria-selected={active}
                                onClick={() => {
                                  onSelectModel(entry.id, entryModel.id);
                                  setOpenModel(false);
                                }}
                                className={cn(
                                  "flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-line/[0.05]",
                                  active && "bg-line/[0.04]",
                                )}
                              >
                                <span
                                  className={cn(
                                    "mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border",
                                    active
                                      ? "border-accent bg-accent text-white"
                                      : "border-line/[0.2] text-transparent",
                                  )}
                                >
                                  <Check className="size-2.5" strokeWidth={3} />
                                </span>
                                <span className="min-w-0 flex-1">
                                  <span className="flex items-center gap-1.5">
                                    <span className="truncate text-[12px] font-medium text-fg">
                                      {entryModel.name}
                                    </span>
                                    <span className="rounded-[3px] bg-emerald-400/10 px-1 py-px font-mono text-[7px] uppercase tracking-wider text-emerald-400/70">
                                      free
                                    </span>
                                  </span>
                                  <span className="mt-0.5 block text-[10px] text-muted">
                                    {entry.info.name} · {entryModel.context} context
                                  </span>
                                </span>
                              </button>
                            );
                          }),
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setOpenModel(false);
                            onOpenProviders();
                          }}
                          className="mt-1 flex w-full items-center gap-1.5 rounded-md border-t border-line/[0.07] px-2.5 py-2 text-[10.5px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                        >
                          <Server className="size-3" /> Provider setup & free limits
                        </button>
                      </motion.div>
                    </>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {generating ? (
              <button
                type="button"
                onClick={onStop}
                className="flex h-7 items-center gap-1.5 rounded-lg border border-line/[0.12] bg-line/[0.05] px-2 text-[9.5px] text-fg transition-colors hover:border-red-400/30 hover:bg-red-400/10 hover:text-red-300"
                aria-label="Stop generation"
              >
                <Square className="size-2.5 fill-current" /> Stop
              </button>
            ) : (
              <button
                type="button"
                onClick={() => send()}
                disabled={!value.trim()}
                className={cn(
                  "flex size-7 items-center justify-center rounded-lg transition-all",
                  value.trim()
                    ? "bg-accent text-white shadow-[0_4px_12px_-4px_rgba(139,92,246,0.7)] hover:bg-accent-soft"
                    : "bg-line/[0.06] text-muted/40",
                )}
                aria-label="Send message"
              >
                <ArrowUp className="size-3.5" />
              </button>
            )}
          </div>
        </div>
        <p className="mt-2 flex items-center justify-between px-0.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted/35">
          <span>Free tier · stops at limit · no auto-upgrade</span>
          <span className="hidden sm:inline">⏎ send · ⇧⏎ newline</span>
        </p>
      </div>
    </div>
  );
}

function ChatBubble({
  message,
  onOpenProviders,
}: {
  message: ChatMessage;
  onOpenProviders: () => void;
}) {
  const isUser = message.role === "user";

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[88%]">
          <div className="rounded-xl rounded-br-sm border border-line/[0.08] bg-line/[0.05] px-3 py-2.5 text-[11.5px] leading-relaxed text-fg/90">
            {message.content}
          </div>
          <p className="mt-1 pr-1 text-right font-mono text-[8px] uppercase tracking-[0.06em] text-muted/30">
            you · {message.time ?? "now"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-start gap-2.5">
      <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-md border border-accent/20 bg-accent/10">
        <BrandMark className="size-4 rounded-[5px]" />
      </span>
      <div className="min-w-0 flex-1">
        {message.error ? (
          <div className="rounded-xl rounded-tl-sm border border-red-400/20 bg-red-400/[0.06] px-3 py-2.5">
            <p className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-red-300/80">
              <AlertTriangle className="size-3" /> {message.error.code.replace(/_/g, " ")}
            </p>
            <p className="mt-1.5 text-[11.5px] leading-relaxed text-fg/80">
              {message.error.message}
            </p>
            <p className="mt-1.5 text-[10.5px] leading-relaxed text-muted">
              {ERROR_HINT[message.error.code] ?? "Nothing was saved. No paid model was used."}
            </p>
            <button
              type="button"
              onClick={onOpenProviders}
              className="mt-2 flex items-center gap-1 rounded-md border border-line/[0.1] px-2 py-1 text-[10px] text-muted transition-colors hover:border-line/[0.2] hover:text-fg"
            >
              <Server className="size-2.5" /> Open provider setup
            </button>
          </div>
        ) : (
          <div className="rounded-xl rounded-tl-sm border border-line/[0.07] bg-surface/50 px-3 py-2.5">
            {message.content ? (
              <p className="text-[11.5px] leading-relaxed text-fg/80">
                {message.content}
                {message.status === "streaming" && (
                  <span className="ml-0.5 inline-block animate-pulse text-accent-soft">▍</span>
                )}
              </p>
            ) : (
              <p className="text-[11.5px] text-muted/60">Writing the first version…</p>
            )}

            {message.changes && message.changes.length > 0 && (
              <div className="mt-2.5 rounded-lg border border-line/[0.07] bg-bg/40 p-2">
                <p className="mb-1.5 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/50">
                  <Check className="size-2.5 text-emerald-400" />
                  {message.changes.length} files {message.status === "streaming" ? "updating" : "changed"}
                </p>
                <div className="space-y-1">
                  {message.changes.map((file) => (
                    <div
                      key={file}
                      className="flex items-center gap-1.5 font-mono text-[9px] text-muted/70"
                    >
                      <FileCode2 className="size-2.5 text-muted/40" />
                      {file}
                      <span className="ml-auto text-[8px] text-emerald-400/50">modified</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
        <p className="mt-1 pl-1 font-mono text-[8px] uppercase tracking-[0.06em] text-muted/30">
          nexora · {message.time ?? "now"}
        </p>
      </div>
    </div>
  );
}
