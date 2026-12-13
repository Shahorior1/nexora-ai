import { AI_LIMITS, FREE_MODELS, PROVIDER_INFO, type ProviderId } from "./catalog";
import { AiError, type ProviderModel, type ProviderRuntime } from "./errors";

/**
 * Server-only provider registry. Keys are read from process.env at request
 * time and never serialized to the browser. Every model is allowlisted; the
 * client cannot request a model outside these lists.
 */

export const GEMINI_MODELS: ProviderModel[] = [
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    context: "1M",
    note: "Free tier · recommended",
  },
  {
    id: "gemini-2.5-flash-lite",
    name: "Gemini 2.5 Flash-Lite",
    context: "1M",
    note: "Free tier · fastest",
  },
];

export const GROQ_MODELS: ProviderModel[] = [
  { id: "openai/gpt-oss-120b", name: "GPT-OSS 120B", context: "131K", note: "Free plan" },
  { id: "openai/gpt-oss-20b", name: "GPT-OSS 20B", context: "131K", note: "Free plan" },
];

const OLLAMA_DEFAULT_BASE = "http://127.0.0.1:11434";
const AGENTROUTER_DEFAULT_BASE = "https://agentrouter.org/v1";
const POLLINATIONS_DEFAULT_MODEL = "openai-fast";
const POLLINATIONS_ENDPOINT = "https://text.pollinations.ai/openai";

const MODEL_ID_RE = /^[a-zA-Z0-9][a-zA-Z0-9._:/-]{0,140}$/;

function env(name: string) {
  const value = process.env[name];
  return value && value.trim() ? value.trim() : undefined;
}

/** Keyless anonymous tier; can be disabled with POLLINATIONS_ENABLED=0. */
function pollinationsEnabled() {
  const flag = env("POLLINATIONS_ENABLED")?.toLowerCase();
  return flag !== "0" && flag !== "false" && flag !== "off";
}

function pollinationsModel() {
  return env("POLLINATIONS_MODEL") ?? POLLINATIONS_DEFAULT_MODEL;
}

export function getOllamaBase() {
  const raw = env("OLLAMA_BASE_URL") ?? OLLAMA_DEFAULT_BASE;
  try {
    const url = new URL(raw);
    if (!["http:", "https:"].includes(url.protocol)) throw new Error();
    if (url.username || url.password) throw new Error();
    return url.toString().replace(/\/$/, "");
  } catch {
    return OLLAMA_DEFAULT_BASE;
  }
}

export function getAgentRouterBase() {
  const raw = env("AGENTROUTER_BASE_URL") ?? AGENTROUTER_DEFAULT_BASE;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" && url.hostname !== "localhost") throw new Error();
    return url.toString().replace(/\/$/, "");
  } catch {
    return AGENTROUTER_DEFAULT_BASE;
  }
}

