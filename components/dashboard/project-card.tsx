import Link from "next/link";
import {
  ArrowUpRight,
  CircleCheck,
  CircleDashed,
  Loader2,
  TriangleAlert,
} from "lucide-react";
import { SiteThumb } from "@/components/ui/site-thumb";
import type { Project, ProjectStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUS_META: Record<
  ProjectStatus,
  { label: string; className: string; icon: typeof CircleCheck }
> = {
  live: {
    label: "Live",
    className: "border-emerald-400/25 bg-emerald-400/10 text-emerald-400",
    icon: CircleCheck,
  },
  building: {
    label: "Building",
    className: "border-amber-400/25 bg-amber-400/10 text-amber-400",
    icon: Loader2,
  },
  draft: {
    label: "Draft",
    className: "border-line/[0.14] bg-bg/60 text-muted",
    icon: CircleDashed,
  },
  error: {
    label: "Needs attention",
    className: "border-red-400/25 bg-red-400/10 text-red-400",
    icon: TriangleAlert,
  },
};

export function ProjectCard({
  project,
  className,
}: {
  project: Project;
  className?: string;
}) {
  const status = STATUS_META[project.status];
  const StatusIcon = status.icon;

  return (
    <Link
      href={`/builder/${project.id}`}
      className={cn(
        "group relative flex flex-col overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/50 transition-all duration-400 hover:-translate-y-0.5 hover:border-line/[0.16] hover:bg-surface/80 hover:shadow-lift",
        className,
      )}
    >
      <div className="p-1.5">
        <div className="flex items-center justify-between gap-2 px-1.5 pb-2 pt-1">
          <span
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 font-mono text-[8.5px] font-medium uppercase tracking-[0.1em]",
              status.className,
            )}
          >
            <StatusIcon
              className={cn("size-2.5", project.status === "building" && "animate-spin")}
            />
            {status.label}
          </span>
          <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.1em] text-muted/50">
            <span className="size-1 rounded-full" style={{ background: project.accent }} />
            {project.template}
          </span>
        </div>
        <div className="relative overflow-hidden rounded-xl">
          <SiteThumb variant={project.thumb} className="aspect-[16/10]" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          <span className="absolute bottom-2.5 right-2.5 flex translate-y-1 items-center gap-1 rounded-lg border border-white/15 bg-black/40 px-2.5 py-1.5 text-[10px] font-medium text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            Open builder <ArrowUpRight className="size-3" />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col px-3.5 pb-3.5 pt-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="truncate text-[13px] font-medium tracking-[-0.01em] text-fg">
            {project.name}
          </h3>
          <span className="shrink-0 pt-0.5 font-mono text-[8.5px] text-muted/50">
            {project.updatedAt}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-[10.5px] text-muted">{project.description}</p>
        <div className="mt-2.5 flex items-center gap-2 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/50">
          <span>{project.pages} pages</span>
          <span className="size-0.5 rounded-full bg-muted/30" />
          <span>{project.components} components</span>
          <span className="ml-auto text-muted/35 transition-colors group-hover:text-accent-soft/70">
            Open →
          </span>
        </div>
      </div>
    </Link>
  );
}
