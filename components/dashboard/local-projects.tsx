"use client";

import {
  ArrowUpRight,
  Copy,
  FileCode2,
  FolderKanban,
  HardDrive,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { NewBuildButton } from "@/components/dashboard/new-project";
import type { StoredProject } from "@/lib/types";
import { cn } from "@/lib/utils";

export function timeAgo(iso: string) {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "recently";
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function projectGradient(name: string) {
  const palettes = [
    "from-[#f5e6d3] via-[#e8c9a0] to-[#8a6a4b]",
    "from-[#dbeafe] via-[#93c5fd] to-[#1d4ed8]",
    "from-[#fce7f3] via-[#f9a8d4] to-[#9d174d]",
    "from-[#dcfce7] via-[#86efac] to-[#166534]",
    "from-[#ede9fe] via-[#c4b5fd] to-[#5b21b6]",
    "from-[#ffedd5] via-[#fdba74] to-[#9a3412]",
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return palettes[Math.abs(hash) % palettes.length];
}

export function LocalProjectGrid({
  projects,
  ready,
  limit,
  onDelete,
  onDuplicate,
  className,
  emptyAction,
}: {
  projects: StoredProject[];
  ready: boolean;
  limit?: number;
  onDelete?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  className?: string;
  emptyAction?: ReactNode;
}) {
  if (!ready) {
    return (
      <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}>
        {[0, 1].map((index) => (
          <div
            key={index}
            className="h-[156px] animate-pulse rounded-2xl border border-line/[0.06] bg-surface/30"
          />
        ))}
      </div>
    );
  }

  const visible = typeof limit === "number" ? projects.slice(0, limit) : projects;

  if (visible.length === 0) {
    return (
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border border-dashed border-line/[0.12] bg-surface/20 px-6 py-12 text-center",
          className,
        )}
      >
        <span className="flex size-12 items-center justify-center rounded-2xl border border-line/[0.1] bg-line/[0.03] text-muted">
          <FolderKanban className="size-5" />
        </span>
        <h3 className="mt-4 text-[14px] font-medium text-fg">No saved projects yet</h3>
        <p className="mt-1.5 max-w-[320px] text-[11.5px] leading-relaxed text-muted">
          Projects are stored in this browser. Describe a site to build the first one with a free
          provider — nothing is uploaded and no card is required.
        </p>
        <div className="mt-4">{emptyAction ?? <NewBuildButton label="Build your first site" />}</div>
      </div>
    );
  }

  return (
    <div className={cn("grid grid-cols-1 gap-3 sm:grid-cols-2", className)}>
      {visible.map((project) => {
        const files = project.files.length;
        const isSample = project.kind === "sample";
        return (
          <div
            key={project.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/50 transition-all duration-300 hover:-translate-y-0.5 hover:border-line/[0.16] hover:bg-surface/80 hover:shadow-lift"
          >
            <Link href={`/builder/${project.id}`} className="flex flex-1 flex-col">
              <div className="p-1.5">
                <div className="flex items-center justify-between gap-2 px-1.5 pb-2 pt-1">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[8px] font-medium uppercase tracking-[0.1em]",
                      isSample
                        ? "border-amber-400/25 bg-amber-400/10 text-amber-400"
                        : "border-emerald-400/25 bg-emerald-400/10 text-emerald-400",
                    )}
                  >
                    {isSample ? <HardDrive className="size-2.5" /> : <Sparkles className="size-2.5" />}
                    {isSample ? "sample" : "generated"}
                  </span>
                  <span className="font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
                    {timeAgo(project.updatedAt)}
                  </span>
                </div>
                <div
                  className={cn(
                    "relative overflow-hidden rounded-xl bg-gradient-to-br",
                    projectGradient(project.name),
                  )}
                >
                  <div className="flex aspect-[16/10] flex-col justify-between p-3">
                    <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-black/40">
                      {project.provider || "local project"}
                    </span>
                    <span className="display max-w-[85%] truncate text-[20px] leading-none text-black/75">
                      {project.name}
                    </span>
                  </div>
                  <span className="absolute bottom-2.5 right-2.5 flex items-center gap-1 rounded-lg border border-black/10 bg-white/60 px-2.5 py-1.5 text-[10px] font-medium text-black opacity-0 backdrop-blur-md transition-opacity duration-300 group-hover:opacity-100">
                    Open builder <ArrowUpRight className="size-3" />
                  </span>
                </div>
              </div>

              <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-1">
                <h3 className="truncate text-[13px] font-medium tracking-[-0.01em] text-fg">
                  {project.name}
                </h3>
                <p className="mt-1 line-clamp-1 text-[10.5px] text-muted">
                  {project.prompt || "No brief saved."}
                </p>
                <div className="mt-2.5 flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/50">
                  <span className="flex items-center gap-1">
                    <FileCode2 className="size-2.5" /> {files} {files === 1 ? "file" : "files"}
                  </span>
                  <span className="size-0.5 rounded-full bg-muted/30" />
                  <span className="truncate">{project.model || "no model yet"}</span>
                </div>
              </div>
            </Link>

            {(onDelete || onDuplicate) && (
              <div className="absolute right-2 top-9 flex translate-y-1 gap-1 opacity-100 transition-all sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100">
                {onDuplicate && (
                  <button
                    type="button"
                    onClick={() => onDuplicate(project.id)}
                    className="flex size-8 items-center justify-center rounded-lg border border-white/20 bg-black/45 text-white/80 backdrop-blur-md transition-colors hover:text-white"
                    title="Duplicate project"
                    aria-label={`Duplicate ${project.name}`}
                  >
                    <Copy className="size-3.5" />
                  </button>
                )}
                {onDelete && (
                  <button
                    type="button"
                    onClick={() => onDelete(project.id)}
                    className="flex size-8 items-center justify-center rounded-lg border border-red-400/25 bg-black/45 text-red-300 backdrop-blur-md transition-colors hover:bg-red-500/25"
                    title="Delete from this browser"
                    aria-label={`Delete ${project.name}`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
