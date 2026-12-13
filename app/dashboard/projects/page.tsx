"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDownUp,
  ArrowUpRight,
  Copy,
  FileCode2,
  FolderKanban,
  LayoutGrid,
  List,
  Search,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LocalProjectGrid, projectGradient, timeAgo } from "@/components/dashboard/local-projects";
import { NewBuildButton } from "@/components/dashboard/new-project";
import { useLocalProjects } from "@/lib/use-projects";
import type { StoredProject } from "@/lib/types";
import { cn } from "@/lib/utils";

type Filter = "all" | "generated" | "sample";

const FILTERS: Array<{ id: Filter; label: string }> = [
  { id: "all", label: "All projects" },
  { id: "generated", label: "Generated" },
  { id: "sample", label: "Samples" },
];

export default function ProjectsPage() {
  const { projects, ready, remove, duplicate } = useLocalProjects();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [view, setView] = useState<"grid" | "list">("grid");
  const [sort, setSort] = useState<"recent" | "name" | "files">("recent");
  const [toast, setToast] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<StoredProject | null>(null);

  const counts = useMemo(
    () => ({
      all: projects.length,
      generated: projects.filter((project) => project.kind === "generated").length,
      sample: projects.filter((project) => project.kind === "sample").length,
    }),
    [projects],
  );

  const filtered = useMemo(() => {
    const list = projects.filter((project) => {
      const matchesFilter = filter === "all" || project.kind === filter;
      const haystack = `${project.name} ${project.prompt} ${project.model} ${project.provider}`.toLowerCase();
      return matchesFilter && haystack.includes(query.toLowerCase());
    });

    if (sort === "name") return [...list].sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "files") return [...list].sort((a, b) => b.files.length - a.files.length);
    return list;
  }, [projects, filter, query, sort]);

  function showToast(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(null), 3200);
  }

  function duplicateProject(project: StoredProject) {
    const copy = duplicate(project.id);
    showToast(copy ? `“${project.name}” duplicated locally` : "Could not duplicate this project");
  }

  function requestDelete(project: StoredProject) {
    setPendingDelete(project);
  }

  function confirmDelete() {
    if (!pendingDelete) return;
    remove(pendingDelete.id);
    showToast(`“${pendingDelete.name}” removed from this browser`);
    setPendingDelete(null);
  }

  return (
    <div className="relative space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.18em] text-muted/60">
            Workspace <span className="size-0.5 rounded-full bg-muted/30" /> {projects.length}{" "}
            projects
          </p>
          <h1 className="text-[clamp(26px,3.4vw,34px)] font-medium leading-none tracking-[-0.04em] text-fg">
            Projects
          </h1>
          <p className="mt-2 text-[12.5px] text-muted">
            Saved in this browser. Open any project to keep building or editing.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="flex h-9 items-center gap-1.5 rounded-lg border border-emerald-400/15 bg-emerald-400/[0.05] px-3 font-mono text-[8.5px] uppercase tracking-[0.1em] text-emerald-400/70">
            <FileCode2 className="size-3" />
            Local storage
          </span>
          <NewBuildButton />
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-line/[0.08] bg-surface/40 p-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="scroll-thin flex items-center gap-1 overflow-x-auto">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className={cn(
                "flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-3 text-[11.5px] transition-all",
                filter === item.id
                  ? "bg-line/[0.07] text-fg shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                  : "text-muted hover:bg-line/[0.03] hover:text-fg",
              )}
            >
              {item.label}
              <span
                className={cn(
                  "rounded font-mono text-[8px]",
                  filter === item.id ? "text-muted" : "text-muted/40",
                )}
              >
                {counts[item.id]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <div className="relative flex-1 sm:w-[190px]">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted/50" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Filter projects…"
              className="h-8 w-full rounded-lg border border-line/[0.08] bg-bg/50 pl-8 pr-7 text-[11.5px] text-fg outline-none placeholder:text-muted/40 focus:border-accent/40"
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

          <div className="relative">
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as typeof sort)}
              className="h-8 cursor-pointer appearance-none rounded-lg border border-line/[0.08] bg-bg/50 pl-7 pr-2 text-[11px] text-muted outline-none hover:text-fg focus:border-accent/40"
              aria-label="Sort projects"
            >
              <option value="recent">Last edited</option>
              <option value="name">Name A–Z</option>
              <option value="files">Most files</option>
            </select>
            <ArrowDownUp className="pointer-events-none absolute left-2.5 top-1/2 size-3 -translate-y-1/2 text-muted/50" />
          </div>

          <span className="mx-0.5 h-5 w-px bg-line/[0.08]" />

          <div className="flex rounded-lg border border-line/[0.08] bg-bg/40 p-0.5">
            <button
              type="button"
              onClick={() => setView("grid")}
              aria-label="Grid view"
              className={cn(
                "flex size-7 items-center justify-center rounded-md transition-colors",
                view === "grid" ? "bg-line/[0.08] text-fg" : "text-muted/60 hover:text-fg",
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setView("list")}
              aria-label="List view"
              className={cn(
                "flex size-7 items-center justify-center rounded-md transition-colors",
                view === "list" ? "bg-line/[0.08] text-fg" : "text-muted/60 hover:text-fg",
              )}
            >
              <List className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {ready && filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/[0.12] bg-surface/20 px-6 py-20 text-center">
          <span className="flex size-12 items-center justify-center rounded-2xl border border-line/[0.1] bg-line/[0.03] text-muted">
            <FolderKanban className="size-5" />
          </span>
          <h2 className="mt-4 text-[15px] font-medium text-fg">
            {projects.length === 0 ? "No saved projects yet" : "No projects match this view"}
          </h2>
          <p className="mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-muted">
            {query
              ? `Nothing matches “${query}”. Try a different search or filter.`
              : projects.length === 0
                ? "Describe a site with the prompt composer and it will be saved here automatically."
                : "Switch back to all projects, or start something new."}
          </p>
          <div className="mt-5 flex items-center gap-2">
            {(query || filter !== "all") && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setFilter("all");
                }}
                className="btn-ghost h-8 px-3 text-[11px]"
              >
                Reset filters
              </button>
            )}
            <NewBuildButton label="New project" className="btn-accent h-8 gap-1.5 px-3 text-[11px]" />
          </div>
        </div>
      ) : !ready ? (
        <LocalProjectGrid projects={[]} ready={false} />
      ) : view === "grid" ? (
        <LocalProjectGrid
          projects={filtered}
          ready={ready}
          onDelete={(id) => {
            const project = projects.find((entry) => entry.id === id);
            if (project) requestDelete(project);
          }}
          onDuplicate={(id) => {
            const project = projects.find((entry) => entry.id === id);
            if (project) duplicateProject(project);
          }}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/30">
          <div className="hidden grid-cols-[1.6fr_0.8fr_0.9fr_0.7fr_60px] gap-4 border-b border-line/[0.07] px-4 py-2.5 font-mono text-[8px] uppercase tracking-[0.14em] text-muted/50 md:grid">
            <span>Project</span>
            <span>Source</span>
            <span>Model</span>
            <span>Updated</span>
            <span className="text-right">Files</span>
          </div>
          {filtered.map((project) => (
            <div
              key={project.id}
              className="group grid grid-cols-[1fr_auto] items-center gap-3 border-b border-line/[0.05] px-3 py-2.5 transition-colors last:border-b-0 hover:bg-line/[0.025] md:grid-cols-[1.6fr_0.8fr_0.9fr_0.7fr_60px] md:gap-4 md:px-4"
            >
              <Link href={`/builder/${project.id}`} className="flex min-w-0 items-center gap-3">
                <div
                  className={cn(
                    "h-8 w-12 shrink-0 overflow-hidden rounded-md border border-line/[0.08] bg-gradient-to-br",
                    projectGradient(project.name),
                  )}
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] font-medium text-fg group-hover:text-white">
                    {project.name}
                  </p>
                  <p className="truncate text-[9.5px] text-muted/60 md:hidden">
                    {project.kind} · {project.files.length} files
                  </p>
                  <p className="hidden truncate text-[9.5px] text-muted/60 md:block">
                    {project.prompt || "No brief saved."}
                  </p>
                </div>
              </Link>
              <span
                className={cn(
                  "font-mono text-[9px] uppercase tracking-[0.08em]",
                  project.kind === "sample" ? "text-amber-400/80" : "text-emerald-400/80",
                )}
              >
                {project.kind}
              </span>
              <span className="hidden font-mono text-[9.5px] text-muted md:block">
                {project.model || "—"}
              </span>
              <span className="hidden font-mono text-[9.5px] text-muted/60 md:block">
                {timeAgo(project.updatedAt)}
              </span>
              <div className="flex items-center justify-end gap-1">
                <span className="mr-1 font-mono text-[9px] text-muted/50">
                  {project.files.length}
                </span>
                <button
                  type="button"
                  onClick={() => duplicateProject(project)}
                  className="flex size-6 items-center justify-center rounded-md text-muted/50 opacity-0 transition-colors hover:bg-line/[0.06] hover:text-fg group-hover:opacity-100"
                  aria-label={`Duplicate ${project.name}`}
                  title="Duplicate"
                >
                  <Copy className="size-3" />
                </button>
                <button
                  type="button"
                  onClick={() => requestDelete(project)}
                  className="flex size-6 items-center justify-center rounded-md text-muted/50 opacity-0 transition-colors hover:bg-red-400/[0.08] hover:text-red-400 group-hover:opacity-100"
                  aria-label={`Delete ${project.name}`}
                  title="Delete from this browser"
                >
                  <Trash2 className="size-3" />
                </button>
                <Link
                  href={`/builder/${project.id}`}
                  className="flex size-6 items-center justify-center rounded-md text-muted/50 transition-colors hover:bg-line/[0.06] hover:text-fg"
                  aria-label={`Open ${project.name}`}
                >
                  <ArrowUpRight className="size-3" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2">
        <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/40">
          Showing {filtered.length} of {projects.length} · stored in this browser
        </p>
        <p className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/40">
          Export any project as a ZIP from the builder
        </p>
      </div>

      {/* Delete confirmation */}
      <AnimatePresence>
        {pendingDelete && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 px-4 backdrop-blur-md"
            onClick={() => setPendingDelete(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[380px] overflow-hidden rounded-2xl border border-line/[0.12] bg-bg shadow-lift"
            >
              <div className="px-5 py-5">
                <span className="flex size-9 items-center justify-center rounded-xl border border-red-400/20 bg-red-400/10 text-red-400">
                  <Trash2 className="size-4" />
                </span>
                <h2 className="mt-3 text-[14px] font-medium text-fg">Delete this project?</h2>
                <p className="mt-1 text-[11.5px] leading-relaxed text-muted">
                  “{pendingDelete.name}” and its {pendingDelete.files.length} files will be removed
                  from this browser. This cannot be undone. Export a ZIP first if you want a copy.
                </p>
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-line/[0.07] px-5 py-3">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="btn-ghost h-8 px-3 text-[10.5px]"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={confirmDelete}
                  className="flex h-8 items-center gap-1.5 rounded-lg border border-red-400/25 bg-red-400/10 px-3 text-[10.5px] text-red-300 transition-colors hover:bg-red-400/15"
                >
                  <Trash2 className="size-3" /> Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98 }}
            className="fixed bottom-6 right-6 z-[60] flex items-center gap-3 rounded-xl border border-line/[0.12] bg-elevated/95 px-3.5 py-2.5 shadow-lift backdrop-blur-xl"
          >
            <span className="size-1.5 rounded-full bg-accent-soft" />
            <p className="text-[11.5px] text-fg/85">{toast}</p>
            <button
              type="button"
              onClick={() => setToast(null)}
              className="text-muted hover:text-fg"
              aria-label="Dismiss"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
