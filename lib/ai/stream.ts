import type { ChatMessage } from "@/lib/types";
import { AiError } from "./errors";

export interface TokenUsage {
  inputTokens: number;
  outputTokens: number;
}

export interface ProviderRequestBody {
  system: string;
  messages: ChatMessage[];
  model: string;
  maxOutputTokens: number;
}

/**
 * Build the exact request body for each wire format. Both Gemini and the
 * OpenAI-compatible providers stream Server-Sent Events.
 */
export function buildProviderBody(
  kind: "gemini" | "openai",
  input: ProviderRequestBody,
  options?: { includeUsage?: boolean },
): Record<string, unknown> {
  if (kind === "gemini") {
    return {
      systemInstruction: { parts: [{ text: input.system }] },
      contents: input.messages.map((message) => ({
        role: message.role === "assistant" ? "model" : "user",
        parts: [{ text: message.content }],
      })),
      generationConfig: {
        temperature: 0.7,
        topP: 0.95,
        maxOutputTokens: input.maxOutputTokens,
        candidateCount: 1,
        // Flash models default to dynamic thinking; turn it off so the free
        // output budget is spent on the site, not hidden reasoning tokens.
        thinkingConfig: { thinkingBudget: 0 },
      },
    };
  }

  const body: Record<string, unknown> = {
    model: input.model,
    messages: [
      { role: "system", content: input.system },
      ...input.messages.map((message) => ({
        role: message.role,
        content: message.content,
      })),
    ],
    stream: true,
    temperature: 0.65,
    max_tokens: input.maxOutputTokens,
  };
  if (options?.includeUsage !== false) {
    body.stream_options = { include_usage: true };
  }
  return body;
}

interface GeminiPayload {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string; thought?: boolean }> };
    finishReason?: string;
  }>;
  promptFeedback?: { blockReason?: string };
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number };
}

interface OpenAiPayload {
  choices?: Array<{
    delta?: { content?: string };
    message?: { content?: string };
    finish_reason?: string | null;
  }>;
  usage?: { prompt_tokens?: number; completion_tokens?: number };
  error?: { message?: string };
}

export interface StreamResult {
  text: string;
  usage: TokenUsage;
  finishReason?: string;
}

function addUsage(usage: TokenUsage, payload: GeminiPayload | OpenAiPayload) {
  if ("usageMetadata" in payload && payload.usageMetadata) {
    const meta = payload.usageMetadata;
    if (typeof meta.promptTokenCount === "number") usage.inputTokens = meta.promptTokenCount;
    if (typeof meta.candidatesTokenCount === "number") {
      usage.outputTokens = meta.candidatesTokenCount;
    }
    return;
  }
  if ("usage" in payload && payload.usage) {
    const data = payload.usage;
    if (typeof data.prompt_tokens === "number") usage.inputTokens = data.prompt_tokens;
    if (typeof data.completion_tokens === "number") usage.outputTokens = data.completion_tokens;
  }
}

function textFromPayload(kind: "gemini" | "openai", payload: GeminiPayload | OpenAiPayload) {
  if (kind === "gemini") {
    const gemini = payload as GeminiPayload;
    const parts = gemini.candidates?.[0]?.content?.parts ?? [];
    return parts
      .filter((part) => typeof part.text === "string" && !part.thought)
      .map((part) => part.text ?? "")
      .join("");
  }
  const openai = payload as OpenAiPayload;
  const choice = openai.choices?.[0];
  return choice?.delta?.content ?? choice?.message?.content ?? "";
}

function finishReasonFrom(kind: "gemini" | "openai", payload: GeminiPayload | OpenAiPayload) {
  if (kind === "gemini") {
    return (payload as GeminiPayload).candidates?.[0]?.finishReason;
  }
  const reason = (payload as OpenAiPayload).choices?.[0]?.finish_reason;
  return reason ?? undefined;
}

/**
 * Consume an SSE response from either provider format and emit text deltas.
 * Stops immediately on abort; no retry, no model switch.
 */
