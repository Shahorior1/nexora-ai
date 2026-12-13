"use client";

import type { ChatMessage, ProjectFile, StoredProject } from "./types";
import { SAMPLE_PROJECT_FILES } from "./sample-project";

const STORE_KEY = "nexora.projects.v1";
const MAX_PROJECTS = 12;

function now() {
  return new Date().toISOString();
}

function canStore() {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function normaliseProject(value: unknown): StoredProject | null {
  if (!value || typeof value !== "object") return null;
  const project = value as Partial<StoredProject>;
  if (typeof project.id !== "string" || !project.id) return null;
  if (!Array.isArray(project.files)) return null;

  return {
    id: project.id,
    name: typeof project.name === "string" ? project.name : "Untitled project",
    prompt: typeof project.prompt === "string" ? project.prompt : "",
    template: typeof project.template === "string" ? project.template : undefined,
    kind: project.kind === "sample" ? "sample" : "generated",
    provider: typeof project.provider === "string" ? project.provider : "",
    model: typeof project.model === "string" ? project.model : "",
    files: project.files.filter(
      (file): file is ProjectFile =>
        Boolean(file) && typeof file.path === "string" && typeof file.code === "string",
    ),
    messages: Array.isArray(project.messages) ? (project.messages as ChatMessage[]) : [],
    version: typeof project.version === "number" ? project.version : 1,
    createdAt: typeof project.createdAt === "string" ? project.createdAt : now(),
    updatedAt: typeof project.updatedAt === "string" ? project.updatedAt : now(),
  };
}

export function readProjects(): StoredProject[] {
  if (!canStore()) return [];
  try {
    const raw = window.localStorage.getItem(STORE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normaliseProject)
      .filter((project): project is StoredProject => Boolean(project))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } catch {
    return [];
  }
}

function writeProjects(projects: StoredProject[]) {
  if (!canStore()) return;
  let next = projects.slice(0, MAX_PROJECTS);
  while (next.length >= 0) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(next));
      return;
    } catch {
      if (next.length === 0) return;
      next = next.slice(0, -1); // Quota exceeded: drop the oldest project.
    }
  }
}

export function listProjects() {
  return readProjects();
}

export function getProject(id: string) {
  return readProjects().find((project) => project.id === id) ?? null;
}

export function saveProject(project: StoredProject) {
  const projects = readProjects();
  const next: StoredProject = { ...project, updatedAt: now() };
  const index = projects.findIndex((entry) => entry.id === project.id);
  if (index >= 0) projects[index] = next;
  else projects.unshift(next);
  writeProjects(projects);
  return next;
}

export function deleteProject(id: string) {
  writeProjects(readProjects().filter((project) => project.id !== id));
}

/** Copy a saved project (files + conversation) under a new id. */
export function duplicateProject(id: string): StoredProject | null {
  const source = readProjects().find((project) => project.id === id);
  if (!source) return null;
  const copy: StoredProject = {
    ...source,
    id: newProjectId(),
    name: `${source.name} copy`.slice(0, 80),
    files: source.files.map((file) => ({ ...file })),
    messages: source.messages.map((message) => ({ ...message })),
    version: source.version + 1,
    createdAt: now(),
    updatedAt: now(),
  };
  saveProject(copy);
  return copy;
}

export function newProjectId() {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `p-${Date.now().toString(36)}-${random}`;
}

export function nameFromPrompt(prompt: string, fallback = "Untitled site") {
  const cleaned = prompt
    .replace(/^(build|create|make|design)\s+(me\s+)?(a|an|the)?\s*/i, "")
    .replace(/[^\p{L}\p{N}\s'-]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!cleaned) return fallback;
  const words = cleaned.split(" ").slice(0, 4).join(" ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

export function sampleProject(input: {
  id: string;
  name: string;
  prompt?: string;
  template?: string;
  provider?: string;
  model?: string;
}): StoredProject {
  const createdAt = now();
  const messages: ChatMessage[] = [
    {
      id: "intro",
      role: "assistant",
      content:
        "This is the Norr Studio sample — a real, responsive site rendered in the preview. It is a static sample, not an AI build. Connect a free provider and describe a change to generate a new site from scratch.",
      time: "just now",
    },
  ];

  return {
    id: input.id,
    name: input.name,
    prompt:
      input.prompt ??
      "An editorial portfolio for a Scandinavian architecture studio — warm paper tones, oversized serif type and slow reveals.",
    template: input.template,
    kind: "sample",
    provider: input.provider ?? "",
    model: input.model ?? "",
    files: SAMPLE_PROJECT_FILES.map((file) => ({ ...file })),
    messages,
    version: 1,
    createdAt,
    updatedAt: createdAt,
  };
}

export function createGeneratedProject(input: {
  id?: string;
  name: string;
  prompt: string;
  template?: string;
  provider: string;
  model: string;
}): StoredProject {
  const createdAt = now();
  return {
    id: input.id ?? newProjectId(),
    name: input.name,
    prompt: input.prompt,
    template: input.template,
    kind: "generated",
    provider: input.provider,
    model: input.model,
    files: [],
    messages: [],
    version: 1,
    createdAt,
    updatedAt: createdAt,
  };
}

export const DEMO_PROJECT_IDS = new Set([
  "norr-studio",
  "norr",
  "aurel",
  "forma",
  "kinfolk",
  "halo",
  "atlas",
  "solstice",
  "monolith",
]);
