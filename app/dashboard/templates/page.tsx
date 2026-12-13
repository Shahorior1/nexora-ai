"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Eye,
  Heart,
  LayoutTemplate,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SiteThumb } from "@/components/ui/site-thumb";
import { TEMPLATE_CATEGORIES, TEMPLATES } from "@/lib/data";
import type { Template } from "@/lib/types";
import { cn } from "@/lib/utils";

const CATEGORY_COPY: Record<string, string> = {
  All: "Eight worlds to start from",
  SaaS: "Product sites with structure",
  Commerce: "Stores with a point of view",
  Portfolio: "Work, presented properly",
  Hospitality: "Places that feel like places",
  Editorial: "Stories worth slowing for",
};

export default function TemplatesPage() {
  const [category, setCategory] = useState<Template["category"]>("All");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<Set<string>>(new Set(["norr"]));
  const [preview, setPreview] = useState<Template | null>(null);

  const filtered = useMemo(
    () =>
      TEMPLATES.filter((template) => {
        const matchesCategory = category === "All" || template.category === category;
        const haystack =
          `${template.name} ${template.tagline} ${template.tags.join(" ")}`.toLowerCase();
        return matchesCategory && haystack.includes(query.toLowerCase());
      }),
    [category, query],
  );

  const featured = TEMPLATES[0];

  function toggleFavorite(id: string) {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
            Library <span className="size-0.5 rounded-full bg-muted/30" /> {TEMPLATES.length}{" "}
            curated
          </p>
          <h1 className="text-[clamp(26px,3.4vw,34px)] font-medium leading-none tracking-[-0.04em] text-fg">
            Template library
          </h1>
          <p className="mt-2 text-[12.5px] text-muted">
            Not blank canvases. Starting points with an opinion.
          </p>
        </div>
        <Link
          href="/builder/norr-studio?fresh=1"
          className="btn-ghost h-9 gap-2 self-start px-3.5 text-[12px] sm:self-auto"
        >
          <Sparkles className="size-3.5" />
          Start from a blank prompt
        </Link>
      </div>

      {/* Featured */}
      {category === "All" && !query && (
        <div className="relative overflow-hidden rounded-2xl border border-line/[0.09] bg-surface/40 p-1.5">
          <div className="grid grid-cols-1 overflow-hidden rounded-xl lg:grid-cols-[1.15fr_0.85fr]">
            <div className="relative min-h-[220px] overflow-hidden">
              <SiteThumb variant="norr" className="h-full min-h-[220px]" />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-bg/60 lg:to-bg/30" />
            </div>
            <div className="flex flex-col justify-center bg-gradient-to-br from-surface/80 to-bg/60 p-5 sm:p-7">
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-accent/25 bg-accent/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-accent-soft">
                  <Sparkles className="size-2.5" /> Editor&apos;s pick
                </span>
                <p className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-muted/60">
                  Featured — {featured.category}
                </p>
              </div>
              <h2 className="mt-2 text-[26px] font-medium leading-none tracking-[-0.035em] text-fg">
                Norr{" "}
                <span className="display italic text-muted">Studio</span>
              </h2>
              <p className="mt-3 max-w-[360px] text-[12px] leading-relaxed text-muted">
                An editorial architecture portfolio built around warm paper
                tones, enormous serif type and work that speaks for itself.
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {["Serif", "Editorial", "Warm", "6 pages"].map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="mt-6 flex items-center gap-2">
                <Link
                  href={`/builder/norr-studio?prompt=${encodeURIComponent(featured.prompt)}&template=norr&fresh=1`}
                  className="btn-primary group h-9 gap-1.5 px-3.5 text-[11.5px]"
                >
                  Use this template
                  <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => setPreview(featured)}
                  className="btn-ghost h-9 gap-1.5 px-3.5 text-[11.5px]"
                >
                  <Eye className="size-3.5" /> Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="scroll-thin flex items-center gap-1 overflow-x-auto pb-0.5">
          {TEMPLATE_CATEGORIES.map((item) => {
            const count =
              item === "All"
                ? TEMPLATES.length
                : TEMPLATES.filter((template) => template.category === item).length;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setCategory(item)}
                className={cn(
                  "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[11.5px] transition-all",
                  category === item
                    ? "bg-line/[0.07] text-fg"
                    : "text-muted hover:bg-line/[0.03] hover:text-fg",
                )}
              >
                {item}
                <span
                  className={cn(
                    "font-mono text-[8px]",
                    category === item ? "text-muted" : "text-muted/40",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/45 sm:block">
            {CATEGORY_COPY[category]}
          </span>
          <div className="relative w-full sm:w-[190px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted/50" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search templates…"
              className="h-8 w-full rounded-lg border border-line/[0.08] bg-surface/40 pl-8 pr-7 text-[11.5px] text-fg outline-none placeholder:text-muted/40 focus:border-accent/40"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted/50 hover:text-fg"
                aria-label="Clear search"
              >
                <X className="size-3" />
              </button>
            )}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/[0.12] bg-surface/20 px-6 py-20 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-line/[0.1] bg-line/[0.03] text-muted">
            <LayoutTemplate className="size-5" />
          </span>
          <h2 className="mt-4 text-[15px] font-medium text-fg">No templates found</h2>
          <p className="mt-1.5 text-[11.5px] text-muted">
            Clear the search or try a different category.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("All");
            }}
            className="btn-ghost mt-5 h-8 px-3 text-[11px]"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((template, index) => (
            <motion.div
              key={template.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(index * 0.04, 0.24), duration: 0.4 }}
            >
              <div className="group relative overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/40 p-1.5 transition-all duration-400 hover:-translate-y-1 hover:border-line/[0.18] hover:bg-surface/70 hover:shadow-lift">
                <div className="relative overflow-hidden rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPreview(template)}
                    className="block w-full text-left"
                    aria-label={`Preview ${template.name}`}
                  >
                    <SiteThumb variant={template.thumb} className="aspect-[4/3]" />
                    <span className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                    <span className="absolute bottom-3 left-3 flex translate-y-1 items-center gap-1.5 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-[10px] font-medium text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                      <Eye className="size-3" /> Quick preview
                    </span>
                  </button>

                  <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
                    {template.premium && (
                      <span className="rounded-full border border-white/20 bg-black/35 px-2 py-1 font-mono text-[7.5px] uppercase tracking-[0.1em] text-white/90 backdrop-blur">
                        Premium
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => toggleFavorite(template.id)}
                      aria-label={
                        favorites.has(template.id)
                          ? `Remove ${template.name} from favorites`
                          : `Add ${template.name} to favorites`
                      }
                      className={cn(
                        "flex size-7 items-center justify-center rounded-full border backdrop-blur transition-colors",
                        favorites.has(template.id)
                          ? "border-white/20 bg-black/35 text-rose-400"
                          : "border-white/15 bg-black/25 text-white/70 hover:text-white",
                      )}
                    >
                      <Heart
                        className="size-3"
                        fill={favorites.has(template.id) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                </div>

                <div className="px-2 pb-1.5 pt-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-[13px] font-medium text-fg">{template.name}</h3>
                        <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted/50">
                          {template.category}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10.5px] text-muted">{template.tagline}</p>
                    </div>
                    <Link
                      href={`/builder/${template.id}?prompt=${encodeURIComponent(template.prompt)}&template=${template.id}&fresh=1`}
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg border border-line/[0.1] text-muted transition-all hover:border-accent/40 hover:bg-accent/10 hover:text-accent-soft"
                      aria-label={`Use ${template.name}`}
                    >
                      <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1.5">
                    {template.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded border border-line/[0.07] bg-line/[0.02] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.06em] text-muted/55"
                      >
                        {tag}
                      </span>
                    ))}
                    <span className="ml-auto font-mono text-[8px] text-muted/45">
                      {template.pages} pages
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line/[0.07] bg-surface/20 px-4 py-3">
        <p className="flex items-center gap-2 text-[10.5px] text-muted/70">
          <Check className="size-3 text-emerald-400/70" />
          Templates guide the brief; generation produces real static sites.
        </p>
        <p className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted/40">
          Thumbnails are design mocks
        </p>
      </div>

      {/* Preview modal */}
      <AnimatePresence>
        {preview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-start justify-center overflow-y-auto bg-black/65 px-4 py-8 backdrop-blur-md sm:py-[6vh]"
            onClick={() => setPreview(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 18, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[760px] overflow-hidden rounded-2xl border border-line/[0.12] bg-bg shadow-[0_50px_120px_-30px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between border-b border-line/[0.07] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted">
                    <LayoutTemplate className="size-3" /> Template preview
                  </span>
                  <span className="demo-badge">mock</span>
                </div>
                <button
                  type="button"
                  onClick={() => setPreview(null)}
                  className="flex size-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                  aria-label="Close preview"
                >
                  <X className="size-4" />
                </button>
              </div>
              <div className="border-b border-line/[0.06] bg-inset/40 p-3">
                <div className="overflow-hidden rounded-xl border border-line/[0.1]">
                  <SiteThumb variant={preview.thumb} className="aspect-[16/9]" />
                </div>
              </div>
              <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h2 className="text-[22px] font-medium tracking-[-0.03em] text-fg">
                    {preview.name}{" "}
                    <span className="font-mono text-[9px] uppercase tracking-[0.1em] text-muted/50">
                      / {preview.category}
                    </span>
                  </h2>
                  <p className="mt-1.5 max-w-[420px] text-[12px] leading-relaxed text-muted">
                    {preview.tagline}. A complete starting point with responsive
                    layouts, considered typography and editable content.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {preview.tags.map((tag) => (
                      <span key={tag} className="chip">
                        {tag}
                      </span>
                    ))}
                    <span className="chip">{preview.pages} pages</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFavorite(preview.id)}
                    className={cn(
                      "btn-ghost size-9 shrink-0 p-0",
                      favorites.has(preview.id) && "text-rose-400",
                    )}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      className="size-3.5"
                      fill={favorites.has(preview.id) ? "currentColor" : "none"}
                    />
                  </button>
                  <Link
                    href={`/builder/${preview.id}?prompt=${encodeURIComponent(preview.prompt)}&template=${preview.id}&fresh=1`}
                    className="btn-accent group h-9 gap-1.5 px-4 text-[11.5px]"
                  >
                    Use template
                    <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </div>
              </div>
              <p className="border-t border-line/[0.06] bg-surface/30 px-5 py-2.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/40">
                Template direction only · each build generates original code
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
