# NEXORA AI — Progress

> AI website builder. Zero-budget build: real free AI providers, real site
> generation/editing, live preview, code editing and ZIP export — with no card,
> no paid API and no automatic upgrade.

**Status:** Phase 2 complete · real generation + editing verified through the browser UI with the keyless Pollinations free tier · typecheck + production build passing
**Demo:** http://localhost:3000
**Stack:** Next.js 15 · TypeScript · Tailwind CSS · Framer Motion · Lucide
**Budget:** $0 — no purchase, subscription or billing integration exists

---

## Phase 2 — Completed

### Social link previews
- [x] 1200×630 premium OG image (`public/og-nexora.png`) with brand mark, dark
      background, purple glow, Geist + Instrument Serif and the required headline
      and subtitle
- [x] Root metadata: absolute `og:title`, `og:description`, `og:image`,
      `og:url`, `og:type`, `og:site_name`, locale and image dimensions
- [x] Twitter `summary_large_image` card with image and alt text
- [x] Canonical production URL; image served publicly with no authentication
- [x] Verified metadata and PNG (200, `image/png`, 1200×630) on production

### Mobile responsiveness
- [x] Removed the root overflow sources: unclipped decorative glows, implicit
      auto-sized grid columns and fixed-width dashboard tracks
- [x] Landing nav fits at 320px (compact “Build” label, 36px targets) and keeps
      its full-screen mobile menu with safe-area padding and `100dvh`
- [x] Hero uses a fluid `clamp()` scale; composer controls are 36px on mobile
      and wrap without clipping the model selector, attach or Build site button
- [x] Dashboard, project cards, templates, command palette and dialogs fit at
      320px; hover-only card actions are now visible/tappable on touch
- [x] Builder mobile layout uses accessible Chat / Preview / Code tabs
      (`aria-current`, 52px targets) with safe-area insets and `100dvh`
- [x] Preview chrome hides decorative controls on phones and uses 32px targets
- [x] Verified zero horizontal overflow on every route at 320, 360, 375, 390,
      414, 430, 440, 768, 1024, 1440 and 1920px
- [x] Mobile E2E at 390px: create (4s), follow-up edit (10s), preview, ZIP
      export and reload persistence all pass with no console errors

### Real AI generation
- [x] Provider architecture for Pollinations (keyless, default), Gemini, Groq,
      OpenRouter (free models only), AgentRouter promo credits (optional) and
      local Ollama
- [x] Server-only env reading; keys never reach the browser
- [x] Strict model allowlists (`lib/ai/providers.server.ts`)
- [x] Real SSE streaming for Gemini and OpenAI-compatible providers
- [x] NDJSON event stream (`meta` → `stage` → `delta` → `done` / `error`)
- [x] Prompt → complete static site (`index.html`, CSS, JS, extras)
- [x] Edit mode: existing source is sent back, only changed files merge
- [x] Output parser accepts tagged/fenced/map-shaped JSON **and** raw
      `<file path="…">…</file>` blocks
- [x] File path validation, remote-script stripping, size guardrails
- [x] Abort/cancel stops the provider request immediately
- [x] Typed errors: `not_configured`, `auth`, `free_limit`, `credits_exhausted`,
      `model_unavailable`, `context_too_large`, `invalid_output`, `provider_error`
- [x] No fallback to another provider/model/paid tier; 429/402 stop generation
- [x] Per-browser request throttle (8/min) to protect free quotas

### Provider-specific output limits + incremental builds
- [x] `PROVIDER_OUTPUT` profiles in `lib/ai/catalog.ts` (token cap, compact flag,
      response/file character budgets, extra-page allowance)
- [x] Pollinations runs compact: one complete, self-contained file per call,
      ~2.4k-character document budget, raw `<file>` output (no JSON escaping)
- [x] Larger briefs are built **incrementally**: a finished home page first, then
      one extra page per provider call (about/work/journal/shop/contact)
- [x] Extra pages reuse the approved home page as design context and can never
      overwrite `index.html`
- [x] `assertCompleteFiles` rejects unfinished HTML (missing `</html>`, `<body>`,
      content) and unbalanced CSS before merge — partial code is never applied
- [x] Truncation is detected from `finishReason: "length"` plus completeness
      checks, with an honest error and no saved files
