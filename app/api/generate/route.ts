import { NextResponse } from "next/server";
import {
  AI_LIMITS,
  PROVIDER_INFO,
  outputProfileFor,
  type ProviderId,
} from "@/lib/ai/catalog";
import {
  assertCompleteFiles,
  countChangedFiles,
  mergeFiles,
  sanitizeFiles,
} from "@/lib/ai/files";
import { AiError, toAiError } from "@/lib/ai/errors";
import {
  buildCompactCreateMessages,
  buildCompactPageMessages,
  buildCreateMessages,
  buildEditMessages,
  parseModelResponse,
  planExtraPages,
  type BuiltMessages,
} from "@/lib/ai/prompt";
import { resolveCall } from "@/lib/ai/providers.server";
import {
  buildProviderBody,
  providerErrorFromResponse,
  readProviderStream,
  type StreamResult,
} from "@/lib/ai/stream";
import type { ProjectFile } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

interface GenerateBody {
  mode?: "create" | "edit";
  prompt?: string;
  provider?: string;
  model?: string;
  template?: string;
  files?: unknown;
  history?: Array<{ role?: string; content?: string }>;
}

const PROVIDER_IDS = Object.keys(PROVIDER_INFO) as ProviderId[];

/* Best-effort, per-instance throttle. Protects free quotas from rapid loops. */
const buckets = new Map<string, { count: number; reset: number }>();

function throttle(key: string) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset <= now) {
    buckets.set(key, { count: 1, reset: now + 60_000 });
    return;
  }
  if (bucket.count >= AI_LIMITS.requestsPerMinute) {
    throw new AiError(
      "free_limit",
      "Too many requests from this browser. Wait a minute before building again — free quotas are shared.",
      429,
      Math.ceil((bucket.reset - now) / 1000),
    );
  }
  bucket.count += 1;
}

function jsonError(error: AiError, status?: number) {
  return NextResponse.json(
    {
      error: {
        code: error.code,
        message: error.message,
        retryAfter: error.retryAfter,
      },
    },
    {
      status: status ?? (error.status >= 400 && error.status < 600 ? error.status : 500),
      headers: { "Cache-Control": "no-store" },
    },
  );
}

function parseBody(raw: GenerateBody) {
  const mode = raw.mode === "edit" ? "edit" : "create";
  const prompt = typeof raw.prompt === "string" ? raw.prompt.trim() : "";
  const maxChars = mode === "edit" ? AI_LIMITS.maxEditPromptChars : AI_LIMITS.maxPromptChars;
  const minChars = mode === "edit" ? 3 : 8;

  if (prompt.length < minChars) {
    throw new AiError(
      "invalid_request",
      mode === "edit"
        ? "Describe the change in a few more characters."
        : "Describe your website in at least 8 characters.",
      422,
    );
  }
  if (prompt.length > maxChars) {
    throw new AiError(
      "invalid_request",
      `That prompt is too long for a free model (${maxChars} characters max).`,
      422,
    );
  }

  if (!PROVIDER_IDS.includes(raw.provider as ProviderId)) {
    throw new AiError("invalid_request", "Choose a configured free provider.", 400);
  }
  const provider = raw.provider as ProviderId;
  const model = typeof raw.model === "string" ? raw.model.trim() : "";
  if (!model || model.length > 160) {
    throw new AiError("invalid_request", "Choose a model for this provider.", 400);
  }

  const template =
    typeof raw.template === "string" ? raw.template.trim().slice(0, 60) : undefined;

  const history = Array.isArray(raw.history)
    ? raw.history
        .filter(
          (entry): entry is { role?: string; content: string } =>
            Boolean(entry) && typeof entry.content === "string",
        )
        .slice(-4)
        .map((entry) => ({
          role: entry.role === "assistant" ? "assistant" : "user",
          content: entry.content.slice(0, 1200),
        }))
    : [];

  return { mode, prompt, provider, model, template, history };
}

