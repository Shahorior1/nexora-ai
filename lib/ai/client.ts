import type { ProjectFile } from "@/lib/types";

export interface ProviderModelInfo {
  id: string;
  name: string;
  context: string;
  note?: string;
}

export interface ProviderRuntimeInfo {
  id: string;
  ready: boolean;
  status: "ready" | "needs-key" | "needs-model" | "unreachable" | "offline";
  message?: string;
  models: ProviderModelInfo[];
  baseUrl?: string;
  info: {
    name: string;
    vendor: string;
    kind: string;
    freeLabel: string;
    description: string;
    requiresKey: boolean;
    envKeys: string[];
    docsUrl: string;
    limitsUrl: string;
    limits: string[];
    caveats: string[];
    verifiedOn: string;
  };
}

export interface ProvidersResponse {
  providers: ProviderRuntimeInfo[];
  defaultKey: string | null;
  configured: boolean;
}

export interface GenerateInput {
  mode: "create" | "edit";
  prompt: string;
  provider: string;
  model: string;
  files?: ProjectFile[];
  history?: Array<{ role: string; content: string }>;
  template?: string;
}

export interface GenerateDone {
  summary: string;
  files: ProjectFile[];
  changed: string[];
  usage: { inputTokens: number; outputTokens: number };
  finishReason?: string;
}

export class ClientAiError extends Error {
  code: string;
  status: number;
  retryAfter?: number;

  constructor(code: string, message: string, status = 500, retryAfter?: number) {
    super(message);
    this.name = "ClientAiError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

async function toClientError(response: Response) {
  let code = "provider_error";
  let message = `Request failed (${response.status}).`;
  let retryAfter: number | undefined;

  try {
    const payload = (await response.json()) as {
      error?: { code?: string; message?: string; retryAfter?: number } | string;
    };
    if (typeof payload.error === "string") {
      message = payload.error;
    } else if (payload.error) {
      code = payload.error.code ?? code;
      message = payload.error.message ?? message;
      retryAfter = payload.error.retryAfter;
    }
  } catch {
    // Non-JSON error.
  }

  return new ClientAiError(code, message, response.status, retryAfter);
}

export async function fetchProviders(signal?: AbortSignal): Promise<ProvidersResponse> {
  const response = await fetch("/api/providers", { signal, cache: "no-store" });
  if (!response.ok) throw await toClientError(response);
  return (await response.json()) as ProvidersResponse;
}

/**
 * POST a build/edit request and consume the NDJSON event stream.
 * Resolves with the final payload; rejects with a typed ClientAiError.
 */
export async function streamGeneration(
  input: GenerateInput,
  handlers: {
    onMeta?: (meta: { provider: string; model: string; maxOutputTokens: number }) => void;
    onStage?: (stage: { index: number; total: number; label: string }) => void;
    onDelta?: (text: string) => void;
  },
  signal?: AbortSignal,
): Promise<GenerateDone> {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
    signal,
    cache: "no-store",
  });

  if (!response.ok) throw await toClientError(response);
  if (!response.body) throw new ClientAiError("provider_error", "The response stream was empty.");

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let done: GenerateDone | null = null;

  const handleLine = (line: string) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    let event: {
      type?: string;
      provider?: string;
      model?: string;
      maxOutputTokens?: number;
      index?: number;
      total?: number;
      label?: string;
      text?: string;
      summary?: string;
      files?: ProjectFile[];
      changed?: string[];
      usage?: { inputTokens: number; outputTokens: number };
      finishReason?: string;
      error?: { code?: string; message?: string; retryAfter?: number };
    };
    try {
      event = JSON.parse(trimmed);
    } catch {
      return;
    }

    if (event.type === "meta") {
      handlers.onMeta?.({
        provider: event.provider ?? input.provider,
        model: event.model ?? input.model,
        maxOutputTokens: event.maxOutputTokens ?? 4096,
      });
    } else if (event.type === "stage") {
      handlers.onStage?.({
        index: event.index ?? 1,
        total: event.total ?? 1,
        label: event.label ?? "Building",
      });
    } else if (event.type === "delta" && typeof event.text === "string") {
      handlers.onDelta?.(event.text);
    } else if (event.type === "done") {
      done = {
        summary: event.summary ?? "",
        files: Array.isArray(event.files) ? event.files : [],
        changed: Array.isArray(event.changed) ? event.changed : [],
        usage: event.usage ?? { inputTokens: 0, outputTokens: 0 },
        finishReason: event.finishReason,
      };
    } else if (event.type === "error") {
      throw new ClientAiError(
        event.error?.code ?? "provider_error",
        event.error?.message ?? "Generation failed.",
        500,
        event.error?.retryAfter,
      );
    }
  };

  try {
    while (true) {
      const { done: finished, value } = await reader.read();
      if (finished) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) handleLine(line);
    }
    if (buffer) handleLine(buffer);
  } finally {
    try {
      await reader.cancel();
    } catch {
      // Stream closed.
    }
  }

  if (!done) {
    throw new ClientAiError(
      "invalid_output",
      "The stream ended before the site was complete. Nothing was saved — try again.",
    );
  }
  return done;
}

/** Client-side guard mirroring the server limits. */
export function isCancellation(error: unknown) {
  return (
    (error instanceof DOMException && error.name === "AbortError") ||
    (error instanceof ClientAiError && error.code === "aborted")
  );
}
