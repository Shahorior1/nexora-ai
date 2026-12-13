import type { ProjectFile } from "@/lib/types";
import { AI_LIMITS } from "./catalog";
import { AiError } from "./errors";

const ALLOWED_EXT = new Set(["html", "css", "js", "mjs", "json", "md", "svg", "txt", "xml"]);
const PATH_RE = /^[a-zA-Z0-9][a-zA-Z0-9._/-]*$/;

export function languageForPath(path: string): ProjectFile["language"] {
  const ext = path.split(".").pop()?.toLowerCase();
  switch (ext) {
    case "css":
      return "css";
    case "js":
    case "mjs":
      return "js";
    case "json":
      return "json";
    case "md":
      return "md";
    case "html":
    case "xml":
      return "html";
    case "svg":
      return "svg";
    default:
      return "txt";
  }
}

function normalisePath(raw: string) {
  let path = String(raw ?? "")
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\.?\//, "")
    .replace(/^\/+/, "");
  if (!path || path.includes("..") || path.startsWith(".")) {
    throw new AiError("invalid_output", "The model returned an unsafe file path.", 502);
  }
  if (path.split("/").length > 4) {
    throw new AiError("invalid_output", "The model nested files too deeply.", 502);
  }
  const ext = path.split(".").pop()?.toLowerCase();
  if (!ext || !ALLOWED_EXT.has(ext)) {
    throw new AiError("invalid_output", `Unsupported file type: ${path}`, 502);
  }
  if (!PATH_RE.test(path)) {
    throw new AiError("invalid_output", "The model returned an invalid file name.", 502);
  }
  return path;
}

/** Remove remote scripts. Sandboxed previews may run local scripts only. */
export function stripRemoteScripts(html: string) {
  return html.replace(
    /<script\b[^>]*\bsrc\s*=\s*["'](?:https?:)?\/\/[^"']+["'][^>]*>\s*<\/script>/gi,
    "<!-- remote script removed by NEXORA for safety -->",
  );
}

export interface RawFile {
  path?: unknown;
  content?: unknown;
  code?: unknown;
  language?: unknown;
}

export function sanitizeFiles(raw: unknown, options?: { requireHtml?: boolean }): ProjectFile[] {
  const list = Array.isArray(raw) ? raw : [];
  if (list.length === 0) {
    throw new AiError("invalid_output", "The model returned no files.", 502);
  }
  if (list.length > AI_LIMITS.maxFiles) {
    throw new AiError("invalid_output", "The model returned too many files.", 502);
  }

  const seen = new Set<string>();
  const files: ProjectFile[] = [];
  let total = 0;

  for (const entry of list as RawFile[]) {
    const contentRaw = entry?.content ?? entry?.code;
    if (typeof contentRaw !== "string" || !contentRaw.trim()) continue;
    const content = contentRaw.replace(/\r\n/g, "\n");
    if (content.length > AI_LIMITS.maxFileChars) {
      throw new AiError(
        "invalid_output",
        "One generated file is larger than the free-tier guardrail allows.",
        502,
      );
    }
    total += content.length;
    if (total > AI_LIMITS.maxTotalChars) {
      throw new AiError("invalid_output", "Generated output exceeded the size guardrail.", 502);
    }
    const path = normalisePath(typeof entry?.path === "string" ? entry.path : "");
    if (seen.has(path)) continue;
    seen.add(path);
    files.push({
      path,
      language: languageForPath(path),
      code: path.endsWith(".html") ? stripRemoteScripts(content) : content,
    });
  }

  if (files.length === 0) {
    throw new AiError("invalid_output", "The model did not return usable files.", 502);
  }

  const hasIndex = files.some((file) => file.path === "index.html");
  if (!hasIndex && options?.requireHtml !== false) {
    const onlyHtml = files.find((file) => file.language === "html");
    if (onlyHtml && files.length === 1) {
      onlyHtml.path = "index.html";
    } else {
      throw new AiError("invalid_output", "The build must include an index.html.", 502);
    }
  }

  return files;
}

