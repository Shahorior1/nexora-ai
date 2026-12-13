"use client";

import {
  Check,
  ChevronDown,
  Code2,
  Copy,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  GitBranch,
  Hash,
  Pencil,
  Save,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import type { ProjectFile } from "@/lib/types";
import { cn, copyText } from "@/lib/utils";

const KEYWORDS =
  "import|from|export|default|function|return|const|let|var|interface|type|extends|implements|new|async|await|if|else|for|while|true|false|null|undefined|void|as|in|of";

const TOKEN_RE = new RegExp(
  `("(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*'|\`(?:[^\`\\\\]|\\\\.)*\`)` +
    `|(\\/\\/[^\\n]*)` +
    `|(\\b(?:${KEYWORDS})\\b)` +
    `|(<\\/?[A-Za-z][\\w.-]*)` +
    `|(\\b[A-Za-z_][\\w-]*(?=\\s*=))` +
    `|(\\b[A-Z][A-Za-z0-9_]*\\b)` +
    `|(\\b\\d+(?:\\.\\d+)?\\b)`,
  "g",
);

const TOKEN_CLASS = [
  "",
  "text-[#a8d8a0]",
  "text-[#5c5c6d] italic",
  "text-[#c4b5fd]",
  "text-[#f0abfc]",
  "text-[#93c5fd]",
  "text-[#fcd34d]",
  "text-[#fdba74]",
];

function highlightLine(line: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  TOKEN_RE.lastIndex = 0;

  while ((match = TOKEN_RE.exec(line)) !== null) {
    if (match.index > lastIndex) nodes.push(line.slice(lastIndex, match.index));
    const groupIndex = match.slice(1).findIndex((value) => value !== undefined) + 1;
    nodes.push(
      <span key={`${match.index}-${groupIndex}`} className={TOKEN_CLASS[groupIndex]}>
        {match[0]}
      </span>,
    );
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) TOKEN_RE.lastIndex += 1;
  }

  if (lastIndex < line.length) nodes.push(line.slice(lastIndex));
  return nodes;
}

function FileIcon({ language }: { language: ProjectFile["language"] }) {
  if (language === "css") return <Hash className="size-3 text-sky-400/60" />;
  if (language === "md") return <FileText className="size-3 text-muted/40" />;
  if (language === "json") return <Code2 className="size-3 text-amber-400/60" />;
  return <FileCode2 className="size-3 text-accent-soft/60" />;
}

function languageLabel(language: ProjectFile["language"]) {
  switch (language) {
    case "tsx":
      return "TypeScript React";
    case "ts":
      return "TypeScript";
    case "html":
      return "HTML";
    case "js":
      return "JavaScript";
    case "css":
      return "CSS";
    case "json":
      return "JSON";
    case "md":
      return "Markdown";
    case "svg":
      return "SVG";
    default:
      return "Text";
  }
}

function groupFiles(files: ProjectFile[]) {
  const groups = new Map<string, ProjectFile[]>();
  for (const file of files) {
    const parts = file.path.split("/");
    const group = parts.length > 1 ? parts[0] : "root";
    const existing = groups.get(group) ?? [];
    existing.push(file);
    groups.set(group, existing);
  }
  return Array.from(groups.entries());
}

