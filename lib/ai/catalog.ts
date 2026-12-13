/**
 * Client-safe AI catalog. No secrets, no server imports.
 * Free-tier facts verified 2026-12-13. Limits change; every UI surface links
 * to the provider's live limit page instead of hard-coding a promise.
 */

export type ProviderId =
  | "pollinations"
  | "gemini"
  | "groq"
  | "openrouter"
  | "agentrouter"
  | "ollama";

export type FreeKind = "free-tier" | "free-models" | "promo-credits" | "local";

export interface ProviderInfo {
  id: ProviderId;
  name: string;
  vendor: string;
  kind: FreeKind;
  freeLabel: string;
  description: string;
  requiresKey: boolean;
  localOnly?: boolean;
  envKeys: string[];
  docsUrl: string;
  limitsUrl: string;
  limits: string[];
  caveats: string[];
  verifiedOn: string;
}

export const PROVIDER_INFO: Record<ProviderId, ProviderInfo> = {
  pollinations: {
    id: "pollinations",
    name: "Pollinations",
    vendor: "Pollinations.AI",
    kind: "free-tier",
    freeLabel: "No key · anonymous",
    description:
      "Keyless, open-source free relay with an OpenAI-compatible endpoint. Works out of the box with no account, card or billing.",
    requiresKey: false,
    envKeys: ["POLLINATIONS_MODEL"],
    docsUrl: "https://github.com/pollinations/pollinations",
    limitsUrl: "https://github.com/pollinations/pollinations/blob/master/APIDOCS.md",
    limits: [
      "Anonymous free tier — no API key, account or card",
      "Rate-limited and occasionally queued; availability can change",
      "Current anonymous model: openai-fast",
      "No paid tier or automatic upgrade is configured",
    ],
    caveats: [
      "Public relay: prompts leave this machine and are processed by a third party — do not send private data.",
      "If the relay is rate-limited, generation stops; nothing is charged.",
    ],
    verifiedOn: "2026-12-13",
  },
  gemini: {
    id: "gemini",
    name: "Google Gemini",
    vendor: "Google AI Studio",
    kind: "free-tier",
    freeLabel: "Free tier · no card",
    description:
      "Gemini Developer API free tier. Flash models are free of charge within per-project rate limits.",
    requiresKey: true,
    envKeys: ["GEMINI_API_KEY"],
    docsUrl: "https://ai.google.dev/gemini-api/docs",
    limitsUrl: "https://ai.google.dev/gemini-api/docs/rate-limits",
    limits: [
      "Free of charge for eligible Flash models",
      "RPM / TPM / RPD vary by model and project",
      "Daily quota resets at midnight Pacific",
      "Free-tier prompts may be used to improve Google products",
    ],
    caveats: [
      "Limits are per Google Cloud project, not per API key.",
      "Check your exact RPM/RPD in AI Studio before large runs.",
    ],
    verifiedOn: "2026-12-13",
  },
  groq: {
    id: "groq",
    name: "Groq",
    vendor: "GroqCloud",
    kind: "free-tier",
    freeLabel: "Free plan · no card",
    description:
      "OpenAI-compatible free plan for GPT-OSS models. No credit card required for the free plan.",
    requiresKey: true,
    envKeys: ["GROQ_API_KEY"],
    docsUrl: "https://console.groq.com/docs/openai",
    limitsUrl: "https://console.groq.com/docs/rate-limits",
    limits: [
      "Free plan: 30 RPM / 1,000 RPD / 8K TPM / 200K TPD per org (before 14 Dec 2026)",
      "Groq announced a free-tier change effective 14 Dec 2026: 10 RPM / 100 RPD",
      "Limits are organization-wide; extra keys add nothing",
      "429 responses include Retry-After",
    ],
    caveats: [
      "8K tokens per minute is tight: a full 3-file build may need one retry later.",
      "We never retry onto a paid plan.",
    ],
    verifiedOn: "2026-12-13",
  },
  openrouter: {
    id: "openrouter",
    name: "OpenRouter",
    vendor: "OpenRouter",
    kind: "free-models",
    freeLabel: "Free variants only",
    description:
      "Uses the Free Models Router or model IDs ending in :free. Zero-cost tokens within the daily free cap.",
    requiresKey: true,
    envKeys: ["OPENROUTER_API_KEY", "OPENROUTER_MODEL"],
    docsUrl: "https://openrouter.ai/docs/guides/routing/routers/free-router",
    limitsUrl: "https://openrouter.ai/docs/api-reference/limits",
    limits: [
      "Free variants: 20 requests/min, 50 requests/day (under 10 credits purchased)",
      "1,000/day only after a one-time 10-credit purchase — not used here",
      "Failed attempts count toward the daily free cap",
      "No paid fallbacks are configured",
    ],
    caveats: [
      "Free model availability can change without notice.",
      "A negative balance can block even free models.",
    ],
    verifiedOn: "2026-12-13",
  },
  agentrouter: {
    id: "agentrouter",
    name: "AgentRouter",
    vendor: "AgentRouter",
    kind: "promo-credits",
    freeLabel: "Promotional credits",
    description:
      "Optional. Works only with existing promotional credits; AgentRouter does not sell top-ups, so no automatic charge is possible.",
    requiresKey: true,
    envKeys: ["AGENTROUTER_API_KEY", "AGENTROUTER_MODEL"],
    docsUrl: "https://agentrouter.org",
    limitsUrl: "https://agentrouter.org",
    limits: [
      "Promotional credits via GitHub/LinuxDO sign-in + daily check-in",
      "No card, no top-ups — credits cannot be purchased",
      "Claude/GPT capacity is released in limited daily batches",
      "When credits or quota run out, requests fail (402/429) and we stop",
    ],
    caveats: [
      "Community-run relay: do not send private data.",
      "Model IDs change with capacity — set AGENTROUTER_MODEL explicitly.",
      "Never falls back to another model automatically.",
    ],
    verifiedOn: "2026-12-13",
  },
  ollama: {
    id: "ollama",
    name: "Ollama",
    vendor: "Local",
    kind: "local",
    freeLabel: "Local · unlimited",
    description:
      "Runs open models on your own machine through Ollama's OpenAI-compatible API. No account, no quota.",
    requiresKey: false,
    localOnly: true,
    envKeys: ["OLLAMA_BASE_URL", "OLLAMA_MODEL"],
    docsUrl: "https://docs.ollama.com/api/openai-compatibility",
    limitsUrl: "https://docs.ollama.com/api/openai-compatibility",
    limits: [
      "No API cost and no request quota",
      "Speed and context depend on your hardware",
      "Must run alongside the app (localhost)",
      "Installed models are discovered from /api/tags",
    ],
    caveats: [
      "Unavailable on serverless hosting because localhost is not your machine.",
      "Use a code-capable model such as qwen2.5-coder or deepseek-coder.",
    ],
    verifiedOn: "2026-12-13",
  },
};