export async function POST(request: Request) {
  let body: GenerateBody;

  try {
    const length = Number(request.headers.get("content-length") ?? 0);
    if (length > 400_000) {
      return jsonError(new AiError("invalid_request", "That request is too large.", 413));
    }
    body = (await request.json()) as GenerateBody;
  } catch {
    return jsonError(new AiError("invalid_request", "Invalid JSON body.", 400));
  }

  let parsedBody: ReturnType<typeof parseBody>;
  let files: ProjectFile[] = [];

  try {
    parsedBody = parseBody(body);
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "local";
    throttle(ip);

    if (parsedBody.mode === "edit") {
      try {
        files = sanitizeFiles(body.files, { requireHtml: true });
      } catch {
        throw new AiError(
          "invalid_request",
          "This project cannot be edited because its files are missing or too large. Refresh and try again.",
          422,
        );
      }
    }
  } catch (error) {
    return jsonError(toAiError(error));
  }

  let call: Awaited<ReturnType<typeof resolveCall>>;
  try {
    call = await resolveCall(parsedBody.provider, parsedBody.model);
  } catch (error) {
    return jsonError(toAiError(error));
  }

  const providerLabel = PROVIDER_INFO[parsedBody.provider].name;
  const profile = outputProfileFor(parsedBody.provider);
  const compact = profile.compact;
  const includeUsage = parsedBody.provider !== "pollinations";
  const template = parsedBody.template;
  const prompt = parsedBody.prompt;
  const history = parsedBody.history;

  interface WorkStage {
    id: string;
    label: string;
    build: (approved: ProjectFile[]) => BuiltMessages;
  }

  const stages: WorkStage[] = [];

  if (parsedBody.mode === "edit") {
    stages.push({
      id: "edit",
      label: "Applying edit",
      build: () =>
        buildEditMessages({
          prompt,
          files,
          history,
          mode: "edit",
          compact,
        }),
    });
  } else {
    stages.push({
      id: "home",
      label: compact ? "Home page" : "Building site",
      build: () =>
        compact
          ? buildCompactCreateMessages(prompt, template)
          : buildCreateMessages(prompt, template),
    });

    if (compact) {
      // Larger briefs are built one complete page per provider call instead of
      // one oversized answer the free tier would truncate.
      for (const page of planExtraPages(prompt, profile.extraPages)) {
        stages.push({
          id: page.path,
          label: page.label,
          build: (approved) =>
            buildCompactPageMessages({ prompt, page, files: approved }),
        });
      }
    }
  }

  const abortController = new AbortController();
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    abortController.abort();
  }, 150_000);
  const onClientAbort = () => abortController.abort();
  request.signal.addEventListener("abort", onClientAbort);

  const encoder = new TextEncoder();
  let closed = false;
  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    clearTimeout(timeout);
    request.signal.removeEventListener("abort", onClientAbort);
  };

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: Record<string, unknown>) => {
        if (closed) return;
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          closed = true;
        }
      };

      let approved: ProjectFile[] = parsedBody.mode === "edit" ? [...files] : [];
      let changed: string[] = [];
      let summary = "";
      let usage = { inputTokens: 0, outputTokens: 0 };
      let lastFinish: string | undefined;

      const runStage = async (stage: WorkStage): Promise<StreamResult> => {
        const built = stage.build(approved);
        const providerBody = buildProviderBody(
          call.kind,
          {
            system: built.system,
            messages: built.messages,
            model: call.model,
            maxOutputTokens: profile.maxOutputTokens,
          },
          { includeUsage },
        );

        let upstream: Response;
        try {
          upstream = await fetch(call.endpoint, {
            method: "POST",
            headers: call.headers,
            body: JSON.stringify(providerBody),
            signal: abortController.signal,
            cache: "no-store",
          });
        } catch (error) {
          if (request.signal.aborted) {
            throw new AiError("aborted", "Generation stopped.", 499);
          }
          if (timedOut) {
            throw new AiError(
              "provider_error",
              "The provider did not respond within 150 seconds.",
              504,
            );
          }
          throw new AiError(
            "provider_unreachable",
            error instanceof Error && error.name === "AbortError"
              ? `${providerLabel} closed the connection before answering.`
              : `Could not reach ${providerLabel}. Check your connection and that the provider is online.`,
            503,
          );
        }

        if (!upstream.ok) {
          throw await providerErrorFromResponse(upstream, providerLabel);
        }

        return readProviderStream(
          upstream,
          call.kind,
          (text) => send({ type: "delta", text }),
          abortController.signal,
        );
      };

      try {
        send({
          type: "meta",
          provider: parsedBody.provider,
          model: parsedBody.model,
          providerLabel,
          maxOutputTokens: profile.maxOutputTokens,
          free: PROVIDER_INFO[parsedBody.provider].freeLabel,
          staged: stages.length > 1,
          stages: stages.length,
        });

        for (let index = 0; index < stages.length; index += 1) {
          const stage = stages[index];
          if (stages.length > 1) {
            send({
              type: "stage",
              index: index + 1,
              total: stages.length,
              label: stage.label,
            });
          }

          const result = await runStage(stage);
          lastFinish = result.finishReason;
          usage = {
            inputTokens: usage.inputTokens + result.usage.inputTokens,
            outputTokens: usage.outputTokens + result.usage.outputTokens,
          };

          const parsed = parseModelResponse(result.text);
          if (!parsed) {
            throw new AiError(
              "invalid_output",
              result.finishReason === "length"
                ? `${providerLabel} hit its free output limit before finishing the ${stage.label.toLowerCase()}. Nothing was saved. Try a shorter brief or a simpler request.`
                : `${providerLabel} replied in an unexpected format, so nothing was saved. Try again or pick another free model.`,
              502,
            );
          }

          const rawList = Array.isArray(parsed.rawFiles) ? parsed.rawFiles : [];
          if (parsedBody.mode === "edit" && rawList.length === 0) {
            summary = parsed.summary;
            continue;
          }

          let incoming = sanitizeFiles(parsed.rawFiles, {
            requireHtml: stage.id === "home",
          });
          assertCompleteFiles(incoming, providerLabel);

          if (stage.id !== "home" && stage.id !== "edit") {
            // A page stage must extend the site, never overwrite the home page.
            const first = incoming[0];
            if (incoming.length !== 1 || first.language !== "html") {
              throw new AiError(
                "invalid_output",
                `${providerLabel} did not return a single complete ${stage.id} page, so nothing was saved.`,
                502,
              );
            }
            if (first.path !== stage.id) first.path = stage.id;
          }

          if (parsedBody.mode === "edit") {
            approved = mergeFiles(approved, incoming);
            changed = countChangedFiles(files, approved);
          } else {
            approved = mergeFiles(approved, incoming);
          }

          if (stage.id === "home") summary = parsed.summary;
        }

        if (parsedBody.mode === "create") {
          changed = approved.map((file) => file.path);
          const extraPages = approved
            .map((file) => file.path)
            .filter((path) => path !== "index.html");
          if (extraPages.length > 0) {
            summary = `${summary || "Built the site."}`.trim();
            const note = `Also added ${extraPages.join(", ")}.`;
            if (!summary.includes(extraPages[0])) summary = `${summary} ${note}`.trim();
          }
        }

        const finalSummary =
          summary ||
          (changed.length === 0
            ? "No file changes were needed for that request."
            : `Updated ${changed.length} file${changed.length === 1 ? "" : "s"} with ${providerLabel}.`);

        send({
          type: "done",
          summary: finalSummary,
          files: approved,
          changed,
          usage,
          finishReason: lastFinish,
        });
      } catch (error) {
        const ai = toAiError(error);
        if (!(ai.code === "aborted" && (closed || request.signal.aborted))) {
          send({
            type: "error",
            error: { code: ai.code, message: ai.message, retryAfter: ai.retryAfter },
          });
        }
      } finally {
        cleanup();
        if (!closed) {
          closed = true;
          try {
            controller.close();
          } catch {
            // Already closed by the client.
          }
        }
      }
    },
    cancel() {
      closed = true;
      abortController.abort();
      cleanup();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "application/x-ndjson; charset=utf-8",
      "Cache-Control": "no-store, no-transform",
      "X-Accel-Buffering": "no",
    },
  });
}
