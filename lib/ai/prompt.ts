import type { ChatMessage, ProjectFile } from "@/lib/types";
import { AI_LIMITS } from "./catalog";

/**
 * Prompt contract shared by every free provider.
 *
 * The model writes a short human summary first, then the files as JSON inside
 * tags. That lets us stream the summary to the chat while the file payload is
 * still arriving, and gives us a reliable parse boundary even when a model
 * wraps JSON in markdown fences.
 */

export const OUTPUT_CONTRACT = `<summary>
Two or three sentences describing what you built, written directly to the user.
</summary>
<files>
[{"path":"index.html","content":"<!doctype html>..."}]
</files>`;

const BUILD_RULES = `OUTPUT FORMAT — follow exactly, no extra text before <summary>:
${OUTPUT_CONTRACT}

RULES
- Return at least index.html. Prefer index.html + styles.css + script.js for rich sites; a single self-contained index.html is fine for simple pages. Maximum 4 files.
- Plain HTML5, modern CSS and vanilla JavaScript only. No React, Next.js, TypeScript, JSX, npm, build step or framework runtime.
- Never use remote scripts or remote CSS/JS libraries. Google Fonts <link> tags are allowed.
- Images must be CSS gradients, inline SVG or data URIs. Never hotlink photos.
- Fully responsive and accessible: semantic landmarks, alt text, labels, visible focus, reduced-motion support.
- Write specific, believable copy. Never use lorem ipsum or "placeholder".
- Use a real design system: type scale, spacing rhythm, restrained palette, at least three sections.
- Keep the JSON valid. Escape double quotes and newlines inside strings. No comments, no markdown fences inside <files>.
- Keep total generated code under ${AI_LIMITS.maxOutputChars} characters. Aim for 12,000–22,000.
- Do not mention that you are an AI, a language model, or that this is a demo.`;

export const BUILD_SYSTEM_PROMPT = `You are NEXORA, a senior product designer and front-end engineer. You build complete, production-quality static websites from a short brief. You care about typography, hierarchy, spacing, responsive behaviour and real content.

${BUILD_RULES}`;

/**
 * Compact contract for providers with a small completion cap (Pollinations
 * anonymous relay cuts responses at ~4.6k characters). One call = one complete
 * file, always finished, never padded.
 */
const COMPACT_CONTRACT = `<summary>
One short sentence describing the page.
</summary>
<files>
<file path="index.html"><!doctype html>...</file>
</files>`;

const COMPACT_RULES = `OUTPUT FORMAT — follow exactly, no text before <summary>:
${COMPACT_CONTRACT}

Raw file content goes between <file> tags exactly as it should be written to disk. Do not JSON-escape it.

COMPACT RULES — this provider truncates long answers, so brevity is mandatory
- Return EXACTLY ONE file per response. For a home page the path must be index.html.
- HARD LIMIT: the complete HTML document must be under 2,400 characters, and the whole response under 3,300 characters. Count before answering; delete copy and CSS rules until it fits.
- Use exactly this structure and nothing else:
  1. <header> with the brand name and three nav links.
  2. <main> with one hero: one <h1>, one short sentence, one button.
  3. One <section> containing exactly three <article> cards (name + one short line each).
  4. A small <footer> with a copyright line.
- Put all CSS in one <style> block: at most 25 declarations total, no animations, at most one media query. No separate CSS or JS files.
- Skip JS unless a button needs it. Never add extra sections, marquees, sliders, galleries, testimonials, pricing tables or inline SVG larger than 200 characters.
- Google Fonts <link> is the only external resource. Images must be a CSS gradient at most.
- Responsive, semantic, accessible. One <h1>. Real short copy, never lorem ipsum.
- ALWAYS finish the document with </html>. A truncated file is rejected and nothing is saved.
- Never mention that you are an AI, a language model or a demo.`;

export const COMPACT_BUILD_SYSTEM_PROMPT = `You are NEXORA, a front-end engineer. Build one very small, complete, self-contained static home page from a short brief. Brevity and completeness matter more than volume: a finished 2,000-character page beats an unfinished 4,000-character one.

${COMPACT_RULES}`;

const COMPACT_PAGE_RULES = `OUTPUT FORMAT — follow exactly, no text before <summary>:
${COMPACT_CONTRACT}

COMPACT PAGE RULES
- Return EXACTLY ONE complete standalone HTML page. Path is given in the request.
- Reuse the palette, type scale, spacing and nav wording of the home page provided. Keep all CSS inline in one <style> block — do not use a shared stylesheet.
- The HTML document must be under 2,200 characters and the whole response under 3,200 characters.
- Include the same header nav (link back to index.html), a page heading, two or three sections of real content and the same footer.
- ALWAYS finish the document with </html>. No comments, no lorem ipsum, no remote scripts.`;

