"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  CircleAlert,
  ExternalLink,
  Globe,
  KeyRound,
  Laptop,
  ShieldCheck,
  X,
} from "lucide-react";
import type { ProviderRuntimeInfo } from "@/lib/ai/client";
import { FREE_KIND_LABEL, type FreeKind } from "@/lib/ai/catalog";
import { cn } from "@/lib/utils";

export function ProviderSetup({
  open,
  onClose,
  providers,
  provider,
  model,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  providers: ProviderRuntimeInfo[];
  provider: string;
  model: string;
  onSelect: (provider: string, model: string) => void;
}) {
  const readyCount = providers.filter((entry) => entry.ready).length;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[78] flex items-center justify-center bg-black/65 px-3 py-6 backdrop-blur-md"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-label="Free provider setup"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            className="flex max-h-[88vh] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border border-line/[0.12] bg-bg shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]"
          >
            <div className="flex items-start justify-between border-b border-line/[0.07] px-5 py-4">
              <div className="flex items-start gap-3">
                <span className="flex size-9 items-center justify-center rounded-xl border border-emerald-400/20 bg-emerald-400/10 text-emerald-400">
                  <ShieldCheck className="size-4" />
                </span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-[14px] font-medium text-fg">Free AI providers</h2>
                    <span className="rounded-[4px] border border-emerald-400/20 bg-emerald-400/[0.07] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-emerald-400/80">
                      {readyCount > 0 ? `${readyCount} ready` : "setup needed"}
                    </span>
                  </div>
                  <p className="mt-1 max-w-[440px] text-[11px] leading-relaxed text-muted">
                    Keys stay in <code className="font-mono text-fg/70">.env.local</code> on the
                    server. The browser only receives model names and readiness — never a key.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                aria-label="Close provider setup"
              >
                <X className="size-3.5" />
              </button>
            </div>

            <div className="scroll-thin min-h-0 flex-1 space-y-2.5 overflow-y-auto px-4 py-4">
              {providers.length === 0 && (
                <p className="rounded-xl border border-line/[0.08] bg-surface/40 px-4 py-6 text-center text-[11.5px] text-muted">
                  Provider status is unavailable. Check the dev server console, then reload.
                </p>
              )}

              {providers.map((entry) => {
                const kind = entry.info.kind as FreeKind;
                const active = entry.id === provider;
                return (
                  <div
                    key={entry.id}
                    className={cn(
                      "rounded-xl border p-3.5 transition-colors",
                      active
                        ? "border-accent/30 bg-accent/[0.04]"
                        : "border-line/[0.08] bg-surface/35",
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border border-line/[0.08] bg-line/[0.03] text-muted">
                          {entry.id === "ollama" ? (
                            <Laptop className="size-3.5" />
                          ) : entry.id === "pollinations" ? (
                            <Globe className="size-3.5" />
                          ) : (
                            <KeyRound className="size-3.5" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[12px] font-medium text-fg">
                              {entry.info.name}
                            </span>
                            <span className="rounded-[3px] bg-emerald-400/10 px-1 py-px font-mono text-[7px] uppercase tracking-[0.08em] text-emerald-400/80">
                              {FREE_KIND_LABEL[kind] ?? "free"}
                            </span>
                            <span className="font-mono text-[8px] uppercase tracking-[0.06em] text-muted/50">
                              {entry.info.vendor}
                            </span>
                          </div>
                          <p className="mt-1 text-[10.5px] leading-relaxed text-muted">
                            {entry.info.description}
                          </p>
                        </div>
                      </div>
                      <span
                        className={cn(
                          "flex shrink-0 items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em]",
                          entry.ready
                            ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-400/80"
                            : "border-amber-400/20 bg-amber-400/[0.07] text-amber-400/80",
                        )}
                      >
                        {entry.ready ? <Check className="size-2.5" /> : <CircleAlert className="size-2.5" />}
                        {entry.status.replace("-", " ")}
                      </span>
                    </div>

                    {!entry.ready && entry.message && (
                      <p className="mt-2 rounded-lg border border-amber-400/10 bg-amber-400/[0.04] px-2.5 py-2 text-[10px] leading-relaxed text-amber-600/80 dark:text-amber-200/60">
                        {entry.message}
                      </p>
                    )}

                    {entry.models.length > 0 && (
                      <div className="mt-2.5 flex flex-wrap gap-1.5">
                        {entry.models.map((entryModel) => {
                          const selected = active && entryModel.id === model;
                          return (
                            <button
                              key={entryModel.id}
                              type="button"
                              disabled={!entry.ready}
                              onClick={() => onSelect(entry.id, entryModel.id)}
                              className={cn(
                                "flex items-center gap-1.5 rounded-lg border px-2 py-1 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50",
                                selected
                                  ? "border-accent/40 bg-accent/10 text-fg"
                                  : "border-line/[0.09] bg-bg/40 text-muted hover:border-line/[0.18] hover:text-fg",
                              )}
                            >
                              {selected && <Check className="size-2.5 text-accent-soft" />}
                              <span className="font-mono text-[9px]">{entryModel.name}</span>
                              <span className="font-mono text-[7.5px] uppercase tracking-[0.06em] text-muted/45">
                                {entryModel.context}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
                      <div>
                        <p className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-muted/45">
                          Server env
                        </p>
                        <div className="mt-1 flex flex-wrap gap-1">
                          {entry.info.requiresKey ? (
                            entry.info.envKeys.map((key) => (
                              <code
                                key={key}
                                className="rounded border border-line/[0.08] bg-bg/60 px-1.5 py-0.5 font-mono text-[8.5px] text-fg/60"
                              >
                                {key}
                              </code>
                            ))
                          ) : (
                            <span className="rounded border border-emerald-400/15 bg-emerald-400/[0.05] px-1.5 py-0.5 font-mono text-[8.5px] text-emerald-400/70">
                              no key required
                            </span>
                          )}
                        </div>
                        <a
                          href={entry.info.docsUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.06em] text-accent-soft/70 hover:text-accent-soft"
                        >
                          {entry.info.requiresKey ? "Get a free key" : "How it works"}{" "}
                          <ExternalLink className="size-2.5" />
                        </a>
                      </div>
                      <div>
                        <p className="font-mono text-[7.5px] uppercase tracking-[0.12em] text-muted/45">
                          Free limits
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {entry.info.limits.slice(0, 3).map((limit) => (
                            <li
                              key={limit}
                              className="flex items-start gap-1 text-[9.5px] leading-snug text-muted/75"
                            >
                              <span className="mt-1 size-0.5 shrink-0 rounded-full bg-muted/40" />
                              {limit}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {entry.info.caveats[0] && (
                      <p className="mt-2 text-[9.5px] leading-relaxed text-muted/55">
                        {entry.info.caveats[0]}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/[0.07] px-5 py-3">
              <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/50">
                <ShieldCheck className="size-3 text-emerald-400/60" />
                No card · no auto-upgrade · no paid fallback
              </span>
              <button type="button" onClick={onClose} className="btn-ghost h-8 px-3 text-[10.5px]">
                Done
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