- [x] Builder shows stage progress (“Work page · 2/3…”) while staged builds run

### Builder workspace
- [x] Provider/model picker fed by live runtime status (`/api/providers`)
- [x] Provider setup modal with env names, docs links, free limits and caveats;
      keyless providers show “no key required”
- [x] Free-tier notice bar with honest ready/missing state
- [x] Streaming assistant text (raw JSON never shown in chat)
- [x] Stop button, error cards with actionable hints, retry
- [x] Generated files render in the sandboxed live preview (CSS/JS inlined)
- [x] Desktop / tablet / mobile frames, fullscreen, reload
- [x] Real code explorer: arbitrary generated files, syntax-tinted viewer, copy
- [x] Editable files with save → preview refresh → local persistence
- [x] Real ZIP export of the actual project files
- [x] Empty states that never show sample content as generated output
- [x] Sample Norr Studio remains clearly labelled and read-only

### Local-first data
- [x] `localStorage` project store (`nexora.projects.v1`, max 12 projects)
- [x] Saved prompt, provider, model, files, chat history, version, timestamps
- [x] Dashboard lists real local projects with duplicate/delete
- [x] Projects page: search, source filter, sort, grid/list, delete confirmation
- [x] Dashboard stats reflect local projects/files and live provider readiness
- [x] Stack status shows which free providers are ready
- [x] Supabase Free Tier schema refreshed (providers, kind, version, RLS) but not
      connected — local storage remains the source of truth

### Marketing honesty
- [x] Free model table (Pollinations / Gemini / Groq / OpenRouter / Ollama)
- [x] Composer selects real free catalog keys (`provider:model`)
- [x] Pollinations is the default keyless model and first in the picker
- [x] No “demo mode” or fake credit balance in the dashboard
- [x] Landing headline unchanged: “Imagine it. Build it. Launch it.”
- [x] Deploy dialog states that nothing is sent and no host is charged

### Verification
- [x] `npx tsc --noEmit` — clean
- [x] `npm run build` — clean (8 routes)
- [x] Browser QA at 1440px and 390px: landing, dashboard, projects, builder
- [x] **Browser end-to-end**: typed a brief on the landing page, clicked
      “Build site”, builder auto-built through Pollinations in ~12s; complete
      `index.html` (2,701 chars) saved and mounted in the live preview
- [x] Stale `provider=gemini&model=gemini-2.5-flash` projects and URLs are moved
      to `pollinations:openai-fast` on load and persisted
- [x] Provider-check failures show “Couldn’t check free providers” with a Retry
      action instead of a false “No free AI provider configured”
- [x] Stale model keys in the landing composer fall back to the Pollinations
      catalog entry, so the submitted provider always matches the UI
- [x] `GET /api/providers` → `pollinations ready=true`, `defaultKey=pollinations:openai-fast`,
      `configured=true`, no secrets
- [x] Invalid provider → `400 invalid_request`
- [x] Short prompt → `422 invalid_request`
- [x] Edit without files → `422 invalid_request`
- [x] **Live create** (Pollinations): finished `index.html`, 3,009 chars,
      `finish=stop`, one file saved — no truncation
- [x] **Live compact create**: 2,721-char document streamed in 9.9–11.7s and accepted
- [x] **Live edit**: footer year changed to 2027, complete 2,872-char `index.html`
      merged, other files untouched
- [x] **Live staged build**: home + work + about pages, 3 complete files in one
      request (117.6s), each ending in `</html>`
- [x] Truncated output path exercised before the fix: request completed with
      `invalid_output` and **no files saved** (guardrail proven)
- [x] Builder preview iframe mounts the generated `srcdoc` (2,591 chars) at
      1440px and 390px, under `allow-scripts allow-forms`, no horizontal overflow
- [x] Generated page opens standalone: title, `<h1>`, 3 articles, no overflow at
      1440px or 390px
- [x] **ZIP export**: `kiln-ceramics.zip` (3,394 bytes) downloaded and unzipped to
      `index.html` + `NEXORA-README.txt`
- [x] No app console errors during landing, dashboard or builder QA
- [x] **Deployed to Vercel Hobby (free)**: https://nexora-ai-six-ebon-73.vercel.app
      — production build ready, no environment variables needed
