# NEXORA AI

An AI website builder with a point of view — inspired by the craft of Lovable,
Bolt and v0, with an original editorial design language.

**Phase 2 (this repo):** real website generation and editing through verified
free AI providers, live sandboxed preview, editable code, local-first project
storage and real ZIP export. **Total budget: $0.** No paid API, no card, no
billing code and no automatic upgrade path.

```bash
npm install
cp .env.example .env.local   # optional: Pollinations works with no key
npm run dev
```

→ http://localhost:3000

## What is real

| Area | Behaviour |
| --- | --- |
| AI generation | Real streaming requests to Pollinations (keyless), Gemini, Groq, OpenRouter free models or local Ollama |
| AI edits | The project files are sent back to the provider; only changed files are merged |
| Staged builds | Compact providers build one complete file per call; larger briefs add pages incrementally |
| Incomplete output | Truncated or unfinished files are rejected — nothing partial is ever saved |
| Live preview | Generated HTML/CSS/JS inlined into a sandboxed iframe — no build step |
| Code panel | Real generated files, editable and saved to browser storage |
| Project storage | `localStorage` (`nexora.projects.v1`), max 12 projects |
| ZIP export | Real archive of the actual project files (JSZip, client-side) |
| Cancel / errors | AbortController cancel, typed errors, quota limits surfaced honestly |
| Deploy | Not wired. The dialog explains the free static-host route and sends nothing |

The Norr Studio project is a **static sample**, clearly labelled. It never
pretends to be an AI build, and edits to it are refused with an explanation.

## Free AI providers

Every provider below is usable without payment. Keys are read server-side only
and never sent to the browser.

| Provider | Models | Free access | Notes |
| --- | --- | --- | --- |
| **Pollinations** | `openai-fast` | Anonymous, keyless | Default. No signup/card. Public relay; do not send private data. ~4.6k-char completion cap handled by staged builds |
| **Google Gemini** | `gemini-2.5-flash`, `gemini-2.5-flash-lite` | AI Studio free tier | RPM/RPD vary by project; daily reset midnight Pacific |
| **Groq** | `openai/gpt-oss-120b`, `openai/gpt-oss-20b` | Free plan | 30 RPM / 1,000 RPD / 8K TPM / 200K TPD (changes 14 Dec 2026) |
| **OpenRouter** | `openrouter/free` or `:free` models | Free variants | 20 req/min, 50 req/day without buying credits |
| **Ollama** | any installed code model | Local hardware | No quota; localhost only, not on serverless hosts |
| **AgentRouter** | explicit `AGENTROUTER_MODEL` | Existing promo credits | No top-ups, so no automatic charge; community relay — no private data |

Design rules enforced in code:

- Only allowlisted provider/model pairs can be requested.
- Pollinations is the keyless default (`POLLINATIONS_ENABLED=0` turns it off).
- Compact providers get a smaller prompt, raw `<file>` output and one complete
  file per provider call; extra pages are generated one at a time.
- Every generated file is checked for completeness (`</html>`, balanced CSS)
  before it is merged, so truncated output is never applied.
- Free limits (429) and exhausted promo credits (402) **stop** generation.
- There is no fallback to another provider, model or paid tier.
- Provider keys never leave the server; `/api/providers` returns readiness and
  model names only.

## Environment

Copy `.env.example` to `.env.local`. No key is needed for Pollinations; add one
of the keyed free providers only if you want them.

```bash
# Keyless default (no account, card or billing)
POLLINATIONS_ENABLED=1
POLLINATIONS_MODEL=openai-fast

# Free AI (optional)
GEMINI_API_KEY=
GROQ_API_KEY=
OPENROUTER_API_KEY=
OPENROUTER_MODEL=openrouter/free

# Optional promo credits (never auto-charged)
AGENTROUTER_BASE_URL=https://agentrouter.org/v1
AGENTROUTER_API_KEY=
AGENTROUTER_MODEL=

# Optional local models
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=

# Supabase Free Tier (prepared, not required yet)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

No key is required to browse the landing page, dashboard, sample project, build
a first site or export a ZIP.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS** with CSS-variable design tokens (dark + light)
- **Framer Motion** for reveals, layout and loading sequences
- **Lucide** icons
- **Geist Sans / Geist Mono** + **Instrument Serif**
- **JSZip** for client-side project export
- **Supabase** clients + SQL schema prepared (not connected)

## Structure

```
app/
  page.tsx                    Landing page
  dashboard/                  Studio, projects, templates
  builder/[id]/page.tsx       AI builder workspace
  api/providers/route.ts      Provider readiness (no secrets)
  api/generate/route.ts       Streaming generation/edit endpoint
