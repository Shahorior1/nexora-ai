"use client";

import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Code2,
  Globe,
  Layers,
  MessageSquare,
  Monitor,
  Package,
  Rocket,
  Sparkles,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/ui/reveal";
import { SiteThumb } from "@/components/ui/site-thumb";
import { FREE_KIND_LABEL, FREE_MODELS, PROVIDER_INFO } from "@/lib/ai/catalog";
import { TEMPLATES } from "@/lib/data";
import { cn } from "@/lib/utils";

/* ── Stack strip ─────────────────────────────────────────────────────────── */

export function StackStrip() {
  const stack = [
    { label: "Pollinations", note: "keyless free" },
    { label: "Gemini · Groq", note: "free tiers" },
    { label: "Ollama", note: "local models" },
    { label: "Supabase", note: "free tier ready" },
    { label: "ZIP export", note: "ownership" },
  ];

  return (
    <section className="relative border-y border-line/[0.06] bg-surface/20">
      <div className="mx-auto flex max-w-[1240px] flex-col gap-4 px-5 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <p className="font-mono text-[9.5px] uppercase tracking-[0.18em] text-muted/60">
          Architected for a production stack
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {stack.map((item) => (
            <div key={item.label} className="group flex items-baseline gap-1.5">
              <span className="text-[12px] font-medium text-fg/70 transition-colors group-hover:text-fg">
                {item.label}
              </span>
              <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted/45">
                {item.note}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ── Feature bento ───────────────────────────────────────────────────────── */

function SectionHeading({
  index,
  eyebrow,
  children,
  description,
}: {
  index: string;
  eyebrow: string;
  children: React.ReactNode;
  description?: string;
}) {
  return (
    <div className="mb-12 flex flex-col justify-between gap-6 border-b border-line/[0.07] pb-8 md:flex-row md:items-end">
      <div>
        <div className="mb-4 flex items-center gap-2.5">
          <span className="font-mono text-[10px] text-accent-soft">{index}</span>
          <span className="h-px w-6 bg-line/20" />
          <span className="eyebrow">{eyebrow}</span>
        </div>
        <h2 className="max-w-[640px] text-balance text-[clamp(30px,4vw,46px)] font-medium leading-[1.04] tracking-[-0.035em] text-fg">
          {children}
        </h2>
      </div>
      {description && (
        <p className="max-w-[320px] text-[13px] leading-relaxed text-muted md:pb-1">
          {description}
        </p>
      )}
    </div>
  );
}

function CardShell({
  children,
  className,
  index,
}: {
  children: React.ReactNode;
  className?: string;
  index: string;
}) {
  return (
    <Reveal className={cn("h-full", className)}>
      <div className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line/[0.08] bg-surface/50 transition-all duration-500 hover:border-line/[0.16] hover:bg-surface/80">
        <span className="absolute right-5 top-4 font-mono text-[9px] text-muted/35">
          {index}
        </span>
        {children}
      </div>
    </Reveal>
  );
}

export function WorkspaceBento() {
  return (
    <section id="workspace" className="relative overflow-hidden py-24 sm:py-32">
      <div className="pointer-events-none absolute left-1/2 top-1/4 -z-10 size-[600px] -translate-x-1/2 rounded-full bg-accent/[0.05] blur-[120px]" />
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <SectionHeading
          index="01"
          eyebrow="The workspace"
          description="A complete studio surface — conversation, canvas, code and deployment in one quiet interface."
        >
          A design studio with taste,{" "}
          <span className="display italic text-accent-soft">compressed into a sentence.</span>
        </SectionHeading>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
          {/* Chat */}
          <CardShell index="01" className="md:col-span-7 md:row-span-2">
            <div className="flex flex-1 flex-col p-6 sm:p-7">
              <div className="flex size-9 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent-soft">
                <MessageSquare className="size-4" />
              </div>
              <h3 className="mt-5 text-[19px] font-medium tracking-[-0.01em] text-fg">
                Conversation is the canvas
              </h3>
              <p className="mt-2 max-w-[420px] text-[13px] leading-relaxed text-muted">
                Describe intent, not pixels. The agent plans sections, writes
                real copy, and applies changes to a live codebase — then tells
                you exactly what it touched.
              </p>

              <div className="relative mt-7 flex-1 overflow-hidden rounded-2xl border border-line/[0.07] bg-inset/60 p-4 sm:p-5">
                <div className="absolute inset-0 dot-mask opacity-40" />
                <div className="relative space-y-3">
                  <div className="ml-auto max-w-[78%] rounded-2xl rounded-br-md border border-line/[0.08] bg-line/[0.05] px-3.5 py-2.5 text-[12px] leading-relaxed text-fg/85">
                    Make the hero feel more architectural. Less SaaS.
                  </div>
                  <div className="max-w-[86%] rounded-2xl rounded-bl-md border border-accent/[0.16] bg-accent/[0.06] px-3.5 py-2.5 text-[12px] leading-relaxed text-fg/85">
                    Rewriting the hero with an oversized serif, a warm paper
                    palette and a slower reveal. Adding a discipline ticker
                    below.
                    <span className="ml-0.5 inline-block h-3 w-[1.5px] translate-y-0.5 animate-caret-blink bg-accent-soft" />
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {["hero.tsx", "globals.css", "page.tsx"].map((file) => (
                      <span
                        key={file}
                        className="inline-flex items-center gap-1.5 rounded-md border border-line/[0.08] bg-surface/60 px-2 py-1 font-mono text-[9px] text-muted"
                      >
                        <span className="size-1 rounded-full bg-emerald-400" />
                        {file}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl border border-line/[0.09] bg-bg/60 p-2 pl-3.5">
                <span className="flex-1 truncate text-[11.5px] text-muted/50">
                  Ask for a refinement…
                </span>
                <span className="flex size-7 items-center justify-center rounded-lg bg-fg text-bg">
                  <ArrowUpRight className="size-3.5" />
                </span>
              </div>
            </div>
          </CardShell>

          {/* Devices */}
          <CardShell index="02" className="md:col-span-5">
            <div className="flex h-full flex-col p-6">
              <div className="flex size-9 items-center justify-center rounded-xl border border-line/[0.1] bg-line/[0.04] text-fg">
                <Monitor className="size-4" />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-fg">
                Every screen, instantly
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Desktop, tablet and mobile previews update as you type.
              </p>
              <div className="relative mt-5 h-[170px]">
                <div className="absolute left-0 top-0 w-[80%] overflow-hidden rounded-lg border border-line/[0.12] bg-bg p-1 shadow-lift">
                  <div className="flex gap-0.5 px-1 pb-1">
                    <span className="size-1 rounded-full bg-line/20" />
                    <span className="size-1 rounded-full bg-line/20" />
                  </div>
                  <div className="aspect-[16/10] overflow-hidden rounded">
                    <SiteThumb variant="aurel" className="h-full" />
                  </div>
                </div>
                <div className="absolute bottom-0 right-0 h-[138px] w-[68px] overflow-hidden rounded-[10px] border-[2px] border-line/[0.18] bg-bg p-0.5 shadow-lift">
                  <div className="mx-auto mb-0.5 h-1 w-4 rounded-full bg-line/20" />
                  <div className="h-[128px] overflow-hidden rounded-[6px]">
                    <SiteThumb variant="aurel" className="h-full" />
                  </div>
                </div>
                <span className="absolute right-0 top-0 rounded-full border border-line/[0.12] bg-surface/90 px-2 py-0.5 font-mono text-[8px] text-muted backdrop-blur">
                  390 × 844
                </span>
              </div>
            </div>
          </CardShell>

          {/* Code */}
          <CardShell index="03" className="md:col-span-5">
            <div className="flex h-full flex-col p-6">
              <div className="flex size-9 items-center justify-center rounded-xl border border-line/[0.1] bg-line/[0.04] text-fg">
                <Code2 className="size-4" />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-fg">
                Code you actually own
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Clean Next.js, TypeScript and Tailwind. No lock-in, no black box.
              </p>
              <div className="mt-4 flex-1 overflow-hidden rounded-xl border border-line/[0.08] bg-inset/80">
                <div className="flex items-center justify-between border-b border-line/[0.06] px-3 py-2">
                  <span className="font-mono text-[9px] text-muted">hero.tsx</span>
                  <span className="font-mono text-[8px] text-emerald-400/80">● saved</span>
                </div>
                <pre className="p-3 font-mono text-[9.5px] leading-[1.9] text-muted">
                  <span className="text-accent-soft">export function</span>{" "}
                  <span className="text-fg">Hero</span>() {"{"}
                  {"\n"}  <span className="text-accent-soft">return</span> (
                  {"\n"}    &lt;section{" "}
                  <span className="text-emerald-400/70">className</span>=
                  <span className="text-amber-300/70">&quot;pt-36&quot;</span>&gt;
                  {"\n"}      &lt;h1{" "}
                  <span className="text-emerald-400/70">className</span>=
                  <span className="text-amber-300/70">&quot;font-serif&quot;</span>&gt;
                  {"\n"}        Spaces that breathe.
                  {"\n"}      &lt;/h1&gt;
                  {"\n"}    &lt;/section&gt;
                  {"\n"}  );
                  {"\n"}{"}"}
                </pre>
              </div>
            </div>
          </CardShell>

          {/* Templates */}
          <CardShell index="04" className="md:col-span-4">
            <div className="flex h-full flex-col p-6">
              <div className="flex size-9 items-center justify-center rounded-xl border border-line/[0.1] bg-line/[0.04] text-fg">
                <Layers className="size-4" />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-fg">
                Templates with a point of view
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Starting points that already look designed.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                {["norr", "atlas", "kinfolk", "halo"].map((variant) => (
                  <div
                    key={variant}
                    className="overflow-hidden rounded-lg border border-line/[0.08]"
                  >
                    <SiteThumb variant={variant} className="aspect-[4/3]" />
                  </div>
                ))}
              </div>
            </div>
          </CardShell>

          {/* Export */}
          <CardShell index="05" className="md:col-span-4">
            <div className="flex h-full flex-col p-6">
              <div className="flex size-9 items-center justify-center rounded-xl border border-line/[0.1] bg-line/[0.04] text-fg">
                <Package className="size-4" />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-fg">
                Take the whole thing with you
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Export a complete project as a ZIP. Clone it, host it anywhere.
              </p>
              <div className="mt-5 flex-1 rounded-xl border border-line/[0.08] bg-inset/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] text-muted">norr-studio.zip</span>
                  <span className="font-mono text-[8px] text-muted/50">42 KB</span>
                </div>
                <div className="mt-3 h-1 overflow-hidden rounded-full bg-line/[0.08]">
                  <div className="h-full w-full rounded-full bg-emerald-400/70" />
                </div>
                <div className="mt-3 flex items-center justify-between font-mono text-[8px] text-muted/60">
                  <span>22 files</span>
                  <span className="flex items-center gap-1 text-emerald-400/80">
                    <Check className="size-2.5" /> ready
                  </span>
                </div>
              </div>
            </div>
          </CardShell>

          {/* Deploy */}
          <CardShell index="06" className="md:col-span-4">
            <div className="flex h-full flex-col p-6">
              <div className="flex size-9 items-center justify-center rounded-xl border border-line/[0.1] bg-line/[0.04] text-fg">
                <Rocket className="size-4" />
              </div>
              <h3 className="mt-5 text-[17px] font-medium tracking-[-0.01em] text-fg">
                From preview to production
              </h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-muted">
                Export the real files as a ZIP now. One-click hosting is planned, not wired.
              </p>
              <div className="mt-5 flex-1 rounded-xl border border-line/[0.08] bg-inset/60 p-3">
                <div className="flex items-center gap-2">
                  <span className="flex size-6 items-center justify-center rounded-md bg-fg text-bg">
                    <Globe className="size-3" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-mono text-[9px] text-fg/80">
                      norr-studio.nexora.app
                    </p>
                    <p className="font-mono text-[8px] text-muted/50">
                      Production · iad1
                    </p>
                  </div>
                  <span className="ml-auto flex items-center gap-1 font-mono text-[8px] text-emerald-400">
                    <span className="live-dot" /> live
                  </span>
                </div>
                <div className="mt-4 space-y-1.5">
                  {[
                    ["Install", "100%"],
                    ["Build", "100%"],
                    ["Deploy", "100%"],
                  ].map(([label, value]) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="w-9 font-mono text-[7.5px] text-muted/50">{label}</span>
                      <span className="h-0.5 flex-1 rounded-full bg-line/[0.07]">
                        <span className="block h-full w-full rounded-full bg-emerald-400/50" />
                      </span>
                      <span className="font-mono text-[7.5px] text-muted/50">{value}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 rounded-md border border-amber-400/15 bg-amber-400/[0.06] px-2 py-1 font-mono text-[7.5px] uppercase tracking-[0.1em] text-amber-400/80">
                  Deployment is not wired yet
                </p>
              </div>
            </div>
          </CardShell>
        </div>
      </div>
    </section>
  );
}

/* ── Workflow ────────────────────────────────────────────────────────────── */

const STEPS = [
  {
    n: "01",
    title: "Describe",
    tag: "~10 seconds",
    body: "A sentence is enough. Add a reference site, a tone, or an audience. The agent asks only what it needs.",
    icon: MessageSquare,
  },
  {
    n: "02",
    title: "Refine",
    tag: "the good part",
    body: "Chat your way to it. Swap the palette, tighten the hero, add a booking flow. Every change is real code, previewed live.",
    icon: Sparkles,
  },
  {
    n: "03",
    title: "Ship",
    tag: "ZIP + anywhere",
    body: "Export the actual HTML, CSS and JS. Drop the archive on any free static host and keep the codebase — nothing held hostage.",
    icon: Rocket,
  },
];

export function WorkflowSection() {
  return (
    <section id="workflow" className="relative border-y border-line/[0.06] py-24 sm:py-28">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 gap-14 px-5 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <div className="mb-4 flex items-center gap-2.5">
            <span className="font-mono text-[10px] text-accent-soft">02</span>
            <span className="h-px w-6 bg-line/20" />
            <span className="eyebrow">Workflow</span>
          </div>
          <h2 className="text-balance text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.02] tracking-[-0.04em]">
            Three moves.
            <br />
            <span className="display italic text-muted">No brief, no handoff.</span>
          </h2>
          <p className="mt-5 max-w-[340px] text-[13.5px] leading-relaxed text-muted">
            NEXORA replaces the usual sequence of briefs, wireframes and
            revisions with one continuous conversation.
          </p>
          <Link
            href="/builder/norr-studio?prompt=An%20editorial%20portfolio%20for%20an%20Oslo%20architecture%20studio&fresh=1"
            className="btn-ghost mt-8 h-10 gap-2 px-4 text-[12.5px]"
          >
            Try the sample build <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="relative">
          <div className="absolute bottom-8 left-[19px] top-8 w-px bg-gradient-to-b from-accent/40 via-line/[0.12] to-transparent sm:left-[23px]" />
          <div className="space-y-4">
            {STEPS.map((step, index) => (
              <Reveal key={step.n} delay={index * 0.08}>
                <div className="group relative flex gap-5 rounded-2xl border border-transparent p-4 transition-colors hover:border-line/[0.08] hover:bg-surface/40 sm:gap-6 sm:p-6">
                  <div className="relative z-10 flex size-10 shrink-0 items-center justify-center rounded-xl border border-line/[0.1] bg-bg font-mono text-[10px] text-muted shadow-soft sm:size-12">
                    {step.n}
                  </div>
                  <div className="min-w-0 flex-1 pb-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="flex items-center gap-2.5 text-[20px] font-medium tracking-[-0.02em] text-fg">
                        <step.icon className="size-4 text-accent-soft" />
                        {step.title}
                      </h3>
                      <span className="chip">{step.tag}</span>
                    </div>
                    <p className="mt-2.5 max-w-[480px] text-[13px] leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ── Templates ───────────────────────────────────────────────────────────── */

export function TemplatesShowcase() {
  const featured = TEMPLATES.slice(0, 6);

  return (
    <section id="templates" className="py-24 sm:py-32">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-6 border-b border-line/[0.07] pb-8 sm:flex-row sm:items-end">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="font-mono text-[10px] text-accent-soft">03</span>
              <span className="h-px w-6 bg-line/20" />
              <span className="eyebrow">Starting points</span>
            </div>
            <h2 className="text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.02] tracking-[-0.04em]">
              Begin with taste.
              <br />
              <span className="display italic text-muted">Then make it yours.</span>
            </h2>
          </div>
          <Link
            href="/dashboard/templates"
            className="btn-ghost h-10 self-start gap-2 px-4 text-[12.5px] sm:self-auto"
          >
            Browse all templates <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {featured.map((template, index) => (
            <Reveal key={template.id} delay={(index % 3) * 0.06}>
              <Link
                href={`/builder/${template.id}?prompt=${encodeURIComponent(template.prompt)}&template=${template.id}&fresh=1`}
                className="group block overflow-hidden rounded-2xl border border-line/[0.08] bg-surface/40 p-2 transition-all duration-400 hover:-translate-y-1 hover:border-line/[0.18] hover:bg-surface/70 hover:shadow-lift"
              >
                <div className="relative overflow-hidden rounded-xl">
                  <SiteThumb variant={template.thumb} className="aspect-[4/3]" />
                  <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/45 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-black/35 px-3 py-1.5 text-[11px] font-medium text-white backdrop-blur-md">
                      Preview template <ArrowUpRight className="size-3" />
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between px-2 pb-1 pt-3.5">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-[13.5px] font-medium text-fg">{template.name}</h3>
                    <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/60">
                      {template.category}
                    </span>
                  </div>
                  <span className="flex items-center gap-2 font-mono text-[9px] text-muted">
                    <span
                      className="size-1.5 rounded-full"
                      style={{ background: template.accent }}
                    />
                    {template.pages} pages
                  </span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>

        <p className="mt-6 text-center font-mono text-[9.5px] uppercase tracking-[0.14em] text-muted/50">
          Preview screens are rendered from the template library · More added in Phase 2
        </p>
      </div>
    </section>
  );
}

/* ── Models ──────────────────────────────────────────────────────────────── */

const MODEL_NOTES: Record<string, string> = {
  "pollinations:openai-fast": "Keyless — works immediately",
  "gemini:gemini-2.5-flash": "Balanced design taste & speed",
  "gemini:gemini-2.5-flash-lite": "Fast, economical edits",
  "groq:openai/gpt-oss-120b": "Strong open-weight reasoning",
  "groq:openai/gpt-oss-20b": "Low-latency iteration",
  "openrouter:openrouter/free": "Routes only to free models",
  "ollama:local": "Unlimited on your hardware",
};

export function ModelsSection() {
  const models = FREE_MODELS;

  return (
    <section id="models" className="relative border-y border-line/[0.06] py-24 sm:py-28">
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <div className="mb-4 flex items-center gap-2.5">
              <span className="font-mono text-[10px] text-accent-soft">04</span>
              <span className="h-px w-6 bg-line/20" />
              <span className="eyebrow">Models</span>
            </div>
            <h2 className="text-balance text-[clamp(32px,4.2vw,52px)] font-medium leading-[1.02] tracking-[-0.04em]">
              One studio.
              <br />
              <span className="display italic text-muted">Every good mind.</span>
            </h2>
            <p className="mt-5 max-w-[350px] text-[13.5px] leading-relaxed text-muted">
              Start instantly on the keyless Pollinations free tier. Add Gemini,
              Groq, OpenRouter or local Ollama when you want — no card, no paid
              fallback.
            </p>
            <div className="mt-7 flex items-center gap-2.5 rounded-xl border border-line/[0.08] bg-surface/50 px-3.5 py-3">
              <Zap className="size-3.5 text-emerald-400" />
              <p className="text-[11px] leading-snug text-muted">
                <span className="text-fg/80">Zero budget.</span> Free-tier limits
                apply. When a limit is reached generation stops — nothing is
                upgraded or charged.
              </p>
            </div>
          </div>

          <Reveal>
            <div className="overflow-hidden rounded-2xl border border-line/[0.08]">
              <div className="hidden grid-cols-[1.4fr_0.8fr_0.7fr_1.4fr] gap-4 border-b border-line/[0.07] bg-surface/40 px-5 py-3 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted/60 sm:grid">
                <span>Free model</span>
                <span>Provider</span>
                <span>Context</span>
                <span>Access</span>
              </div>
              {models.map((model) => (
                <div
                  key={model.key}
                  className={cn(
                    "group grid grid-cols-2 gap-3 border-b border-line/[0.05] px-5 py-4 transition-colors last:border-b-0 hover:bg-line/[0.025] sm:grid-cols-[1.4fr_0.8fr_0.7fr_1.4fr] sm:items-center",
                    model.recommended && "bg-accent/[0.035]",
                  )}
                >
                  <div className="col-span-2 flex items-center gap-2.5 sm:col-span-1">
                    <span
                      className={cn(
                        "size-1.5 shrink-0 rounded-full",
                        model.recommended ? "bg-emerald-400" : "bg-line/25",
                      )}
                    />
                    <span className="text-[13px] font-medium text-fg">{model.name}</span>
                    {model.recommended && (
                      <span className="rounded-[4px] border border-accent/20 bg-accent/10 px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.1em] text-accent-soft">
                        default
                      </span>
                    )}
                  </div>
                  <span className="text-[11.5px] text-muted">
                    {PROVIDER_INFO[model.provider].name}
                  </span>
                  <span className="font-mono text-[10.5px] text-muted">{model.context}</span>
                  <span className="col-span-2 text-[11.5px] text-muted sm:col-span-1">
                    {MODEL_NOTES[model.key] ?? FREE_KIND_LABEL[model.kind]}
                  </span>
                </div>
              ))}
              <div className="flex flex-wrap items-center justify-between gap-2 bg-surface/30 px-5 py-3">
                <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted/55">
                  + AgentRouter promo credits (optional)
                </span>
                <span className="flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-emerald-400/60">
                  no card · no auto-upgrade
                </span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ── Closing CTA ─────────────────────────────────────────────────────────── */

export function ClosingCta() {
  return (
    <section className="px-5 py-24 sm:px-8 sm:py-32">
      <Reveal className="mx-auto max-w-[1240px]">
        <div className="relative overflow-hidden rounded-[28px] border border-line/[0.1] bg-[#08070f] px-6 py-16 text-center sm:px-12 sm:py-24">
          <div
            className="pointer-events-none absolute inset-0 opacity-80"
            style={{
              background:
                "radial-gradient(ellipse 70% 80% at 50% 115%, rgba(139,92,246,.42), transparent 65%), radial-gradient(ellipse 40% 50% at 85% 0%, rgba(192,132,252,.14), transparent 70%)",
            }}
          />
          <div className="pointer-events-none absolute inset-0 dot-mask opacity-[0.25]" />
          <div className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none whitespace-nowrap font-sans text-[22vw] font-semibold leading-none tracking-[-0.06em] text-white/[0.018]">
            NEXORA NEXORA
          </div>

          <div className="relative">
            <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[9px] uppercase tracking-[0.16em] text-white/50 backdrop-blur">
              <span className="size-1 rounded-full bg-accent-soft" />
              Phase 2 · zero budget
            </p>
            <h2 className="mx-auto max-w-[820px] text-balance text-[clamp(36px,6vw,72px)] font-medium leading-[0.98] tracking-[-0.045em] text-[#f5f3fb]">
              Your next website is{" "}
              <span className="display italic" style={{ color: "#c4b5fd" }}>
                a sentence away.
              </span>
            </h2>
            <p className="mx-auto mt-6 max-w-[440px] text-[13.5px] leading-relaxed text-white/45">
              Open the studio and describe what you have in mind. Generation runs on
              free providers; projects stay in your browser.
            </p>
            <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href="/dashboard"
                className="btn group h-11 w-full gap-2 border border-white/10 bg-white px-5 text-[13px] font-medium text-[#0a0910] hover:bg-white/90 sm:w-auto"
              >
                Start building free
                <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/dashboard/templates"
                className="btn h-11 w-full gap-2 border border-white/12 bg-transparent px-5 text-[13px] text-white/80 hover:bg-white/[0.06] hover:text-white sm:w-auto"
              >
                Explore templates
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[8.5px] uppercase tracking-[0.14em] text-white/30">
              <span className="flex items-center gap-1.5">
                <Check className="size-3" /> No card required
              </span>
              <span className="size-0.5 rounded-full bg-white/20" />
              <span className="flex items-center gap-1.5">
                <Check className="size-3" /> Free tiers only
              </span>
              <span className="size-0.5 rounded-full bg-white/20" />
              <span className="flex items-center gap-1.5">
                <Check className="size-3" /> No auto-upgrade
              </span>
            </div>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