/** Merge an edit response: only returned files are replaced, others are kept. */
export function mergeFiles(current: ProjectFile[], incoming: ProjectFile[]) {
  const map = new Map(current.map((file) => [file.path, file]));
  for (const file of incoming) {
    map.set(file.path, { ...file, changed: true });
  }
  return Array.from(map.values()).sort((a, b) => {
    if (a.path === "index.html") return -1;
    if (b.path === "index.html") return 1;
    return a.path.localeCompare(b.path);
  });
}

export function escapeInline(code: string, tag: "style" | "script") {
  return code.replace(new RegExp(`</${tag}`, "gi"), `<\\/${tag}`);
}

function countMatches(value: string, pattern: RegExp) {
  return (value.match(pattern) ?? []).length;
}

/**
 * Reject partial output before it can reach the project. Providers that hit a
 * completion cap often stop mid-document; a saved half-site is worse than a
 * clear error, so this runs on every generated file, create and edit alike.
 */
export function assertCompleteFiles(files: ProjectFile[], providerLabel = "The model") {
  for (const file of files) {
    const code = file.code.trim();

    if (file.language === "html") {
      const lower = code.toLowerCase();
      if (
        code.length < 180 ||
        !lower.includes("</html>") ||
        !/<body[\s>]/.test(lower) ||
        !/<(h1|main|section|header)[\s>]/.test(lower)
      ) {
        throw new AiError(
          "invalid_output",
          `${providerLabel} returned an incomplete HTML file (${file.path}), so nothing was saved. Try again or ask for a smaller page.`,
          502,
        );
      }
      continue;
    }

    const open = countMatches(code, /{/g);
    const close = countMatches(code, /}/g);
    if (file.language === "css" && open !== close) {
      throw new AiError(
        "invalid_output",
        `${providerLabel} returned an unfinished ${file.path} (unbalanced braces), so nothing was saved.`,
        502,
      );
    }
    if (code.length < 20) {
      throw new AiError(
        "invalid_output",
        `${providerLabel} returned an empty ${file.path}, so nothing was saved.`,
        502,
      );
    }
  }
}

/**
 * Build a single HTML document for the sandboxed preview by inlining local
 * stylesheets and scripts. External font links are preserved.
 */
export function composePreview(files: ProjectFile[]): string {
  const index = files.find((file) => file.path === "index.html");
  if (!index) {
    return `<!doctype html><html><body style="font-family:system-ui;padding:40px;background:#0b0b11;color:#eee">
      <h1>No index.html yet</h1>
      <p>Generate a site or restore an index.html file to see the preview.</p>
    </body></html>`;
  }

  const byPath = new Map(files.map((file) => [file.path, file]));
  let html = index.code;

  html = html.replace(
    /<link\b([^>]*?)\bhref\s*=\s*["'](?:\.\/|\/)?([^"']+\.css)["']([^>]*)>/gi,
    (match, before, href) => {
      const file = byPath.get(href) ?? byPath.get(`assets/${href}`);
      if (!file) return match;
      return `<style>${escapeInline(file.code, "style")}</style>`;
    },
  );

  html = html.replace(
    /<script\b([^>]*?)\bsrc\s*=\s*["'](?:\.\/|\/)?([^"']+\.(?:js|mjs))["']([^>]*)>\s*<\/script>/gi,
    (match, before, src) => {
      const file = byPath.get(src) ?? byPath.get(`assets/${src}`);
      if (!file) return match;
      return `<script>${escapeInline(file.code, "script")}</script>`;
    },
  );

  return html;
}

export function countChangedFiles(current: ProjectFile[], next: ProjectFile[]) {
  const old = new Map(current.map((file) => [file.path, file.code]));
  return next
    .filter((file) => old.get(file.path) !== file.code)
    .map((file) => file.path);
}
