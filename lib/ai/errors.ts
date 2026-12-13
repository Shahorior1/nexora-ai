import type { ProviderId } from "./catalog";

export type AiErrorCode =
  | "not_configured"
  | "invalid_request"
  | "model_not_allowed"
  | "auth"
  | "free_limit"
  | "credits_exhausted"
  | "model_unavailable"
  | "context_too_large"
  | "invalid_output"
  | "provider_unreachable"
  | "aborted"
  | "provider_error";

export class AiError extends Error {
  code: AiErrorCode;
  status: number;
  retryAfter?: number;

  constructor(code: AiErrorCode, message: string, status = 400, retryAfter?: number) {
    super(message);
    this.name = "AiError";
    this.code = code;
    this.status = status;
    this.retryAfter = retryAfter;
  }
}

export function toAiError(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof Error && error.name === "AbortError") {
    return new AiError("aborted", "Generation stopped.", 499);
  }
  return new AiError(
    "provider_error",
    error instanceof Error ? error.message : "Generation failed.",
    500,
  );
}

export interface ProviderModel {
  id: string;
  name: string;
  context: string;
  note?: string;
}

export interface ProviderRuntime {
  id: ProviderId;
  ready: boolean;
  status: "ready" | "needs-key" | "needs-model" | "unreachable" | "offline";
  message?: string;
  models: ProviderModel[];
  baseUrl?: string;
  preferredModel?: string;
}