export async function readProviderStream(
  response: Response,
  kind: "gemini" | "openai",
  onDelta: (text: string) => void,
  signal?: AbortSignal,
): Promise<StreamResult> {
  if (!response.body) {
    throw new AiError("provider_error", "The provider returned an empty stream.", 502);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const usage: TokenUsage = { inputTokens: 0, outputTokens: 0 };
  let buffer = "";
  let text = "";
  let finishReason: string | undefined;
  let safetyBlock: string | undefined;

  const consumeLine = (line: string) => {
    const trimmed = line.replace(/\r$/, "").trim();
    if (!trimmed.startsWith("data:")) return;
    const data = trimmed.slice(5).trim();
    if (!data || data === "[DONE]") return;

    let payload: GeminiPayload | OpenAiPayload;
    try {
      payload = JSON.parse(data);
    } catch {
      return; // Ignore keepalive or vendor-specific frames.
    }

    addUsage(usage, payload);

    if ("error" in payload && payload.error) {
      throw new AiError(
        "provider_error",
        (payload.error.message ?? "The provider returned an error.").slice(0, 300),
        502,
      );
    }

    const gemini = payload as GeminiPayload;
    if (gemini.promptFeedback?.blockReason) {
      safetyBlock = gemini.promptFeedback.blockReason;
    }
    const reason = finishReasonFrom(kind, payload);
    if (reason) finishReason = reason;

    const delta = textFromPayload(kind, payload);
    if (delta) {
      text += delta;
      onDelta(delta);
    }
  };

  try {
    while (true) {
      if (signal?.aborted) break;
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) consumeLine(line);
    }
    if (buffer) consumeLine(buffer);
    buffer += decoder.decode();
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Stream already closed.
    }
  }

  if (signal?.aborted) {
    throw new AiError("aborted", "Generation stopped.", 499);
  }
  if (safetyBlock) {
    throw new AiError(
      "provider_error",
      `The provider blocked this prompt (${safetyBlock}). Try rephrasing it.`,
      422,
    );
  }
  if (!text.trim()) {
    throw new AiError(
      "invalid_output",
      "The provider returned no text. Check the model name and try again.",
      502,
    );
  }

  if (!usage.inputTokens) usage.inputTokens = 0;
  if (!usage.outputTokens) {
    usage.outputTokens = Math.ceil(text.length / 4);
  }

  return { text, usage, finishReason };
}

function safeErrorMessage(raw: string, fallback: string) {
  let message = raw;
  try {
    const parsed = JSON.parse(raw) as {
      error?: { message?: string } | string;
      message?: string;
    };
    if (typeof parsed.error === "string") message = parsed.error;
    else if (parsed.error?.message) message = parsed.error.message;
    else if (typeof parsed.message === "string") message = parsed.message;
  } catch {
    // Plain text error body.
  }
  return (message || fallback).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 400);
}

/**
 * Translate an HTTP failure into a typed, user-safe error. No key or request
 * body is ever included.
 */
export async function providerErrorFromResponse(
  response: Response,
  providerLabel: string,
): Promise<AiError> {
  let raw = "";
  try {
    raw = await response.text();
  } catch {
    raw = "";
  }

  const retryHeader = response.headers.get("retry-after");
  const retryAfter = retryHeader ? Number.parseInt(retryHeader, 10) : undefined;
  const status = response.status;
  const detail = safeErrorMessage(raw, `${providerLabel} request failed.`);
  const retryNote =
    retryAfter && Number.isFinite(retryAfter)
      ? ` Free quota resets in about ${Math.max(1, retryAfter)}s.`
      : "";

  if (status === 429) {
    return new AiError(
      "free_limit",
      `${providerLabel} free limit reached. Generation stopped — no paid model was used.${retryNote}`,
      429,
      Number.isFinite(retryAfter) ? retryAfter : undefined,
    );
  }
  if (status === 402) {
    return new AiError(
      "credits_exhausted",
      `${providerLabel} reports that its free credits are exhausted. Generation stopped; no purchase or upgrade was attempted.`,
      402,
    );
  }
  if (status === 401) {
    return new AiError(
      "auth",
      `${providerLabel} rejected the API key. Update it in .env.local and restart the server.`,
      401,
    );
  }
  if (status === 403) {
    return new AiError(
      "auth",
      `${providerLabel} denied access (403). Check that the key is enabled for this model. ${detail}`,
      403,
    );
  }
  if (status === 404) {
    return new AiError(
      "model_unavailable",
      `${providerLabel} does not offer that model right now. Pick another free model. ${detail}`,
      404,
    );
  }
  if (status === 413) {
    return new AiError(
      "context_too_large",
      "The request exceeded the provider's context window. Start a new chat or edit a smaller file.",
      413,
    );
  }
  if (status === 400 || status === 422) {
    const lower = detail.toLowerCase();
    const contextIssue = /context|token|too long|maximum|max_tokens|length/.test(lower);
    return new AiError(
      contextIssue ? "context_too_large" : "invalid_request",
      contextIssue
        ? "The prompt plus project context is too large for this free model. Start a new chat or ask for a smaller edit."
        : `${providerLabel} rejected the request. ${detail}`,
      400,
    );
  }
  if (status >= 500) {
    return new AiError(
      "provider_error",
      `${providerLabel} had a server error (${status}). Nothing was charged; try again later.`,
      502,
      Number.isFinite(retryAfter) ? retryAfter : undefined,
    );
  }
  return new AiError("provider_error", detail, 502);
}