export interface CatalogModel {
  /** Stable UI key: provider:model */
  key: string;
  provider: ProviderId;
  id: string;
  name: string;
  vendor: string;
  description: string;
  speed: "Fast" | "Balanced" | "Deep";
  context: string;
  recommended?: boolean;
  kind: FreeKind;
  note?: string;
}

/** Static catalog used on marketing + as defaults. Dynamic models come from /api/providers. */
export const FREE_MODELS: CatalogModel[] = [
  {
    key: "pollinations:openai-fast",
    provider: "pollinations",
    id: "openai-fast",
    name: "Pollinations Free",
    vendor: "Pollinations.AI",
    description:
      "Keyless free model that works immediately — no account, card or setup.",
    speed: "Balanced",
    context: "varies",
    recommended: true,
    kind: "free-tier",
    note: "Anonymous tier",
  },
  {
    key: "gemini:gemini-2.5-flash",
    provider: "gemini",
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    vendor: "Google",
    description:
      "Best free-tier balance of design taste and speed for full-site builds.",
    speed: "Balanced",
    context: "1M",
    kind: "free-tier",
  },
  {
    key: "gemini:gemini-2.5-flash-lite",
    provider: "gemini",
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    vendor: "Google",
    description: "Cheapest/fastest free Gemini route for small edits.",
    speed: "Fast",
    context: "1M",
    kind: "free-tier",
  },
  {
    key: "groq:openai/gpt-oss-120b",
    provider: "groq",
    id: "openai/gpt-oss-120b",
    name: "GPT-OSS 120B",
    vendor: "Groq",
    description: "Strong open model on Groq's free plan. Fast streaming.",
    speed: "Deep",
    context: "131K",
    kind: "free-tier",
  },
  {
    key: "groq:openai/gpt-oss-20b",
    provider: "groq",
    id: "openai/gpt-oss-20b",
    name: "GPT-OSS 20B",
    vendor: "Groq",
    description: "Smaller Groq model for quick iterations within 8K TPM.",
    speed: "Fast",
    context: "131K",
    kind: "free-tier",
  },
  {
    key: "openrouter:openrouter/free",
    provider: "openrouter",
    id: "openrouter/free",
    name: "Free Models Router",
    vendor: "OpenRouter",
    description:
      "Routes only to :free models. 50 requests/day without buying credits.",
    speed: "Balanced",
    context: "varies",
    kind: "free-models",
  },
  {
    key: "ollama:local",
    provider: "ollama",
    id: "local",
    name: "Ollama (local)",
    vendor: "Your machine",
    description: "Unlimited local generation with an installed code model.",
    speed: "Balanced",
    context: "hardware",
    kind: "local",
  },
];