export function CodePanel({
  files,
  projectName,
  readOnly,
  onSaveFile,
}: {
  files: ProjectFile[];
  projectName: string;
  readOnly?: boolean;
  onSaveFile: (path: string, code: string) => void;
}) {
  const [selectedPath, setSelectedPath] = useState(
    files.find((file) => file.path === "index.html")?.path ??
      files.find((file) => file.changed)?.path ??
      files[0]?.path ??
      "",
  );
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    root: true,
    assets: true,
  });

  const groups = useMemo(() => groupFiles(files), [files]);
  const selected = files.find((file) => file.path === selectedPath) ?? files[0];
  const lines = (selected?.code ?? "").replace(/\n$/, "").split("\n");

  useEffect(() => {
    if (files.length === 0) return;
    if (!files.some((file) => file.path === selectedPath)) {
      setSelectedPath(files[0].path);
    }
  }, [files, selectedPath]);

  useEffect(() => {
    setDraft(selected?.code ?? "");
    setEditing(false);
  }, [selected?.path, selected?.code]);

  async function copyFile() {
    if (!selected) return;
    await copyText(selected.code);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  }

  function saveFile() {
    if (!selected) return;
    onSaveFile(selected.path, draft);
    setEditing(false);
  }

  if (files.length === 0 || !selected) {
    return (
      <div className="flex h-full min-h-0 w-full flex-col items-center justify-center bg-[#08080c] px-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-2xl border border-white/[0.08] bg-white/[0.03] text-white/30">
          <FileCode2 className="size-5" />
        </span>
        <h3 className="mt-4 text-[13px] font-medium text-white/70">No files yet</h3>
        <p className="mt-1.5 max-w-[280px] text-[11px] leading-relaxed text-white/35">
          Generate a site with a free provider and the real HTML, CSS and JavaScript will
          appear here. Nothing is pre-filled.
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full min-w-0 flex-1 bg-[#08080c] text-[#c9c9d2]">
      {/* Explorer */}
      <aside className="hidden w-[196px] shrink-0 flex-col border-r border-white/[0.05] bg-[#0a0a10] md:flex">
        <div className="flex h-9 shrink-0 items-center justify-between border-b border-white/[0.04] px-3">
          <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-white/35">
            Explorer
          </span>
          <span className="font-mono text-[8px] text-white/20">{files.length}</span>
        </div>
        <div className="flex h-8 items-center gap-1.5 border-b border-white/[0.04] px-3">
          <GitBranch className="size-2.5 text-white/25" />
          <span className="font-mono text-[8.5px] text-white/40">local</span>
          <span className="ml-auto rounded bg-emerald-400/10 px-1 py-px font-mono text-[7px] uppercase tracking-[0.08em] text-emerald-400/60">
            saved
          </span>
        </div>

        <div className="scroll-thin flex-1 overflow-y-auto py-2">
          <div className="mb-1 flex items-center gap-1.5 px-3 py-1">
            <ChevronDown className="size-2.5 text-white/25" />
            <span className="truncate font-mono text-[8.5px] uppercase tracking-[0.1em] text-white/50">
              {projectName}
            </span>
          </div>

          {groups.map(([group, groupFiles]) => {
            const isOpen = expanded[group] !== false;
            return (
              <div key={group} className="mb-1">
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => ({ ...prev, [group]: !isOpen }))}
                  className="flex w-full items-center gap-1.5 px-4 py-1 text-left transition-colors hover:bg-white/[0.03]"
                >
                  <ChevronDown
                    className={cn(
                      "size-2.5 text-white/20 transition-transform",
                      !isOpen && "-rotate-90",
                    )}
                  />
                  {isOpen ? (
                    <FolderOpen className="size-3 text-white/30" />
                  ) : (
                    <Folder className="size-3 text-white/30" />
                  )}
                  <span className="font-mono text-[9px] text-white/45">
                    {group === "root" ? "site" : group}
                  </span>
                </button>
                {isOpen && (
                  <div>
                    {groupFiles.map((file) => {
                      const active = file.path === selectedPath;
                      const name = file.path.split("/").pop();
                      return (
                        <button
                          key={file.path}
                          type="button"
                          onClick={() => setSelectedPath(file.path)}
                          className={cn(
                            "group relative flex w-full items-center gap-1.5 py-[5px] pl-[34px] pr-2 text-left transition-colors",
                            active
                              ? "bg-white/[0.06] text-white/85"
                              : "text-white/45 hover:bg-white/[0.03] hover:text-white/70",
                          )}
                        >
                          {active && (
                            <span className="absolute inset-y-0 left-0 w-[2px] bg-accent/70" />
                          )}
                          <FileIcon language={file.language} />
                          <span className="truncate font-mono text-[9.5px]">{name}</span>
                          {file.changed && (
                            <span className="ml-auto size-1 shrink-0 rounded-full bg-amber-400/80" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-white/[0.04] p-2.5">
          <div className="flex items-center gap-1.5 rounded-md border border-white/[0.06] bg-white/[0.02] px-2 py-1.5">
            <GitBranch className="size-2.5 text-white/25" />
            <span className="truncate font-mono text-[8px] text-white/35">
              {readOnly ? "sample · static source" : "browser storage · not deployed"}
            </span>
          </div>
        </div>
      </aside>

      {/* Editor */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex h-9 shrink-0 items-center gap-2 border-b border-white/[0.05] bg-[#0a0a10] px-3">
          <div className="flex min-w-0 flex-1 items-center gap-1.5">
            {selected.path.split("/").map((part, index, all) => (
              <span key={index} className="flex min-w-0 items-center gap-1.5">
                {index > 0 && <span className="text-white/15">/</span>}
                <span
                  className={cn(
                    "truncate font-mono text-[9px]",
                    index === all.length - 1 ? "text-white/70" : "text-white/30",
                  )}
                >
                  {part}
                </span>
              </span>
            ))}
            {selected.changed && (
              <span className="ml-1 rounded border border-amber-400/15 bg-amber-400/[0.08] px-1 py-px font-mono text-[7px] uppercase tracking-[0.08em] text-amber-400/70">
                edited
              </span>
            )}
          </div>

          <select
            value={selectedPath}
            onChange={(event) => setSelectedPath(event.target.value)}
            className="max-w-[150px] rounded border border-white/[0.08] bg-[#101018] px-1.5 py-1 font-mono text-[8.5px] text-white/60 outline-none md:hidden"
            aria-label="Select file"
          >
            {files.map((file) => (
              <option key={file.path} value={file.path}>
                {file.path}
              </option>
            ))}
          </select>

          {!editing && (
            <button
              type="button"
              onClick={copyFile}
              className="flex h-6 items-center gap-1.5 rounded px-1.5 font-mono text-[8px] text-white/35 transition-colors hover:bg-white/[0.05] hover:text-white/70"
              title="Copy file contents"
            >
              {copied ? (
                <>
                  <Check className="size-2.5 text-emerald-400" /> copied
                </>
              ) : (
                <>
                  <Copy className="size-2.5" /> copy
                </>
              )}
            </button>
          )}

          {!readOnly && !editing && (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="flex h-6 items-center gap-1.5 rounded px-1.5 font-mono text-[8px] text-white/35 transition-colors hover:bg-white/[0.05] hover:text-white/70"
              title="Edit this file"
            >
              <Pencil className="size-2.5" /> edit
            </button>
          )}

          {editing && (
            <>
              <button
                type="button"
                onClick={saveFile}
                className="flex h-6 items-center gap-1.5 rounded bg-emerald-400/15 px-2 font-mono text-[8px] text-emerald-300 transition-colors hover:bg-emerald-400/20"
              >
                <Save className="size-2.5" /> save
              </button>
              <button
                type="button"
                onClick={() => {
                  setDraft(selected.code);
                  setEditing(false);
                }}
                className="flex h-6 items-center gap-1 rounded px-1.5 font-mono text-[8px] text-white/35 transition-colors hover:bg-white/[0.05] hover:text-white/70"
              >
                <X className="size-2.5" /> cancel
              </button>
            </>
          )}
        </div>

        {editing ? (
          <textarea
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            spellCheck={false}
            autoFocus
            className="scroll-thin min-h-0 flex-1 resize-none bg-[#08080c] p-4 font-mono text-[11px] leading-[21px] text-[#c9c9d2] outline-none"
            aria-label={`Edit ${selected.path}`}
          />
        ) : (
          <div className="scroll-thin min-h-0 flex-1 overflow-auto">
            <div className="min-w-max py-3">
              {lines.map((line, index) => (
                <div key={index} className="group flex hover:bg-white/[0.025]">
                  <span className="sticky left-0 w-11 shrink-0 select-none bg-[#08080c] pr-3 text-right font-mono text-[10px] leading-[21px] text-white/[0.16] group-hover:text-white/30">
                    {index + 1}
                  </span>
                  <span className="whitespace-pre pr-8 font-mono text-[11px] leading-[21px] text-[#c9c9d2]">
                    {line ? highlightLine(line) : "\u00A0"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex h-6 shrink-0 items-center gap-3 border-t border-white/[0.05] bg-[#0a0a10] px-3 font-mono text-[8px] text-white/25">
          <span className="uppercase text-white/35">{languageLabel(selected.language)}</span>
          <span className="hidden sm:inline">UTF-8</span>
          <span className="hidden sm:inline">LF</span>
          <span className="ml-auto hidden sm:inline">{lines.length} lines</span>
          <span className="rounded border border-white/[0.06] px-1.5 py-px uppercase tracking-[0.08em] text-white/30">
            {readOnly ? "read-only sample" : editing ? "editing" : "editable · saved locally"}
          </span>
        </div>
      </div>
    </div>
  );
}
