import type { ProjectFile } from "./types";

/**
 * Demo project files. In production these come from the generation pipeline
 * and are persisted in Supabase (see supabase/schema.sql).
 */
export const SAMPLE_PROJECT_FILES: ProjectFile[] = [
  {
    path: "app/page.tsx",
    language: "tsx",
    changed: true,
    code: `import { SiteHeader } from "@/components/site-header";
import { Hero } from "@/components/hero";
import { WorkGrid } from "@/components/work-grid";
import { StudioStatement } from "@/components/studio-statement";
import { ContactCta } from "@/components/contact-cta";
import { SiteFooter } from "@/components/site-footer";

export const metadata = {
  title: "Norr — Architecture for quieter living",
  description:
    "An independent architecture studio in Oslo, designing quiet and durable spaces.",
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-paper text-ink antialiased">
      <SiteHeader />
      <main>
        <Hero />
        <Ticker />
        <WorkGrid />
        <StudioStatement />
        <ContactCta />
      </main>
      <SiteFooter />
    </div>
  );
}

function Ticker() {
  return (
    <div className="overflow-hidden bg-ink py-4 text-paper">
      <div className="flex w-max animate-marquee gap-11 whitespace-nowrap font-serif text-xl">
        {Array.from({ length: 2 }).map((_, i) => (
          <span key={i} className="flex items-center gap-11">
            Architecture <i className="text-rust">✳</i>
            Interiors <i className="text-rust">✳</i>
            Objects <i className="text-rust">✳</i>
            Landscape <i className="text-rust">✳</i>
          </span>
        ))}
      </div>
    </div>
  );
}
`,
  },
  {
    path: "app/globals.css",
    language: "css",
    changed: true,
    code: `@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --paper: 241 236 226;
    --ink: 25 24 18;
    --muted: 111 106 93;
    --rust: 169 78 43;
    --line: 25 24 18;
  }

  html {
    scroll-behavior: smooth;
  }

  body {
    background: rgb(var(--paper));
    color: rgb(var(--ink));
    font-family: var(--font-inter), Helvetica, sans-serif;
    -webkit-font-smoothing: antialiased;
  }

  ::selection {
    background: rgb(var(--rust));
    color: rgb(var(--paper));
  }
}

@layer utilities {
  .text-balance {
    text-wrap: balance;
  }

  .grain::before {
    content: "";
    position: fixed;
    inset: 0;
    z-index: 99;
    pointer-events: none;
    opacity: 0.05;
    background-image: url("/grain.svg");
  }
}
`,
  },
  {
    path: "components/hero.tsx",
    language: "tsx",
    changed: true,
    code: `import { Reveal } from "@/components/reveal";

export function Hero() {
  return (
    <section className="px-6 pt-36 lg:px-10 lg:pt-40">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-baseline justify-between border-t border-ink/15 pt-4">
          <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
            Independent architecture studio — Oslo, NO
          </p>
          <p className="hidden text-[11px] uppercase tracking-[0.16em] text-muted sm:block">
            Est. 2016 · 59°54′N 10°45′E
          </p>
        </div>

        <div className="mt-11 grid items-end gap-10 lg:grid-cols-[1fr_auto]">
          <Reveal>
            <h1 className="font-serif text-[clamp(66px,11.5vw,174px)] leading-[0.82] tracking-[-0.035em]">
              Spaces that
              <br />
              <em className="text-rust">breathe.</em>
            </h1>
          </Reveal>
          <Reveal delay={0.15} className="max-w-[250px] pb-3">
            <p className="text-[13px] leading-relaxed text-muted">
              <strong className="mb-2 block font-medium text-ink">
                Buildings for slower living.
              </strong>
              We design quiet, durable spaces that belong to their
              landscape — from coastal cabins to city courtyards.
            </p>
          </Reveal>
        </div>

        <Reveal delay={0.25} className="relative mt-11">
          <div className="relative min-h-[340px] overflow-hidden bg-sand lg:h-[min(62vh,560px)]">
            <div className="absolute bottom-0 left-[9%] h-[88%] w-[47%] bg-[linear-gradient(100deg,#e8d9c1,#d6c3a6_70%,#c3ad8d)] shadow-[40px_0_80px_rgba(54,42,30,0.18)]" />
            <div className="absolute bottom-0 left-[20%] h-[70%] w-[25%] rounded-t-[200px] bg-[linear-gradient(180deg,#4f4538,#2b2620_55%,#1b1814)]" />
            <div className="absolute bottom-0 right-[23%] h-[80%] w-[5.5%] bg-[linear-gradient(90deg,#b5a086,#d7c7ae_40%,#9d8870)]" />
            <div className="absolute inset-x-0 bottom-0 h-[16%] bg-[linear-gradient(180deg,#a28b70,#73604b)]" />
          </div>
          <div className="absolute inset-x-6 bottom-5 flex items-end justify-between text-[10px] uppercase tracking-[0.14em] text-paper">
            <span>Villa Sæter — Nesodden, 2025</span>
            <span className="hidden sm:block">Ground floor · Morning light</span>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
`,
  },
  {
    path: "components/work-grid.tsx",
    language: "tsx",
    code: `import { projects } from "@/lib/content";

export function WorkGrid() {
  return (
    <section id="work" className="px-6 py-28 lg:px-10">
      <div className="mx-auto max-w-[1400px]">
        <div className="flex items-end justify-between border-b border-ink/15 pb-6">
          <h2 className="font-serif text-[clamp(42px,6vw,74px)] leading-[0.9] tracking-[-0.03em]">
            Selected work
          </h2>
          <p className="text-[11px] uppercase tracking-[0.14em] text-muted">
            2021 — 2026 / Four of fourteen
          </p>
        </div>

        <div className="mt-11 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => (
            <a key={project.slug} href="#contact" className="group block">
              <div className="relative aspect-[4/4.7] overflow-hidden bg-sand">
                <div
                  className="absolute inset-0 transition-transform duration-1000 group-hover:scale-[1.045]"
                  style={{ background: project.gradient }}
                />
              </div>
              <div className="flex items-baseline justify-between border-b border-ink/15 py-4">
                <h3 className="font-serif text-2xl">{project.name}</h3>
                <span className="text-[10px] uppercase tracking-[0.12em] text-muted">
                  {project.category} — {project.year}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
`,
  },
  {
    path: "components/reveal.tsx",
    language: "tsx",
    code: `"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const reduce = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.9, delay, ease: [0.2, 0.7, 0.2, 1] }}
    >
      {children}
    </motion.div>
  );
}
`,
  },
  {
    path: "lib/content.ts",
    language: "ts",
    code: `export interface Work {
  slug: string;
  name: string;
  category: string;
  year: string;
  gradient: string;
}

export const projects: Work[] = [
  {
    slug: "villa-saeter",
    name: "Villa Sæter",
    category: "Residential",
    year: "2025",
    gradient:
      "linear-gradient(175deg,#dfd3c0,#c9b99f 58%,#a48f74)",
  },
  {
    slug: "kinfolk-house",
    name: "Kinfolk House",
    category: "Hospitality",
    year: "2024",
    gradient:
      "linear-gradient(160deg,#b6a48b,#8b765d)",
  },
  {
    slug: "dune-chapel",
    name: "Dune Chapel",
    category: "Cultural",
    year: "2023",
    gradient:
      "linear-gradient(180deg,#e3d9c7,#c4b096 62%,#9b8367)",
  },
];

export const navLinks = [
  { href: "#work", label: "Work" },
  { href: "#studio", label: "Studio" },
  { href: "#journal", label: "Journal" },
  { href: "#contact", label: "Contact" },
];
`,
  },
  {
    path: "package.json",
    language: "json",
    code: `{
  "name": "norr-studio",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start"
  },
  "dependencies": {
    "framer-motion": "^12.23.0",
    "next": "15.5.29",
    "react": "19.3.1",
    "react-dom": "19.3.1"
  },
  "devDependencies": {
    "@types/node": "^22.15.0",
    "autoprefixer": "^10.4.21",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.17",
    "typescript": "^5.9.2"
  }
}
`,
  },
  {
    path: "README.md",
    language: "md",
    code: `# Norr Studio

Generated with NEXORA AI from the prompt:

> A minimal editorial portfolio for a Scandinavian architecture
> studio. Warm paper tones, oversized serif type, slow reveals.

## Stack

- Next.js 15 · App Router
- TypeScript
- Tailwind CSS
- Framer Motion

## Run locally

npm install
npm run dev

## Structure

app/page.tsx          Home / work index
components/hero.tsx   Hero + architectural artwork
components/work-grid  Selected projects
lib/content.ts        Editable content
public/               Static assets

This is the static Norr Studio sample. It is not an AI build and it is
read-only in the builder. Start a new project with a free provider to
generate and edit real code; export any project as a ZIP.
`,
  },
];

export const SAMPLE_FILE_PATHS = SAMPLE_PROJECT_FILES.map((file) => file.path);
