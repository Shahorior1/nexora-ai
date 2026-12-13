import { cn } from "@/lib/utils";

export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-[10px] border border-white/15 bg-[linear-gradient(140deg,#2a1b4d_0%,#7c3aed_52%,#c084fc_100%)] shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_6px_18px_-6px_rgba(124,58,237,0.7)]",
        className,
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[18px]">
        <path
          d="M6 18V6h2.6l6.8 8.1V6H18v12h-2.6L8.6 9.9V18H6Z"
          fill="white"
          fillOpacity="0.96"
        />
        <circle cx="18.6" cy="5.4" r="1.4" fill="#f0abfc" />
      </svg>
      <span className="pointer-events-none absolute inset-0 rounded-[10px] ring-1 ring-inset ring-white/10" />
    </span>
  );
}

export function Logo({
  className,
  wordmarkClassName,
  showBadge = true,
}: {
  className?: string;
  wordmarkClassName?: string;
  showBadge?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      <span className="flex items-baseline gap-1.5">
        <span
          className={cn(
            "text-[13.5px] font-semibold tracking-[0.2em] text-fg",
            wordmarkClassName,
          )}
        >
          NEXORA
        </span>
        {showBadge && (
          <span className="rounded-[4px] border border-line/[0.12] bg-line/[0.05] px-1 py-px font-mono text-[8.5px] font-medium tracking-[0.1em] text-muted">
            AI
          </span>
        )}
      </span>
    </span>
  );
}