components/
  landing/                    Nav, hero, prompt composer, sections
  dashboard/                  Shell, local projects, cards, dialogs
  builder/                    Chat, preview, code editor, provider setup
lib/
  ai/catalog.ts               Client-safe providers, free models, limits
  ai/providers.server.ts      Server-only env + model allowlists
  ai/stream.ts                SSE parsing for Gemini/OpenAI formats
  ai/prompt.ts                Output contract, edit context, parser
  ai/files.ts                 Sanitisation, merge, preview inlining
  ai/client.ts                Browser NDJSON stream client
  ai/errors.ts                Typed error codes
  projects-store.ts           localStorage project CRUD
  sample-site.ts              Real static sample (rendered in iframe)
  data.ts                     Templates, prompt ideas, sample project metadata
supabase/schema.sql           Free-tier schema + RLS, prepared for later
PROGRESS.md                   Completed / pending feature log
```

## How generation works

1. The composer routes to `/builder/[new-id]?prompt=…&provider=…&model=…&fresh=1`.
2. The builder calls `/api/generate` with a strict `mode`, prompt, provider and model.
3. The server resolves an allowlisted free pair and plans the build. Compact
   providers (Pollinations) build a finished home page first, then one extra
   page per call; larger providers return the whole site in one call.
4. The server streams NDJSON back (`meta`, `stage`, `delta`, `done`, `error`).
5. Models return `<summary>` plus `<files>` — either a JSON array or raw
   `<file path="…">…</file>` blocks. Both are parsed; the prompt contract for
   compact providers uses raw blocks because they avoid JSON escaping overhead.
6. Files are path-validated, size-capped, checked for completeness, stripped of
   remote scripts and only then merged. The preview inlines local CSS/JS for the
   sandboxed iframe.
7. Edits send the current source, merge only complete changed files and bump the
   version. A truncated edit is rejected and nothing is saved.

Guardrails: 2,000-char prompts (1,200 for edits), 8 files, 40k chars per file,
60k total, 12k edit context, 4,096 output tokens (8,192 for Gemini), 8
requests/minute per browser. Pollinations is capped at a single finished file
under ~2.4k characters per call by its anonymous relay.

## Free-tier limits, honestly

- Quotas are shared and reset on the provider's schedule; they are not credits
  owned by NEXORA.
- Free-tier prompts may be used by the provider to improve its products.
- Pollinations' anonymous relay truncates long completions (~4.6k characters).
  NEXORA therefore asks for one small, finished file per call and rejects any
  response that stops before `</html>`. A multi-page brief uses several calls.
- Groq's free plan is tight (8K tokens/minute today); a very large build may need
  one retry after the window resets.
- OpenRouter's 50/day free cap applies without a one-time credit purchase; this
  build never buys credits.
- Ollama needs to run beside the app and does not work on serverless hosting.
- When a limit is hit, generation stops and the UI says so. Nothing is charged.

## Deployment

Live on Vercel Hobby (free, personal): **https://nexora-ai-six-ebon-73.vercel.app**
Source on GitHub: **https://github.com/Shahorior1/nexora-ai** (`main` is connected to the existing Vercel project for automatic production deployments).

The deployment needs **no environment variables** — Pollinations is keyless.
Functions run in the Node.js runtime; streaming generation, staged multi-page
builds and `/api/providers` were verified against the production URL. Local
storage, live preview, editing and ZIP export are unchanged and client-side.

```bash
npx vercel deploy --prod
```

The app runs locally and on any Node host. Generated sites are plain
HTML/CSS/JS: open `index.html` or upload the ZIP to any free static host.

> Staged builds (Pollinations, multi-page briefs) make several provider calls and
> can take up to ~2 minutes. Serverless hosts with short function timeouts may
> need a higher limit; the build endpoint declares `maxDuration = 180`.

```bash
npm run typecheck
npm run build
npm start
```

> **Note:** stop the dev server before running `npm run build`. Both write to
> `.next`, and building while `next dev` is running corrupts the dev server's
> assets (unstyled page, missing chunks). If that happens: stop dev, delete
> `.next`, and run `npm run dev` again.

See `PROGRESS.md` for verification notes and remaining work.