export const DEFAULT_FREE_MODEL = FREE_MODELS[0];

export const FREE_KIND_LABEL: Record<FreeKind, string> = {
  "free-tier": "free tier",
  "free-models": "free models",
  "promo-credits": "promo credits",
  local: "local",
};

export function findCatalogModel(key: string | undefined | null) {
  return FREE_MODELS.find((model) => model.key === key);
}

export function parseModelKey(key: string | undefined | null) {
  if (!key) return null;
  const index = key.indexOf(":");
  if (index < 1) return null;
  return { provider: key.slice(0, index), model: key.slice(index + 1) };
}

/**
 * Conservative guardrails shared by client + server. Tuned so a full
 * generation fits inside Groq's free 8K tokens/minute envelope.
 * Characters are a rough proxy: ~4 chars per token.
 */
export const AI_LIMITS = {
  maxPromptChars: 2000,
  maxEditPromptChars: 1200,
  maxFiles: 8,
  maxFileChars: 40000,
  maxTotalChars: 60000,
  maxContextChars: 12000,
  maxOutputTokens: 4096,
  maxOutputChars: 24000,
  /** Best-effort in-memory request throttle to protect free quotas. */
  requestsPerMinute: 8,
} as const;

/**
 * Per-provider output envelope. Free tiers differ wildly: Gemini can return a
 * full multi-file site in one answer, while Pollinations' anonymous relay cuts
 * a completion at roughly 4.6k characters no matter what `max_tokens` asks for.
 * The builder uses `compact` providers in staged, single-file passes so a site
 * is always complete before anything is saved.
 */
export interface OutputProfile {
  /** Requested completion cap for a single provider call. */
  maxOutputTokens: number;
  /** True when the provider must be driven in small, single-file stages. */
  compact: boolean;
  /** Target raw characters for the whole response of one call. */
  callChars: number;
  /** Safe size for one generated file in a compact call. */
  fileChars: number;
  /** Extra pages generated after a complete home page, one per call. */
  extraPages: number;
}

export const PROVIDER_OUTPUT: Record<ProviderId, OutputProfile> = {
  pollinations: {
    maxOutputTokens: 4096,
    compact: true,
    callChars: 4400,
    fileChars: 3200,
    extraPages: 2,
  },
  gemini: {
    maxOutputTokens: 8192,
    compact: false,
    callChars: 24000,
    fileChars: 20000,
    extraPages: 0,
  },
  groq: {
    maxOutputTokens: 4096,
    compact: false,
    callChars: 12000,
    fileChars: 10000,
    extraPages: 0,
  },
  openrouter: {
    maxOutputTokens: 4096,
    compact: false,
    callChars: 12000,
    fileChars: 10000,
    extraPages: 0,
  },
  agentrouter: {
    maxOutputTokens: 4096,
    compact: false,
    callChars: 12000,
    fileChars: 10000,
    extraPages: 0,
  },
  ollama: {
    maxOutputTokens: 4096,
    compact: false,
    callChars: 24000,
    fileChars: 20000,
    extraPages: 0,
  },
};

export function outputProfileFor(provider: ProviderId): OutputProfile {
  return PROVIDER_OUTPUT[provider] ?? PROVIDER_OUTPUT.gemini;
}