export const COMPACT_PAGE_SYSTEM_PROMPT = `You are NEXORA, a senior product designer and front-end engineer extending an existing static site with one matching page.

${COMPACT_PAGE_RULES}`;

export const EDIT_SYSTEM_PROMPT = `You are NEXORA, a senior product designer and front-end engineer editing an existing static website. Make the smallest coherent change that satisfies the request. Preserve the existing design language, copy tone and structure unless the user explicitly asks to change them.

${BUILD_RULES}

EDIT RULES
- Return the complete updated content only for files you changed. Do not return files that did not change.
- You may add one new file when the request needs it (for example journal.html), but keep the same design system.
- Keep every existing section working. Do not replace the whole site with a generic template.
- If the request is a question rather than an edit, return no file changes and answer in <summary> with an empty <files> array ([]).`;

/**
 * Compact edit contract: the provider cannot return a huge rewritten site.
 * Keep the design and only return a complete, finished file.
 */
const COMPACT_EDIT_RULES = `OUTPUT FORMAT — follow exactly, no text before <summary>:
${COMPACT_CONTRACT}

Raw file content goes between <file> tags exactly as it should be written to disk. Do not JSON-escape it.

COMPACT EDIT RULES (strict output cap)
- Return AT MOST ONE complete file. Prefer the smallest file that satisfies the request.
- Keep inline <style> and unrelated markup byte-for-byte. Change only what the request needs.
- The whole response must stay under 4,000 characters and the file under 3,200 characters.
- Never return a partial file: it must end with </html> (or a complete CSS/JS unit). Truncated output is rejected and nothing is saved.
- If the request is impossible within this budget, return an empty <files> block and explain the smaller change you can make.
- If the request is a question, return no file changes and answer in <summary>.`;

export const COMPACT_EDIT_SYSTEM_PROMPT = `You are NEXORA, a senior product designer and front-end engineer making a focused, minimal edit to an existing compact static website. Preserve its design system and all working sections.

${COMPACT_EDIT_RULES}`;

export interface BuiltMessages {
  system: string;
  messages: ChatMessage[];
}

export interface ExtraPage {
  path: string;
  label: string;
  purpose: string;
}

/**
 * Decide whether a brief explicitly asks for extra pages. Kept conservative so
 * a simple one-page site never pays for follow-up provider calls.
 */
export function planExtraPages(prompt: string, max: number): ExtraPage[] {
  if (max <= 0) return [];
  const text = prompt.toLowerCase();
  if (/single[- ]page|one[- ]page|one page|single page/.test(text)) return [];

  const multiPage =
    /multi[- ]?page|separate pages|additional pages|extra pages|\bpages\b|site map|blog|journal|case stud|shop|store|gallery|portfolio|\bwork page|about page|contact page|pricing page/.test(
      text,
    );
  if (!multiPage) return [];

  const candidates: Array<ExtraPage & { match: RegExp }> = [
    {
      path: "work.html",
      label: "Work page",
      purpose: "a work / portfolio page listing the main pieces or projects",
      match: /work|portfolio|projects|gallery|collection|pieces/,
    },
    {
      path: "journal.html",
      label: "Journal page",
      purpose: "a journal / blog index with three short article teasers",
      match: /journal|blog|writing|articles|notes/,
    },
    {
      path: "shop.html",
      label: "Shop page",
      purpose: "a shop page with three products, prices and a simple order note",
      match: /shop|store|products|buy|pricing/,
    },
    {
      path: "about.html",
      label: "About page",
      purpose: "an about page with the studio story, values and a short team note",
      match: /about|our story|history|values|team/,
    },
    {
      path: "contact.html",
      label: "Contact page",
      purpose: "a contact page with email, hours, location and a simple form",
      match: /contact|enquir|inquir|booking|visit/,
    },
  ];

  const chosen = candidates
    .filter((candidate) => candidate.match.test(text))
    .map(({ path, label, purpose }) => ({ path, label, purpose }));

  return chosen.slice(0, max);
}


function templateDirection(templateName?: string) {
  if (!templateName) return "";
  return `\n\nTemplate direction: ${templateName}. Use it for composition and mood, but write original content for this brief — do not copy a placeholder site.`;
}

export function buildCreateMessages(prompt: string, templateName?: string): BuiltMessages {
  return {
    system: BUILD_SYSTEM_PROMPT,
    messages: [
      {
        id: "brief",
        role: "user",
        content: `Build a complete website for this brief:\n\n"""\n${prompt}\n"""${templateDirection(
          templateName,
        )}\n\nDecide the brand name, palette, type pairing, sections and copy yourself. Return the site now.`,
      },
    ],
  };
}

