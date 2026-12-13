import type { LucideIcon } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  delta,
  deltaDirection = "up",
  icon: Icon,
  children,
  accent,
}: {
  label: string;
  value: string;
  hint?: string;
  delta?: string;
  deltaDirection?: "up" | "down";
  icon: LucideIcon;
  children?: React.ReactNode;
  accent?: boolean;
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/50 p-4 transition-colors hover:border-line/[0.14]",
        accent && "bg-gradient-to-br from-accent/[0.07] to-surface/50",
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted/60">
          {label}
        </span>
        <span className="flex size-6 items-center justify-center rounded-md border border-line/[0.08] bg-line/[0.03] text-muted/70">
          <Icon className="size-3" />
        </span>
      </div>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="text-[26px] font-medium leading-none tracking-[-0.03em] text-fg">
          {value}
        </span>
        {delta && (
          <span
            className={cn(
              "flex items-center gap-0.5 font-mono text-[9px]",
              deltaDirection === "up" ? "text-emerald-400" : "text-red-400",
            )}
          >
            {deltaDirection === "up" ? (
              <ArrowUpRight className="size-2.5" />
            ) : (
              <ArrowDownRight className="size-2.5" />
            )}
            {delta}
          </span>
        )}
      </div>
      {hint && <p className="mt-1.5 text-[10.5px] text-muted/70">{hint}</p>}
      {children}
    </div>
  );
}

export function Sparkline({
  points = "0,22 10,18 20,20 30,12 40,15 50,8 60,10 70,4 80,7 90,2 100,4",
  className,
}: {
  points?: string;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 26"
      preserveAspectRatio="none"
      className={cn("h-7 w-full overflow-visible", className)}
    >
      <defs>
        <linearGradient id="spark-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity="0.25" />
          <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polyline
        points={`0,26 ${points} 100,26`}
        fill="url(#spark-fill)"
        stroke="none"
      />
      <polyline
        points={points}
        fill="none"
        stroke="rgb(var(--accent))"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.9"
      />
    </svg>
  );
}
