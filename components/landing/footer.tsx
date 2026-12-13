import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "@/components/ui/logo";

const COLUMNS = [
  {
    title: "Product",
    links: [
      { label: "Overview", href: "/dashboard" },
      { label: "Templates", href: "/dashboard/templates" },
      { label: "Projects", href: "/dashboard/projects" },
      { label: "Builder", href: "/builder/norr-studio" },
    ],
  },
  {
    title: "Platform",
    links: [
      { label: "Pollinations (keyless)", href: "#models" },
      { label: "Gemini · Groq", href: "#models" },
      { label: "OpenRouter · Ollama", href: "#models" },
      { label: "ZIP export", href: "#workspace" },
    ],
  },
  {
    title: "Studio",
    links: [
      { label: "Workflow", href: "#workflow" },
      { label: "Models", href: "#models" },
      { label: "Open studio", href: "/dashboard" },
      { label: "Changelog", href: "/dashboard" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-line/[0.07] bg-surface/20">
      <div className="mx-auto max-w-[1240px] px-5 py-14 sm:px-8 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link href="/" aria-label="NEXORA AI home">
              <Logo />
            </Link>
            <p className="mt-5 max-w-[260px] text-[13px] leading-relaxed text-muted">
              A design studio you talk to. Describe a website, refine it in
              conversation, and ship it.
            </p>
            <div className="mt-6 flex items-center gap-2">
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                className="btn-ghost size-8 p-0 text-muted hover:text-fg"
              >
                <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                  <path d="M12 .5C5.73.5.5 5.73.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.53-1.34-1.29-1.7-1.29-1.7-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.7 0-1.25.45-2.28 1.19-3.08-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.78 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.08 0 4.43-2.7 5.4-5.27 5.69.41.36.78 1.06.78 2.14v3.17c0 .31.2.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.73 18.27.5 12 .5Z" />
                </svg>
              </a>
              <a
                href="https://x.com"
                target="_blank"
                rel="noreferrer"
                aria-label="X"
                className="btn-ghost size-8 p-0 text-muted hover:text-fg"
              >
                <svg viewBox="0 0 24 24" className="size-3" fill="currentColor" aria-hidden="true">
                  <path d="M18.9 2h3.68l-8.04 9.19L24 22h-7.41l-5.8-7.58L4.16 22H.48l8.6-9.83L0 2h7.59l5.25 6.94L18.9 2Zm-1.29 18.1h2.04L6.49 3.8H4.3l13.31 16.3Z" />
                </svg>
              </a>
              <span className="ml-2 flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/50">
                <span className="size-1.5 rounded-full bg-emerald-400/80" />
                Local-first studio
              </span>
            </div>
          </div>

          {COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="mb-4 font-mono text-[9px] uppercase tracking-[0.16em] text-muted/60">
                {column.title}
              </h3>
              <ul className="space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group inline-flex items-center gap-1 text-[12.5px] text-muted transition-colors hover:text-fg"
                    >
                      {link.label}
                      <ArrowUpRight className="size-2.5 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:opacity-60" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-4 border-t border-line/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] uppercase tracking-[0.12em] text-muted/45">
            © 2026 NEXORA AI · Phase 2 · zero budget
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[9px] uppercase tracking-[0.12em] text-muted/45">
            <span>Free providers only</span>
            <span className="hidden size-0.5 rounded-full bg-muted/25 sm:block" />
            <span>Designed + built with intent</span>
            <span className="hidden size-0.5 rounded-full bg-muted/25 sm:block" />
            <span className="text-muted/65">Oslo — 59°N</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
