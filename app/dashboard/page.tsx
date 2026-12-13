"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  CircleCheck,
  Code2,
  Database,
  FileCode2,
  FolderKanban,
  Globe,
  Layers,
  Rocket,
  Sparkles,
  Wand2,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LocalProjectGrid } from "@/components/dashboard/local-projects";
import { NewBuildButton } from "@/components/dashboard/new-project";
import { Sparkline, StatCard } from "@/components/dashboard/stat-card";
import { PromptComposer } from "@/components/landing/prompt-composer";
import { Reveal } from "@/components/ui/reveal";
import { SiteThumb } from "@/components/ui/site-thumb";
import { fetchProviders, type ProviderRuntimeInfo } from "@/lib/ai/client";
import { TEMPLATES } from "@/lib/data";
import { useLocalProjects } from "@/lib/use-projects";
import type { ActivityItem, StoredProject } from "@/lib/types";
import { cn } from "@/lib/utils";

const ACTIVITY_ICONS = {
  generated: Sparkles,
  deployed: Rocket,
  edited: Wand2,
  exported: Code2,
  created: Layers,
} as const;

const ACTIVITY_TONES: Record<ActivityItem["type"], string> = {
  generated: "text-accent-soft bg-accent/10 border-accent/20",
  deployed: "text-emerald-400 bg-emerald-400/10 border-emerald-400/20",
  edited: "text-sky-400 bg-sky-400/10 border-sky-400/20",
  exported: "text-amber-400 bg-amber-400/10 border-amber-400/20",
  created: "text-fuchsia-400 bg-fuchsia-400/10 border-fuchsia-400/20",
};

const INTEGRATIONS = [
  {
    id: "pollinations",
    name: "Pollinations",
    purpose: "Keyless free generation",
    icon: Globe,
    env: "no key required",
  },
  {
    id: "gemini",
    name: "Google Gemini",
    purpose: "Free-tier generation",
    icon: Sparkles,
    env: "GEMINI_API_KEY",
  },
  {
    id: "groq",
    name: "Groq",
    purpose: "Free-plan generation",
    icon: Zap,
    env: "GROQ_API_KEY",
  },
  {
    id: "openrouter",
    name: "OpenRouter",
    purpose: "Free models only",
    icon: Wand2,
    env: "OPENROUTER_API_KEY",
  },
  {
    id: "ollama",
    name: "Ollama",
    purpose: "Local generation",
    icon: Code2,
    env: "OLLAMA_BASE_URL",
  },
  {
    id: "supabase",
    name: "Supabase",
    purpose: "Free tier · later phase",
    icon: Database,
    env: "NEXT_PUBLIC_SUPABASE_URL",
  },
] as const;

function activityFromProjects(projects: StoredProject[]): ActivityItem[] {
  return projects.slice(0, 4).map((project) => ({
    id: `activity-${project.id}`,
    type: project.files.length > 0 ? "generated" : "created",
    title: project.files.length > 0 ? project.name : `${project.name} started`,
    detail:
      project.files.length > 0
        ? `${project.files.length} files · ${project.model || "no model"} · saved locally`
        : "Waiting for a free provider to finish the first build.",
    time: new Date(project.updatedAt).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    }),
  }));
}