async function fetchOllamaModels(timeoutMs = 1500): Promise<ProviderModel[] | null> {
  const base = getOllamaBase();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(`${base}/api/tags`, {
      signal: controller.signal,
      cache: "no-store",
    });
    if (!response.ok) return null;
    const payload = (await response.json()) as {
      models?: Array<{ name?: string; model?: string; details?: { parameter_size?: string } }>;
    };
    const models = (payload.models ?? [])
      .map((entry) => entry.name ?? entry.model)
      .filter((name): name is string => Boolean(name))
      .map((name) => ({
        id: name,
        name,
        context: entryContext(name, payload.models),
        note: "Installed locally",
      }));
    return models.length > 0 ? models : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function entryContext(
  name: string,
  models?: Array<{ name?: string; model?: string; details?: { parameter_size?: string } }>,
) {
  const match = models?.find((entry) => (entry.name ?? entry.model) === name);
  return match?.details?.parameter_size ? match.details.parameter_size : "local";
}

function ollamaModelAllowlist(models: ProviderModel[]) {
  const preferred = env("OLLAMA_MODEL");
  if (preferred) {
    const found = models.find((model) => model.id === preferred);
    if (found) return models;
    return [{ id: preferred, name: preferred, context: "local", note: "From OLLAMA_MODEL" }, ...models];
  }
  return models;
}

export async function getRuntimeStatus(): Promise<ProviderRuntime[]> {
  const geminiKey = env("GEMINI_API_KEY");
  const groqKey = env("GROQ_API_KEY");
  const openRouterKey = env("OPENROUTER_API_KEY");
  const agentRouterKey = env("AGENTROUTER_API_KEY");
  const agentRouterModel = env("AGENTROUTER_MODEL");
  const openRouterEnvModel = env("OPENROUTER_MODEL");

  const openRouterModel =
    openRouterEnvModel && openRouterEnvModel.endsWith(":free")
      ? openRouterEnvModel
      : "openrouter/free";

  const ollamaModels = await fetchOllamaModels();
  const ollamaReady = Boolean(ollamaModels && ollamaModels.length > 0);
  const ollamaAllowed = ollamaModels ? ollamaModelAllowlist(ollamaModels) : [];
  const pollinationsReady = pollinationsEnabled();
  const pollinationsAllowed = pollinationsModel();

  return [
    {
      id: "pollinations",
      ready: pollinationsReady,
      status: pollinationsReady ? "ready" : "offline",
      message: pollinationsReady ? undefined : "Disabled with POLLINATIONS_ENABLED=0",
      models: [
        {
          id: pollinationsAllowed,
          name: pollinationsAllowed === POLLINATIONS_DEFAULT_MODEL ? "Pollinations Free" : pollinationsAllowed,
          context: "varies",
          note: "Anonymous · no key",
        },
      ],
      baseUrl: "https://text.pollinations.ai",
    },
    {
      id: "gemini",
      ready: Boolean(geminiKey),
      status: geminiKey ? "ready" : "needs-key",
      message: geminiKey ? undefined : "Add GEMINI_API_KEY to .env.local",
      models: GEMINI_MODELS,
    },
    {
      id: "groq",
      ready: Boolean(groqKey),
      status: groqKey ? "ready" : "needs-key",
      message: groqKey ? undefined : "Add GROQ_API_KEY to .env.local",
      models: GROQ_MODELS,
    },
    {
      id: "openrouter",
      ready: Boolean(openRouterKey),
      status: openRouterKey ? "ready" : "needs-key",
      message: openRouterKey ? undefined : "Add OPENROUTER_API_KEY to .env.local",
      models: [
        {
          id: openRouterModel,
          name: openRouterModel === "openrouter/free" ? "Free Models Router" : openRouterModel,
          context: "varies",
          note: "Free variants only",
        },
      ],
    },
    {
      id: "agentrouter",
      ready: Boolean(agentRouterKey && agentRouterModel),
      status: !agentRouterKey ? "needs-key" : !agentRouterModel ? "needs-model" : "ready",
      message: !agentRouterKey
        ? "Add AGENTROUTER_API_KEY (promo credits only)"
        : !agentRouterModel
          ? "Set AGENTROUTER_MODEL to a model shown in your AgentRouter console"
          : undefined,
      models: agentRouterModel
        ? [{ id: agentRouterModel, name: agentRouterModel, context: "varies", note: "Promo credits" }]
        : [],
      baseUrl: getAgentRouterBase(),
    },
    {
      id: "ollama",
      ready: ollamaReady,
      status: ollamaReady ? "ready" : "unreachable",
      message: ollamaReady
        ? undefined
        : `Ollama was not found at ${getOllamaBase()}. Run "ollama serve".`,
      models: ollamaAllowed,
      baseUrl: getOllamaBase(),
    },
  ];
}

export function providerInfo(id: ProviderId) {
  return PROVIDER_INFO[id];
}

export interface ResolvedCall {
  provider: ProviderId;
  model: string;
  kind: "gemini" | "openai";
  endpoint: string;
  apiKey?: string;
  maxOutputTokens: number;
  headers: Record<string, string>;
}

function assertModelId(model: string) {
  if (!MODEL_ID_RE.test(model)) {
    throw new AiError("invalid_request", "That model id is not valid.", 400);
  }
}

/**
 * Resolve a provider + model to an invocation. Throws if the pair is not in the
 * free allowlist. There is deliberately no fallback to another provider/model.
 */
export async function resolveCall(
  providerId: ProviderId,
  model: string,
): Promise<ResolvedCall> {
  assertModelId(model);

  if (providerId === "pollinations") {
    if (!pollinationsEnabled()) {
      throw new AiError(
        "not_configured",
        "Pollinations is disabled. Remove POLLINATIONS_ENABLED=0 or configure another free provider.",
        409,
      );
    }
    const allowed = pollinationsModel();
    if (model !== allowed) {
      throw new AiError(
        "model_not_allowed",
        `Only the verified free Pollinations model "${allowed}" is enabled.`,
        400,
      );
    }
    return {
      provider: "pollinations",
      model,
      kind: "openai",
      endpoint: POLLINATIONS_ENDPOINT,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      headers: { "Content-Type": "application/json" },
    };
  }

  if (providerId === "gemini") {
    const key = env("GEMINI_API_KEY");
    if (!key) throw new AiError("not_configured", "Gemini is not configured.", 409);
    if (!GEMINI_MODELS.some((entry) => entry.id === model)) {
      throw new AiError(
        "model_not_allowed",
        "Only free-tier Gemini Flash models are enabled.",
        400,
      );
    }
    return {
      provider: "gemini",
      model,
      kind: "gemini",
      endpoint: `https://generativelanguage.googleapis.com/v1beta/models/${model}:streamGenerateContent?alt=sse`,
      apiKey: key,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      headers: { "x-goog-api-key": key, "Content-Type": "application/json" },
    };
  }

  if (providerId === "groq") {
    const key = env("GROQ_API_KEY");
    if (!key) throw new AiError("not_configured", "Groq is not configured.", 409);
    if (!GROQ_MODELS.some((entry) => entry.id === model)) {
      throw new AiError("model_not_allowed", "Only the free-plan Groq models are enabled.", 400);
    }
    return {
      provider: "groq",
      model,
      kind: "openai",
      endpoint: "https://api.groq.com/openai/v1/chat/completions",
      apiKey: key,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    };
  }

  if (providerId === "openrouter") {
    const key = env("OPENROUTER_API_KEY");
    if (!key) throw new AiError("not_configured", "OpenRouter is not configured.", 409);
    const allowed =
      model === "openrouter/free" || model.endsWith(":free");
    if (!allowed) {
      throw new AiError(
        "model_not_allowed",
        "Only the free router or model IDs ending in :free are allowed.",
        400,
      );
    }
    const envModel = env("OPENROUTER_MODEL");
    const onlyModel = envModel && envModel.endsWith(":free") ? envModel : null;
    if (onlyModel && model !== onlyModel) {
      throw new AiError("model_not_allowed", "That OpenRouter model is not enabled.", 400);
    }
    if (!onlyModel && model !== "openrouter/free") {
      throw new AiError("model_not_allowed", "Set OPENROUTER_MODEL to enable a specific :free model.", 400);
    }
    return {
      provider: "openrouter",
      model,
      kind: "openai",
      endpoint: "https://openrouter.ai/api/v1/chat/completions",
      apiKey: key,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "http://localhost:3000",
        "X-Title": "NEXORA AI",
      },
    };
  }

  if (providerId === "agentrouter") {
    const key = env("AGENTROUTER_API_KEY");
    const configuredModel = env("AGENTROUTER_MODEL");
    if (!key) throw new AiError("not_configured", "AgentRouter is not configured.", 409);
    if (!configuredModel) {
      throw new AiError("not_configured", "Set AGENTROUTER_MODEL first.", 409);
    }
    if (model !== configuredModel) {
      throw new AiError("model_not_allowed", "That AgentRouter model is not enabled.", 400);
    }
    return {
      provider: "agentrouter",
      model,
      kind: "openai",
      endpoint: `${getAgentRouterBase()}/chat/completions`,
      apiKey: key,
      maxOutputTokens: AI_LIMITS.maxOutputTokens,
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    };
  }

  // Ollama
  const installed = await fetchOllamaModels();
  if (!installed) {
    throw new AiError(
      "provider_unreachable",
      `Ollama is not reachable at ${getOllamaBase()}. Start it with "ollama serve".`,
      503,
    );
  }
  const allowed = ollamaModelAllowlist(installed);
  if (!allowed.some((entry) => entry.id === model)) {
    throw new AiError(
      "model_not_allowed",
      `Model "${model}" is not installed in Ollama. Run "ollama pull ${model}".`,
      400,
    );
  }
  return {
    provider: "ollama",
    model,
    kind: "openai",
    endpoint: `${getOllamaBase()}/v1/chat/completions`,
    maxOutputTokens: AI_LIMITS.maxOutputTokens,
    headers: { "Content-Type": "application/json" },
  };
}

export function defaultModelKey(status: ProviderRuntime[]) {
  const ready = status.filter((entry) => entry.ready && entry.models.length > 0);
  const order: ProviderId[] = ["gemini", "pollinations", "groq", "openrouter", "ollama", "agentrouter"];
  for (const id of order) {
    const provider = ready.find((entry) => entry.id === id);
    if (!provider) continue;
    const model = provider.models[0];
    return { provider: id, model: model.id, key: `${id}:${model.id}` };
  }
  return null;
}

export function staticCatalogDefaults() {
  return FREE_MODELS.map((model) => ({
    key: model.key,
    provider: model.provider,
    model: model.id,
    name: model.name,
    recommended: Boolean(model.recommended),
  }));
}