/** Home-page pass for compact providers: one finished, self-contained file. */
export function buildCompactCreateMessages(
  prompt: string,
  templateName?: string,
): BuiltMessages {
  return {
    system: COMPACT_BUILD_SYSTEM_PROMPT,
    messages: [
      {
        id: "compact-brief",
        role: "user",
        content: `Build one complete compact home page (index.html) for this brief:\n\n"""\n${prompt}\n"""${templateDirection(
          templateName,
        )}\n\nChoose a brand name, palette and type pairing. Return index.html now, fully finished, under 2,400 characters.`,
      },
    ],
  };
}

/**
 * Follow-up pass for an extra page. The approved home page is included so the
 * new page matches the design. The home page itself is never regenerated.
 */
export function buildCompactPageMessages(input: {
  prompt: string;
  page: ExtraPage;
  files: ProjectFile[];
}): BuiltMessages {
  const home =
    input.files.find((file) => file.path === "index.html") ??
    input.files.find((file) => file.language === "html");
  const context = home ? home.code.slice(0, 3400) : "";

  return {
    system: COMPACT_PAGE_SYSTEM_PROMPT,
    messages: [
      {
        id: `page-${input.page.path}`,
        role: "user",
        content: `Site brief:\n"""\n${input.prompt}\n"""\n\nExisting home page (match this design exactly):\n<home_page>\n${
          context || "(not available)"
        }\n</home_page>\n\nCreate a complete ${input.page.path} for ${input.page.purpose}. Link back to index.html in the nav. Return only that one file, fully finished, under 2,200 characters.`,
      },
    ],
  };
}


/** Short conversation memory: enough continuity without burning free tokens. */
export function trimHistory(history?: Array<{ role: string; content: string }>): ChatMessage[] {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (entry) =>
        (entry.role === "user" || entry.role === "assistant") &&
        typeof entry.content === "string" &&
        entry.content.trim(),
    )
    .slice(-4)
    .map((entry, index) => ({
      id: `history-${index}`,
      role: entry.role as "user" | "assistant",
      content: entry.content.slice(0, 1200),
    }));
}

function isReferenced(file: ProjectFile, prompt: string) {
  const name = file.path.split("/").pop() ?? file.path;
  return prompt.includes(file.path) || (name.length > 3 && prompt.includes(name));
}

function orderForContext(files: ProjectFile[], prompt: string) {
  const seen = new Set<string>();
  const ordered: ProjectFile[] = [];
  const push = (file?: ProjectFile) => {
    if (!file || seen.has(file.path)) return;
    seen.add(file.path);
    ordered.push(file);
  };

  files.filter((file) => isReferenced(file, prompt)).forEach(push);
  push(files.find((file) => file.path === "index.html"));
  files
    .filter((file) => file.language === "css" || file.language === "js")
    .forEach(push);
  files.forEach(push);
  return ordered;
}

/**
 * Keep edit context inside the free-tier budget. Priority: files named in the
 * prompt, then index.html, then styles/scripts, then the rest.
 */
export function buildEditContext(files: ProjectFile[], prompt: string) {
  const budget = AI_LIMITS.maxContextChars;
  let used = 0;
  const blocks: string[] = [];

  for (const file of orderForContext(files, prompt)) {
    const header = `--- ${file.path} ---\n`;
    const remaining = budget - used - header.length;
    if (remaining < 400) break;
    let code = file.code;
    let truncated = false;
    if (code.length > remaining) {
      code = code.slice(0, remaining);
      truncated = true;
    }
    blocks.push(
      `${header}${code}${truncated ? "\n<!-- truncated to fit the free-tier context budget -->" : ""}`,
    );
    used += header.length + code.length + 40;
  }

  return blocks.join("\n\n");
}

export function buildEditMessages(input: {
  prompt: string;
  files: ProjectFile[];
  history?: Array<{ role: string; content: string }>;
  mode: "create" | "edit";
  compact?: boolean;
}): BuiltMessages {
  const history = trimHistory(input.history);
  const context = buildEditContext(input.files, input.prompt);

  return {
    system: input.compact ? COMPACT_EDIT_SYSTEM_PROMPT : EDIT_SYSTEM_PROMPT,
    messages: [
      ...history,
      {
        id: "edit-brief",
        role: "user",
        content: `Existing project files (complete contents for the files that fit the context budget):\n\n<existing_files>\n${context}\n</existing_files>\n\nUser request:\n"""\n${input.prompt}\n"""\n\nApply the request. Return only the files that changed, in the exact output format.${
          input.compact
            ? " Return at most one complete file and keep it under 3,200 characters."
            : ""
        }`,
      },
    ],
  };
}