export default function DashboardPage() {
  const { projects, ready, remove, duplicate } = useLocalProjects();
  const [providers, setProviders] = useState<ProviderRuntimeInfo[]>([]);
  const templates = TEMPLATES.slice(0, 4);

  useEffect(() => {
    const controller = new AbortController();
    fetchProviders(controller.signal)
      .then((response) => setProviders(response.providers))
      .catch(() => setProviders([]));
    return () => controller.abort();
  }, []);

  const notes = useMemo(() => {
    const files = projects.reduce((total, project) => total + project.files.length, 0);
    const readyProviders = providers.filter((entry) => entry.ready).length;
    return { files, readyProviders, activity: activityFromProjects(projects) };
  }, [projects, providers]);

  return (
    <div className="space-y-6">
      {/* Local-first notice */}
      <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-emerald-400/15 bg-emerald-400/[0.045] px-3.5 py-2.5">
        <span className="flex size-5 items-center justify-center rounded-md bg-emerald-400/15 text-emerald-400">
          <Sparkles className="size-3" />
        </span>
        <p className="text-[11px] leading-snug text-emerald-600/90 dark:text-emerald-200/70">
          <span className="font-medium text-emerald-600 dark:text-emerald-200">
            Local-first workspace.
          </span>{" "}
          Projects are saved in this browser. Generation uses verified free AI providers
          only — no card, no paid fallback, no charges.
        </p>
        <Link
          href="/#models"
          className="ml-auto flex items-center gap-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-emerald-500/70 hover:text-emerald-400"
        >
          Free tiers <ArrowUpRight className="size-2.5" />
        </Link>
      </div>

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 pt-1 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
            Studio overview
            <span className="size-0.5 rounded-full bg-muted/30" />
            Sun, 13 Dec
          </p>
          <h1 className="text-[clamp(26px,3.4vw,34px)] font-medium leading-none tracking-[-0.04em] text-fg">
            Welcome to your <span className="display italic text-muted">studio.</span>
          </h1>
          <p className="mt-2 text-[12.5px] text-muted">
            {!ready
              ? "Loading your local projects…"
              : projects.length === 0
                ? "No projects yet. Describe a site to build the first one with a free provider."
                : `${projects.length} local project${projects.length === 1 ? "" : "s"} · ${notes.files} files saved in this browser.`}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="btn-ghost h-9 gap-2 px-3.5 text-[12px]"
            title="Import is not wired yet"
          >
            <Code2 className="size-3.5" />
            Import repo
            <span className="demo-badge ml-1">later</span>
          </button>
          <NewBuildButton />
        </div>
      </div>

      {/* Prompt */}
      <Reveal>
        <div className="relative overflow-hidden rounded-2xl border border-line/[0.08] bg-gradient-to-br from-accent/[0.07] via-surface/40 to-surface/30 p-1">
          <div className="pointer-events-none absolute -right-20 -top-24 size-64 rounded-full bg-accent/10 blur-3xl" />
          <div className="relative rounded-[15px] bg-bg/40 px-4 py-5 sm:px-6 sm:py-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-medium tracking-[-0.015em] text-fg">
                  What are we building today?
                </h2>
                <p className="mt-1 text-[11.5px] text-muted">
                  Describe the site. NEXORA handles the layout, copy and code.
                </p>
              </div>
              <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/50">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    notes.readyProviders > 0 ? "bg-emerald-400/80" : "bg-amber-400/80",
                  )}
                />
                {notes.readyProviders > 0
                  ? `${notes.readyProviders} free provider${notes.readyProviders === 1 ? "" : "s"} ready`
                  : "Free provider setup needed"}
              </span>
            </div>
            <PromptComposer variant="compact" />
          </div>
        </div>
      </Reveal>

      {/* Stats */}
      <Reveal delay={0.04}>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          <StatCard
            label="Local projects"
            value={String(projects.length).padStart(2, "0")}
            hint={`${notes.files} files saved in this browser`}
            icon={FolderKanban}
          />
          <StatCard
            label="Saved files"
            value={String(notes.files).padStart(2, "0")}
            hint="Editable · exportable as ZIP"
            icon={FileCode2}
          >
            <div className="mt-3 flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.1em] text-emerald-400/80">
              <span className="live-dot" /> browser storage
            </div>
          </StatCard>
          <StatCard
            label="Free providers"
            value={`${notes.readyProviders}/5`}
            hint={notes.readyProviders > 0 ? "Verified free tiers ready" : "Add a key or run Ollama"}
            icon={Zap}
          >
            <div className="mt-3 flex h-1 overflow-hidden rounded-full bg-line/[0.08]">
              <div
                className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-emerald-300 transition-[width] duration-500"
                style={{ width: `${(notes.readyProviders / 5) * 100}%` }}
              />
            </div>
          </StatCard>
          <StatCard label="Spend" value="$0" hint="Free tiers only · no card" icon={Sparkles} accent>
            <div className="mt-3">
              <div className="h-1 overflow-hidden rounded-full bg-line/[0.08]">
                <div className="h-full w-0 rounded-full bg-gradient-to-r from-accent to-fuchsia-400" />
              </div>
              <div className="mt-1.5 flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
                <span>no paid requests</span>
                <span>no auto-upgrade</span>
              </div>
            </div>
          </StatCard>
        </div>
      </Reveal>

      {/* Projects + activity */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1fr_340px]">
        <Reveal className="min-w-0">
          <section>
            <div className="mb-3.5 flex items-end justify-between">
              <div>
                <h2 className="text-[14px] font-medium tracking-[-0.015em] text-fg">
                  Recent projects
                </h2>
                <p className="mt-0.5 text-[10.5px] text-muted">
                  Pick up where you left off
                </p>
              </div>
              <Link
                href="/dashboard/projects"
                className="group flex items-center gap-1 text-[11px] text-muted transition-colors hover:text-fg"
              >
                View all
                <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
            <LocalProjectGrid
              projects={projects}
              ready={ready}
              limit={4}
              onDelete={(id) => {
                if (window.confirm("Delete this project from this browser? This cannot be undone.")) {
                  remove(id);
                }
              }}
              onDuplicate={(id) => duplicate(id)}
            />
          </section>
        </Reveal>

        <div className="min-w-0 space-y-4">
          <Reveal delay={0.06}>
            <section
              id="activity"
              className="overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/40"
            >
              <div className="flex items-center justify-between border-b border-line/[0.06] px-4 py-3.5">
                <h2 className="text-[13px] font-medium text-fg">Studio activity</h2>
                <span className="font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted/50">
                  Today
                </span>
              </div>
              <div className="p-2">
                {notes.activity.length === 0 && (
                  <p className="px-2 py-5 text-center text-[10.5px] leading-relaxed text-muted/70">
                    No activity yet. Your first build will appear here — everything stays in this
                    browser.
                  </p>
                )}
                {notes.activity.map((item, index) => {
                  const Icon = ACTIVITY_ICONS[item.type];
                  return (
                    <div
                      key={item.id}
                      className="group relative flex gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-line/[0.025]"
                    >
                      {index !== notes.activity.length - 1 && (
                        <span className="absolute left-[21px] top-[38px] h-[calc(100%-30px)] w-px bg-line/[0.07]" />
                      )}
                      <span
                        className={cn(
                          "relative z-10 flex size-7 shrink-0 items-center justify-center rounded-lg border",
                          ACTIVITY_TONES[item.type],
                        )}
                      >
                        <Icon className="size-3" />
                      </span>
                      <div className="min-w-0 flex-1 pb-0.5">
                        <p className="truncate text-[11.5px] font-medium text-fg/85">
                          {item.title}
                        </p>
                        <p className="mt-0.5 truncate text-[10px] text-muted/70">
                          {item.detail}
                        </p>
                      </div>
                      <span className="shrink-0 pt-0.5 font-mono text-[8px] text-muted/40">
                        {item.time}
                      </span>
                    </div>
                  );
                })}
              </div>
              <Link
                href="/dashboard/projects"
                className="flex w-full items-center justify-center gap-1.5 border-t border-line/[0.06] py-2.5 text-[10.5px] text-muted transition-colors hover:bg-line/[0.02] hover:text-fg"
              >
                All local projects
                <ArrowRight className="size-3" />
              </Link>
            </section>
          </Reveal>

          <Reveal delay={0.1}>
            <section className="overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/40">
              <div className="flex items-center justify-between border-b border-line/[0.06] px-4 py-3.5">
                <h2 className="text-[13px] font-medium text-fg">Provider status</h2>
                <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted/50">
                  {notes.readyProviders} ready
                </span>
              </div>
              <div className="divide-y divide-line/[0.05]">
                {INTEGRATIONS.map((integration) => {
                  const runtime = providers.find((entry) => entry.id === integration.id);
                  const isSupabase = integration.id === "supabase";
                  const ready = Boolean(runtime?.ready);
                  return (
                    <div key={integration.id} className="flex items-center gap-3 px-4 py-2.5">
                      <span className="flex size-7 items-center justify-center rounded-lg border border-line/[0.08] bg-line/[0.025] text-muted">
                        <integration.icon className="size-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] font-medium text-fg/80">
                          {integration.name}
                        </p>
                        <p className="font-mono text-[8px] text-muted/50">
                          {integration.env}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em]",
                          isSupabase
                            ? "border-line/[0.12] bg-line/[0.03] text-muted/60"
                            : ready
                              ? "border-emerald-400/20 bg-emerald-400/[0.07] text-emerald-400/80"
                              : "border-amber-400/20 bg-amber-400/[0.06] text-amber-400/80",
                        )}
                      >
                        {isSupabase ? "prepared" : ready ? "ready" : "setup"}
                      </span>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center gap-2 border-t border-line/[0.06] px-4 py-2.5">
                <CircleCheck className="size-3 text-emerald-400/50" />
                <p className="text-[9.5px] text-muted/50">
                  Keys stay server-side. Supabase schema is prepared for a later phase.
                </p>
              </div>
            </section>
          </Reveal>
        </div>
      </div>

      {/* Templates */}
      <Reveal>
        <section className="rounded-2xl border border-line/[0.08] bg-surface/30 p-4 sm:p-5">
          <div className="mb-4 flex items-end justify-between">
            <div>
              <h2 className="text-[14px] font-medium tracking-[-0.015em] text-fg">
                From the template library
              </h2>
              <p className="mt-0.5 text-[10.5px] text-muted">
                Considered starting points, ready to make yours
              </p>
            </div>
            <Link
              href="/dashboard/templates"
              className="group flex items-center gap-1 text-[11px] text-muted transition-colors hover:text-fg"
            >
              All 8 templates
              <ArrowRight className="size-3 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {templates.map((template) => (
              <Link
                key={template.id}
                href={`/builder/${template.id}?prompt=${encodeURIComponent(template.prompt)}&template=${template.id}&fresh=1`}
                className="group overflow-hidden rounded-xl border border-line/[0.08] transition-all duration-300 hover:-translate-y-0.5 hover:border-line/[0.18]"
              >
                <div className="relative overflow-hidden">
                  <SiteThumb variant={template.thumb} className="aspect-[16/10]" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 backdrop-blur-[1px] transition-opacity group-hover:opacity-100">
                    <span className="flex size-8 items-center justify-center rounded-full bg-white/90 text-black">
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </span>
                </div>
                <div className="flex items-center justify-between px-2.5 py-2">
                  <span className="text-[10.5px] font-medium text-fg/80">{template.name}</span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
                    {template.category}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </Reveal>

      <p className="flex items-center justify-center gap-2 pb-2 pt-1 text-center font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted/35">
        <Check className="size-2.5" />
        NEXORA AI · Phase 2 · free providers · local-first storage
      </p>
    </div>
  );
}