- [x] Deployed `/api/providers` → Pollinations ready; deployed streaming create,
      follow-up edit and staged 3-page build all returned complete files
- [x] Deployed browser E2E: landing → build → live preview (2,701-char srcdoc) →
      ZIP export downloaded (3,545 bytes); project survived reload
- [x] Responsive redeploy to the same URL: 5 routes × 11 viewports = 55 checks,
      zero horizontal overflow; deployed mobile E2E create/edit/ZIP all green
- [x] GitHub: https://github.com/Shahorior1/nexora-ai (`main`) — secret scan clean,
      `.env.example` only, Vercel Git integration connected for auto deployments

---

## Phase 1 — Preserved

- [x] Premium landing: animated hero, composer, product mock, bento, workflow,
      templates, model table, CTA, footer, mobile nav, dark + light
- [x] Dashboard shell: sidebar, top bar, breadcrumbs, command palette (`Ctrl/⌘K`)
- [x] Template library: categories, search, favorites, preview dialog
- [x] Builder: three-pane layout, sample live preview, device frames, fullscreen,
      deploy modal, share link, toasts, mobile Agent/Preview/Code nav
- [x] Design system: tokens, Geist + Instrument Serif, grain/aurora, reduced motion,
      focus rings, responsive 360px → ultrawide
- [x] White-page build/dev collision fixed; README documents the `.next` warning

---

## Demo vs. real

| Area | Behaviour | Status |
| --- | --- | --- |
| AI generation / edits | Real requests to Pollinations by default; keyed providers optional | **REAL (verified)** |
| Live preview | Generated HTML/CSS/JS in a sandboxed iframe | **REAL** |
| Code viewer/editor | Real files, editable, saved locally | **REAL** |
| Project storage | Browser `localStorage` (not server, not Supabase yet) | **REAL (local)** |
| ZIP export | Archive of actual project files | **REAL (verified)** |
| Norr Studio | Curated static sample, labelled; edits refused | **SAMPLE** |
| Auth | No login; local workspace only | **NOT WIRED** |
| Deploy | Modal only; no network request | **NOT WIRED** |
| Billing / credits | Intentionally absent — zero budget | **N/A** |
| Supabase | Clients + schema prepared, env unset | **PREPARED** |

---

## Known limitations

- Pollinations is a public relay: prompts leave the machine and may be processed
  by a third party. Do not send private data. It can be rate-limited or queued,
  and its anonymous tier truncates long completions — hence the compact,
  staged build path. `POLLINATIONS_ENABLED=0` turns it off.
- Compact builds are intentionally small (one finished home page plus up to two
  extra pages). Richer single-call output needs a keyed free provider (Gemini,
  Groq, OpenRouter) or local Ollama.
- Staged multi-page builds make several provider calls and can take ~2 minutes.
- Local storage is per browser and capped at 12 projects; clearing site data
  deletes them. ZIP export is the backup path.
- Free quotas are shared and reset on the provider's schedule.
- Ollama cannot be reached from a serverless deployment.
- AgentRouter is optional, promo-credit only, and requires an explicit model id.
- Deployment, auth, Supabase sync, image uploads and version history remain future
  work. No paid service is required for any current feature.

---

## Run

```bash
npm install
cp .env.example .env.local   # optional — Pollinations needs no key
npm run dev                  # http://localhost:3000
npm run typecheck
npm run build                # stop dev first (shared .next directory)
```

## Routes

| Route | Purpose |
| --- | --- |
| `/` | Landing page |
| `/dashboard` | Studio overview (local projects, providers) |
| `/dashboard/projects` | Local project management |
| `/dashboard/templates` | Template library |
| `/builder/[id]` | AI builder workspace |
| `/api/providers` | Free provider readiness (no secrets) |
| `/api/generate` | Streaming generation/edit endpoint |

## Final verification

- Typecheck: clean (`npx tsc --noEmit`).
- Build: clean (`npm run build`, all 8 routes generated).
- Live generation, staged generation, follow-up editing, sandboxed preview and
  ZIP export were exercised against the real Pollinations endpoint on 2026-12-13.
- Browser QA: landing, dashboard, projects and builder render at 1440px and
  390px; generated previews mount at both widths; no console errors.
- No key, card, subscription or paid model is required or configured anywhere.