export interface ParsedOutput {
  summary: string;
  rawFiles: unknown;
}

function extractTag(text: string, tag: string) {
  const match = new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`, "i").exec(text);
  return match ? match[1].trim() : "";
}

function stripFences(value: string) {
  return value
    .replace(/^\s*```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();
}

function tryJson(value: string): unknown {
  const cleaned = stripFences(value)
    .replace(/,\s*([}\]])/g, "$1")
    .trim();
  if (!cleaned) return null;
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1).replace(/,\s*([}\]])/g, "$1"));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function normaliseFilesPayload(payload: unknown): unknown {
  if (Array.isArray(payload)) return payload;
  if (payload && typeof payload === "object") {
    const object = payload as Record<string, unknown>;
    if (Array.isArray(object.files)) return object.files;
    // Tolerate map-shaped output: { "index.html": "..." }
    const entries = Object.entries(object).filter(
      ([key, value]) => key.includes(".") && typeof value === "string",
    );
    if (entries.length > 0) {
      return entries.map(([path, content]) => ({ path, content }));
    }
  }
  return null;
}

/**
 * Some models answer with `<file path="index.html">…raw…</file>` blocks instead
 * of JSON. That is actually ideal for compact providers: no escaping overhead.
 */
function filesFromTags(text: string) {
  const blocks = [
    ...text.matchAll(
      /<file\b[^>]*?\b(?:path|name)\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/file>/gi,
    ),
  ];
  if (blocks.length === 0) return null;
  return blocks.map(([, path, content]) => ({
    path,
    content: content.replace(/^\n+/, "").replace(/\n+$/, ""),
  }));
}

/**
 * Parse the tagged contract, then fall back to fenced JSON or raw JSON object.
 * Returns null when nothing usable is present.
 */
export function parseModelResponse(text: string): ParsedOutput | null {
  const taggedSummary = extractTag(text, "summary");
  const taggedFileList = filesFromTags(text);
  if (taggedFileList) {
    return { summary: taggedSummary, rawFiles: taggedFileList };
  }

  const taggedFiles = extractTag(text, "files");

  if (taggedFiles) {
    const payload = tryJson(taggedFiles);
    const files = normaliseFilesPayload(payload);
    if (files) {
      return { summary: taggedSummary || fallbackSummary(payload), rawFiles: files };
    }
  }

  // Fenced JSON anywhere in the output.
  const fence = /```(?:json)?\s*([\s\S]*?)```/i.exec(text);
  if (fence) {
    const payload = tryJson(fence[1]);
    const files = normaliseFilesPayload(payload);
    if (files) {
      return { summary: taggedSummary || fallbackSummary(payload), rawFiles: files };
    }
  }

  const whole = tryJson(text);
  const wholeFiles = normaliseFilesPayload(whole);
  if (wholeFiles) {
    return { summary: taggedSummary || fallbackSummary(whole), rawFiles: wholeFiles };
  }

  // Last resort: locate the first JSON array of file objects.
  const arrayStart = text.indexOf("[");
  const arrayEnd = text.lastIndexOf("]");
  if (arrayStart >= 0 && arrayEnd > arrayStart) {
    const payload = tryJson(text.slice(arrayStart, arrayEnd + 1));
    const files = normaliseFilesPayload(payload);
    if (files) {
      return { summary: taggedSummary || fallbackSummary(payload), rawFiles: files };
    }
  }

  return null;
}

function fallbackSummary(payload: unknown) {
  if (payload && typeof payload === "object" && !Array.isArray(payload)) {
    const summary = (payload as Record<string, unknown>).summary;
    if (typeof summary === "string" && summary.trim()) return summary.trim();
  }
  return "";
}

/**
 * Text to show in the chat while the response streams. Cuts off at the file
 * payload so raw JSON never appears in the UI.
 */
export function visibleStreamText(raw: string) {
  const filesIndex = raw.search(/<files>/i);
  const head = filesIndex >= 0 ? raw.slice(0, filesIndex) : raw;
  const open = head.search(/<summary>/i);
  if (open >= 0) {
    const after = head.slice(open + 9);
    const close = after.search(/<\/summary>/i);
    return (close >= 0 ? after.slice(0, close) : after).trim();
  }
  if (filesIndex >= 0) return "";
  // No tags yet: show prose only, never a partial JSON object.
  return head.replace(/```[a-z]*/gi, "").trim();
}
