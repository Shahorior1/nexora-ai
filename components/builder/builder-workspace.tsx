"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Code2,
  Copy,
  Download,
  Eye,
  FolderKanban,
  Globe,
  Info,
  Loader2,
  MessageSquare,
  Monitor,
  Rocket,
  Server,
  Settings,
  Share2,
  Smartphone,
  Sparkles,
  Tablet,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ChatPanel } from "@/components/builder/chat-panel";
import { CodePanel } from "@/components/builder/code-panel";
import { PreviewPanel, type Device } from "@/components/builder/preview-panel";
import { ProviderSetup } from "@/components/builder/provider-setup";
import { BrandMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import {
  ClientAiError,
  fetchProviders,
  isCancellation,
  streamGeneration,
  type ProviderRuntimeInfo,
} from "@/lib/ai/client";
import { parseModelKey } from "@/lib/ai/catalog";
import { composePreview } from "@/lib/ai/files";
import { visibleStreamText } from "@/lib/ai/prompt";
import {
  createGeneratedProject,
  DEMO_PROJECT_IDS,
  getProject,
  nameFromPrompt,
  sampleProject,
  saveProject,
} from "@/lib/projects-store";
import { SAMPLE_SITE_HTML } from "@/lib/sample-site";
import type { ChatMessage, ProjectFile, StoredProject } from "@/lib/types";
import { cn, copyText } from "@/lib/utils";

const DEFAULT_PROMPT =
  "An editorial portfolio for a Scandinavian architecture studio — warm paper tones, oversized serif type and slow reveals.";

const DEVICES: Array<{ id: Device; label: string; icon: typeof Monitor; hint: string }> = [
  { id: "desktop", label: "Desktop", icon: Monitor, hint: "1440 px" },
  { id: "tablet", label: "Tablet", icon: Tablet, hint: "834 px" },
  { id: "mobile", label: "Mobile", icon: Smartphone, hint: "390 px" },
];

function messageId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
}

export function BuilderWorkspace({
  projectId,
  projectName,
  initialPrompt,
  initialProvider,
  initialModel,
  fresh,
  templateName,
}: {
  projectId: string;
  projectName: string;
  initialPrompt?: string;
  initialProvider?: string;
  initialModel?: string;
  fresh: boolean;
  templateName?: string;
}) {
  const [project, setProject] = useState<StoredProject | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [provider, setProvider] = useState(initialProvider ?? "");
  const [model, setModel] = useState(initialModel ?? "");
  const [providers, setProviders] = useState<ProviderRuntimeInfo[]>([]);
  const [providersLoaded, setProvidersLoaded] = useState(false);
  const [providersError, setProvidersError] = useState(false);
  const [providersReload, setProvidersReload] = useState(0);
  const [setupOpen, setSetupOpen] = useState(false);

  const [view, setView] = useState<"preview" | "code">("preview");
  const [mobileTab, setMobileTab] = useState<"chat" | "preview" | "code">("preview");
  const [device, setDevice] = useState<Device>("desktop");
  const [generating, setGenerating] = useState(false);
  const [generationStep, setGenerationStep] = useState(0);
  const [generatingTitle, setGeneratingTitle] = useState("Building your website");
  const [saveState, setSaveState] = useState<"saved" | "saving">("saved");
  const [version, setVersion] = useState(1);
  const [fullscreen, setFullscreen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [deployOpen, setDeployOpen] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const projectRef = useRef<StoredProject | null>(null);
  const messagesRef = useRef<ChatMessage[]>([]);
  const providerRef = useRef(initialProvider ?? "");
  const modelRef = useRef(initialModel ?? "");
  const generatingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const rawStream = useRef("");
  const hydrated = useRef(false);
  const justCreated = useRef(false);
  const autoStarted = useRef(false);
  const providerRetries = useRef(0);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
      abortRef.current?.abort();
    };
  }, []);

  /* ── Hydrate from local storage (or seed the sample) ─────────────────── */
  useEffect(() => {
    if (hydrated.current) return;
    hydrated.current = true;

    const existing = getProject(projectId);
    let next: StoredProject;

    if (existing) {
      next = existing;
    } else if (!fresh && DEMO_PROJECT_IDS.has(projectId)) {
      next = sampleProject({
        id: projectId,
        name: projectName,
        template: templateName,
        provider: initialProvider,
        model: initialModel,
      });
      justCreated.current = false;
    } else {
      next = createGeneratedProject({
        id: projectId,
        name: projectName,
        prompt: initialPrompt ?? "",
        template: templateName,
        provider: initialProvider ?? "",
        model: initialModel ?? "",
      });
      justCreated.current = true;
    }

    const saved = saveProject(next);
    projectRef.current = saved;
    messagesRef.current = saved.messages;
    providerRef.current = saved.provider || initialProvider || "";
    modelRef.current = saved.model || initialModel || "";

    setProject(saved);
    setFiles(saved.files);
    setMessages(saved.messages);
    setProvider(providerRef.current);
    setModel(modelRef.current);
    setVersion(saved.version);
    setMobileTab(saved.kind === "sample" || saved.files.length > 0 ? "preview" : "chat");
  }, [projectId, projectName, initialPrompt, initialProvider, initialModel, fresh, templateName]);

  /* ── Provider status ─────────────────────────────────────────────────── */
  useEffect(() => {
    const controller = new AbortController();
    setProvidersError(false);
    fetchProviders(controller.signal)
      .then((response) => {
        setProviders(response.providers);
        setProvidersLoaded(true);

        const ready = response.providers.filter(
          (entry) => entry.ready && entry.models.length > 0,
        );
        const selectedRuntime = ready.find((entry) => entry.id === providerRef.current);
        const defaultSelection = response.defaultKey
          ? parseModelKey(response.defaultKey)
          : null;
        // Only trust the server default if that exact pair is actually ready.
        const validDefault =
          defaultSelection &&
          ready.some(
            (entry) =>
              entry.id === defaultSelection.provider &&
              entry.models.some((model) => model.id === defaultSelection.model),
          )
            ? defaultSelection
            : null;
        const fallback =
          validDefault ??
          (ready[0] ? { provider: ready[0].id, model: ready[0].models[0].id } : null);

        if (selectedRuntime) {
          const validModel = selectedRuntime.models.some(
            (entry) => entry.id === modelRef.current,
          );
          if (!validModel) {
            modelRef.current = selectedRuntime.models[0].id;
            setModel(modelRef.current);
            const base = projectRef.current;
            if (base) {
              const next = saveProject({ ...base, model: modelRef.current });
              projectRef.current = next;
              setProject(next);
            }
          }
        } else if (fallback) {
          // Stale stored selection (for example a Gemini project saved before a
          // key existed): move it to the first ready free provider.
          providerRef.current = fallback.provider;
          modelRef.current = fallback.model;
          setProvider(fallback.provider);
          setModel(fallback.model);
          const base = projectRef.current;
          if (base) {
            const next = saveProject({
              ...base,
              provider: fallback.provider,
              model: fallback.model,
            });
            projectRef.current = next;
            setProject(next);
          }
        }
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        // A dev-server restart or a brief network blip should not be reported
        // as "no provider configured": retry once before showing an error.
        if (providerRetries.current < 1) {
          providerRetries.current += 1;
          window.setTimeout(() => setProvidersReload((value) => value + 1), 1200);
          return;
        }
        setProvidersError(true);
        setProvidersLoaded(true);
      });

    return () => controller.abort();
  }, [providersReload]);

  /* ── Auto-build a brand-new project from the prompt ──────────────────── */
  useEffect(() => {
    const hasReadyProvider = providers.some(
      (entry) => entry.ready && entry.models.length > 0,
    );
    if (
      !fresh ||
      !hasReadyProvider ||
      !justCreated.current ||
      autoStarted.current ||
      !providersLoaded ||
      !project
    ) {
      return;
    }
    autoStarted.current = true;
    const prompt = (initialPrompt ?? project.prompt ?? "").trim() || DEFAULT_PROMPT;
    void runGeneration("create", prompt, true);
    // runGeneration is stable enough for this one-shot effect.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fresh, providersLoaded, providers, project]);

  /* ── Step animation while streaming ───────────────────────────────────── */
  useEffect(() => {
    if (!generating) {
      setGenerationStep(0);
      return;
    }
    setGenerationStep(0);
    const interval = window.setInterval(() => {
      setGenerationStep((step) => Math.min(3, step + 1));
    }, 1500);
    return () => window.clearInterval(interval);
  }, [generating]);

  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFullscreen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [fullscreen]);

  function syncMessages(next: ChatMessage[]) {
    messagesRef.current = next;
    setMessages(next);
  }

  function appendMessage(message: ChatMessage) {
    syncMessages([...messagesRef.current, message]);
  }

  function patchMessage(id: string, patch: Partial<ChatMessage>) {
    const next = messagesRef.current.map((message) =>
      message.id === id ? { ...message, ...patch } : message,
    );
    syncMessages(next);
  }

  function commit(patch: Partial<StoredProject>) {
    const base = projectRef.current;
    if (!base) return null;
    const next = saveProject({ ...base, ...patch });
    projectRef.current = next;
    setProject(next);
    if (patch.files) setFiles(next.files);
    if (patch.messages) {
      messagesRef.current = next.messages;
      setMessages(next.messages);
    }
    setVersion(next.version);
    return next;
  }

  function setSelection(nextProvider: string, nextModel: string, persist = true) {
    providerRef.current = nextProvider;
    modelRef.current = nextModel;
    setProvider(nextProvider);
    setModel(nextModel);
    if (persist && projectRef.current) {
      const next = saveProject({
        ...projectRef.current,
        provider: nextProvider,
        model: nextModel,
      });
      projectRef.current = next;
      setProject(next);
    }
  }

  function resolveSelection() {
    const ready = providers.filter((entry) => entry.ready && entry.models.length > 0);
    if (ready.length === 0) return null;
    const runtime = ready.find((entry) => entry.id === providerRef.current) ?? ready[0];
    const selectedModel =
      runtime.models.find((entry) => entry.id === modelRef.current)?.id ??
      runtime.models[0].id;
    return { provider: runtime.id, model: selectedModel };
  }

  async function runGeneration(
    mode: "create" | "edit",
    prompt: string,
    appendUser: boolean,
  ) {
    const current = projectRef.current;
    if (!current || generatingRef.current) return;

    if (mode === "edit" && current.kind === "sample") {
      appendMessage({
        id: messageId("reply"),
        role: "assistant",
        content:
          "The Norr Studio sample is a static, read-only demo — edits would not change real generated code. Start a new project from the prompt composer to build and edit your own site with a free provider.",
        time: "just now",
      });
      return;
    }

    const selection = resolveSelection();
    if (!selection) {
      appendMessage({
        id: messageId("setup"),
        role: "assistant",
        content: "",
        time: "just now",
        error: {
          code: "not_configured",
          message:
            "No free AI provider is available right now. Pollinations needs no key — open Setup to retry the provider check, or start Ollama locally.",
        },
      });
      setSetupOpen(true);
      notify("No free provider configured");
      return;
    }

    let baseMessages = messagesRef.current;
    if (appendUser) {
      baseMessages = [
        ...baseMessages,
        {
          id: messageId("user"),
          role: "user",
          content: prompt,
          time: "just now",
        },
      ];
      syncMessages(baseMessages);
    }

    const assistantId = messageId("assistant");
    const streamingMessage: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      time: "just now",
      status: "streaming",
    };
    syncMessages([...baseMessages, streamingMessage]);

    generatingRef.current = true;
    setGenerating(true);
    setGeneratingTitle(mode === "create" ? "Building your website" : "Applying your changes");
    setSaveState("saving");
    rawStream.current = "";
    if (mode === "create") setMobileTab("preview");
    else setMobileTab("chat");

    const controller = new AbortController();
    abortRef.current = controller;

    const history = baseMessages
      .filter(
        (message) =>
          !message.error &&
          message.content.trim() &&
          !(message.role === "user" && message.content === prompt),
      )
      .slice(-6)
      .map((message) => ({ role: message.role, content: message.content.slice(0, 1200) }));

    try {
      const done = await streamGeneration(
        {
          mode,
          prompt,
          provider: selection.provider,
          model: selection.model,
          files: mode === "edit" ? current.files : undefined,
          history,
          template: current.template,
        },
        {
          onMeta: (meta) => {
            setProvider(meta.provider);
            setModel(meta.model);
          },
          onStage: (stage) => {
            rawStream.current = "";
            if (stage.total > 1) {
              patchMessage(assistantId, {
                content: `${stage.label} · ${stage.index}/${stage.total}…`,
                status: "streaming",
              });
            }
          },
          onDelta: (text) => {
            rawStream.current += text;
            const visible = visibleStreamText(rawStream.current);
            if (visible) {
              patchMessage(assistantId, { content: visible, status: "streaming" });
            }
          },
        },
        controller.signal,
      );

      const finalMessages = messagesRef.current.map((message) =>
        message.id === assistantId
          ? {
              ...message,
              content:
                done.summary ||
                (done.changed.length === 0
                  ? "No file changes were needed."
                  : `Updated ${done.changed.length} file${done.changed.length === 1 ? "" : "s"}.`),
              changes: done.changed,
              status: "done" as const,
              error: undefined,
            }
          : message,
      );
      messagesRef.current = finalMessages;

      const next = saveProject({
        ...current,
        kind: "generated",
        files: done.files,
        messages: finalMessages,
        provider: selection.provider,
        model: selection.model,
        prompt: mode === "create" ? prompt : current.prompt,
        name:
          mode === "create"
            ? nameFromPrompt(prompt, current.name)
            : current.name,
        version: current.version + 1,
      });

      projectRef.current = next;
      setProject(next);
      setFiles(done.files);
      setMessages(finalMessages);
      setVersion(next.version);
      setSaveState("saved");
      notify(
        mode === "create"
          ? `Site generated · ${done.files.length} files saved locally`
          : done.changed.length > 0
            ? `Edit applied · ${done.changed.length} files changed`
            : "No file changes were needed",
      );
    } catch (error) {
      const base = projectRef.current;
      if (isCancellation(error)) {
        const stopped = messagesRef.current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: "Generation stopped. Nothing further was sent to the provider.",
                status: "done" as const,
                error: undefined,
              }
            : message,
        );
        messagesRef.current = stopped;
        setMessages(stopped);
        if (base) {
          const next = saveProject({ ...base, messages: stopped });
          projectRef.current = next;
          setProject(next);
        }
        notify("Generation stopped");
      } else {
        const ai =
          error instanceof ClientAiError
            ? error
            : new ClientAiError(
                "provider_error",
                error instanceof Error ? error.message : "Generation failed.",
              );
        const failed = messagesRef.current.map((message) =>
          message.id === assistantId
            ? {
                ...message,
                content: "",
                status: "done" as const,
                changes: undefined,
                error: {
                  code: ai.code,
                  message: ai.message,
                  retryAfter: ai.retryAfter,
                },
              }
            : message,
        );
        messagesRef.current = failed;
        setMessages(failed);
        if (base) {
          const next = saveProject({ ...base, messages: failed });
          projectRef.current = next;
          setProject(next);
        }
        notify(
          ai.code === "free_limit"
            ? "Free limit reached — stopped"
            : ai.code === "credits_exhausted"
              ? "Free credits exhausted — stopped"
              : "Generation failed",
        );
        if (
          ["not_configured", "auth", "credits_exhausted", "model_unavailable"].includes(ai.code)
        ) {
          setSetupOpen(true);
        }
      }
      setSaveState("saved");
    } finally {
      abortRef.current = null;
      generatingRef.current = false;
      setGenerating(false);
      rawStream.current = "";
    }
  }

  function handleSend(text: string) {
    if (generatingRef.current) return;
    const current = projectRef.current;
    if (!current) return;

    if (current.kind === "sample") {
      appendMessage({
        id: messageId("user"),
        role: "user",
        content: text,
        time: "just now",
      });
      void runGeneration("edit", text, false);
      return;
    }

    appendMessage({
      id: messageId("user"),
      role: "user",
      content: text,
      time: "just now",
    });
    void runGeneration(current.files.length === 0 ? "create" : "edit", text, false);
  }

  function handleStop() {
    abortRef.current?.abort();
  }

  function resetChat() {
    if (generatingRef.current) return;
    const current = projectRef.current;
    const intro: ChatMessage = {
      id: messageId("intro"),
      role: "assistant",
      content:
        current?.kind === "sample"
          ? "Conversation reset. The Norr Studio sample is still live — it is a static, read-only demo. Start a new project to generate editable code."
          : "Conversation reset. Your files are saved locally. Describe the next change.",
      time: "just now",
    };
    syncMessages([intro]);
    if (current) {
      const next = saveProject({ ...current, messages: [intro] });
      projectRef.current = next;
      setProject(next);
    }
    notify("Conversation reset — files kept");
  }

  function handleSaveFile(path: string, code: string) {
    const current = projectRef.current;
    if (!current) return;
    const nextFiles = current.files.map((file) =>
      file.path === path ? { ...file, code, changed: true } : file,
    );
    const next = saveProject({
      ...current,
      kind: "generated",
      files: nextFiles,
      version: current.version + 1,
    });
    projectRef.current = next;
    setProject(next);
    setFiles(nextFiles);
    setVersion(next.version);
    notify("File saved · preview refreshed");
  }

  function retryBuild() {
    const current = projectRef.current;
    if (!current || generatingRef.current) return;
    const prompt = (current.prompt || initialPrompt || "").trim() || DEFAULT_PROMPT;
    if (messagesRef.current.length === 0) {
      syncMessages([
        {
          id: messageId("user"),
          role: "user",
          content: prompt,
          time: "just now",
        },
      ]);
    }
    void runGeneration("create", prompt, false);
  }

  async function exportZip() {
    if (exporting) return;
    const current = projectRef.current;
    if (!current) return;
    if (current.files.length === 0) {
      notify("Nothing to export yet — generate a site first");
      return;
    }

    setExporting(true);
    try {
      const JSZip = (await import("jszip")).default;
      const zip = new JSZip();
      const folderName =
        current.name
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "")
          .slice(0, 40) || "nexora-site";
      const root = zip.folder(folderName);
      if (!root) throw new Error("Could not create archive");

      current.files.forEach((file) => root.file(file.path, file.code));
      if (current.kind === "sample") {
        root.file("public/sample-preview.html", SAMPLE_SITE_HTML);
      }
      root.file(
        "NEXORA-README.txt",
        `Exported from NEXORA AI (Phase 2, zero-budget).\n\nProject: ${current.name}\nProvider: ${current.provider || "n/a"}\nModel: ${current.model || "n/a"}\nFiles: ${current.files.length}\n\nThis archive contains the actual files for this project. If this is the Norr Studio sample, the files are the curated static sample and no AI request was made. Generated sites are plain HTML/CSS/JS: open index.html or deploy the folder to any static host. No paid services are required.\n`,
      );

      const blob = await zip.generateAsync({ type: "blob" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = `${folderName}.zip`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      notify(`ZIP exported · ${current.files.length} files`);
    } catch {
      notify("Export failed. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  async function shareLink() {
    await copyText(window.location.href);
    setMenuOpen(false);
    notify("Builder link copied — project files stay in this browser");
  }

  async function copyEnv() {
    await copyText(
      [
        "# Free AI providers — server only, no card required",
        "GEMINI_API_KEY=",
        "GROQ_API_KEY=",
        "OPENROUTER_API_KEY=",
        "OPENROUTER_MODEL=openrouter/free",
        "# Optional promo-credit relay (no top-ups)",
        "AGENTROUTER_API_KEY=",
        "AGENTROUTER_MODEL=",
        "# Optional local models",
        "OLLAMA_BASE_URL=http://127.0.0.1:11434",
        "OLLAMA_MODEL=",
        "# Supabase free tier (later phase)",
        "NEXT_PUBLIC_SUPABASE_URL=",
        "NEXT_PUBLIC_SUPABASE_ANON_KEY=",
      ].join("\n"),
    );
    notify("Free provider env template copied");
  }

  function setActiveView(next: "preview" | "code") {
    setView(next);
    setMobileTab(next);
  }

  const previewHtml = useMemo(() => {
    if (!project) return "";
    if (project.kind === "sample") return SAMPLE_SITE_HTML;
    if (files.some((file) => file.path === "index.html")) return composePreview(files);
    return "";
  }, [project, files]);

  const runtime = providers.find((entry) => entry.id === provider);
  const providerLabel = runtime?.info.name ?? (provider === "ollama" ? "Ollama" : provider || "No provider");
  const modelLabel =
    runtime?.models.find((entry) => entry.id === model)?.name ??
    (model || "Choose model");
  const readyProviders = providers.filter((entry) => entry.ready && entry.models.length > 0);
  const displayName = project?.name || projectName;
  const canGenerate = Boolean(project?.prompt) && project?.kind !== "sample" && files.length === 0;

  const isDesktop = view === "preview";

  return (
    <div className="flex h-[100dvh] flex-col overflow-hidden bg-bg">
      {/* Top bar */}
      {!fullscreen && (
        <header className="shrink-0 border-b border-line/[0.07] bg-surface/40 pt-[env(safe-area-inset-top)] backdrop-blur-xl">
          <div className="flex h-14 items-center gap-1.5 px-2.5 sm:gap-2 sm:px-3">
            <Link
              href="/dashboard"
              className="flex size-8 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
              aria-label="Back to dashboard"
              title="Back to dashboard"
            >
              <ArrowLeft className="size-4" />
            </Link>
            <Link href="/" className="hidden sm:flex" aria-label="NEXORA home">
              <BrandMark className="size-7" />
            </Link>
            <span className="hidden h-5 w-px bg-line/[0.08] sm:block" />

            <div className="relative min-w-0">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                className="flex h-8 min-w-0 items-center gap-1.5 rounded-lg px-1.5 text-left transition-colors hover:bg-line/[0.04] sm:px-2"
                aria-expanded={menuOpen}
              >
                <span className="max-w-[120px] truncate text-[12.5px] font-medium text-fg sm:max-w-[190px]">
                  {displayName}
                </span>
                <span className="hidden rounded-[4px] border border-line/[0.1] bg-line/[0.03] px-1 py-px font-mono text-[7px] uppercase tracking-[0.08em] text-muted/60 md:inline">
                  {project?.kind === "sample" ? "sample" : "generated"}
                </span>
                <ChevronDown
                  className={cn(
                    "size-3 shrink-0 text-muted/60 transition-transform",
                    menuOpen && "rotate-180",
                  )}
                />
              </button>

              {menuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setMenuOpen(false)} />
                  <motion.div
                    initial={{ opacity: 0, y: -4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.15 }}
                    className="absolute left-0 top-[calc(100%+6px)] z-50 w-[240px] overflow-hidden rounded-xl border border-line/[0.1] bg-elevated p-1.5 shadow-lift backdrop-blur-2xl"
                  >
                    <div className="border-b border-line/[0.06] px-2.5 pb-2 pt-1.5">
                      <p className="truncate text-[11px] font-medium text-fg">{displayName}</p>
                      <p className="mt-0.5 flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
                        <span className="size-1 rounded-full bg-emerald-400" /> v1.{version} · local
                        project
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={shareLink}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                    >
                      <Share2 className="size-3.5" /> Copy builder link
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        setSetupOpen(true);
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                    >
                      <Server className="size-3.5" /> Free providers
                      <span className="ml-auto font-mono text-[7px] uppercase text-emerald-400/60">
                        {readyProviders.length} ready
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(false);
                        notify("Project settings arrive in a later phase");
                      }}
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                    >
                      <Settings className="size-3.5" /> Project settings
                    </button>
                    <Link
                      href="/dashboard"
                      className="flex w-full items-center gap-2 rounded-md px-2.5 py-2 text-[11px] text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                    >
                      <FolderKanban className="size-3.5" /> All projects
                    </Link>
                  </motion.div>
                </>
              )}
            </div>

            <div className="ml-1 hidden items-center gap-1.5 md:flex">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  saveState === "saved" ? "bg-emerald-400/80" : "animate-pulse bg-amber-400",
                )}
              />
              <span className="font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted/45">
                {saveState === "saved" ? "Saved locally" : "Saving"}
              </span>
            </div>

            <div className="ml-auto flex items-center gap-1">
              <div className="mr-1 hidden items-center rounded-lg border border-line/[0.08] bg-line/[0.02] p-0.5 lg:flex">
                {DEVICES.map((entry) => (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => setDevice(entry.id)}
                    className={cn(
                      "flex h-7 items-center gap-1.5 rounded-md px-2 text-[10px] transition-all",
                      device === entry.id
                        ? "bg-line/[0.08] text-fg shadow-sm"
                        : "text-muted/60 hover:text-fg",
                    )}
                    aria-label={`${entry.label} preview (${entry.hint})`}
                    title={`${entry.label} · ${entry.hint}`}
                  >
                    <entry.icon className="size-3.5" />
                    <span className="hidden xl:inline">{entry.label}</span>
                  </button>
                ))}
              </div>

              <div className="mr-1 hidden items-center rounded-lg border border-line/[0.08] bg-line/[0.02] p-0.5 md:flex">
                <button
                  type="button"
                  onClick={() => setActiveView("preview")}
                  className={cn(
                    "flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-all",
                    view === "preview" ? "bg-line/[0.08] text-fg" : "text-muted/60 hover:text-fg",
                  )}
                >
                  <Eye className="size-3" /> Preview
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView("code")}
                  className={cn(
                    "flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[10.5px] transition-all",
                    view === "code" ? "bg-line/[0.08] text-fg" : "text-muted/60 hover:text-fg",
                  )}
                >
                  <Code2 className="size-3" /> Code
                </button>
              </div>

              <button
                type="button"
                onClick={exportZip}
                disabled={exporting}
                className="flex h-8 items-center gap-1.5 rounded-lg border border-line/[0.09] bg-transparent px-2 text-[10.5px] text-muted transition-colors hover:border-line/[0.18] hover:text-fg disabled:opacity-50 sm:px-2.5"
                title="Export the real project files as ZIP"
              >
                {exporting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Download className="size-3.5" />
                )}
                <span className="hidden xl:inline">Export ZIP</span>
                <span className="hidden text-[8px] text-emerald-400/70 md:inline xl:hidden">ZIP</span>
              </button>

              <button
                type="button"
                onClick={() => setDeployOpen(true)}
                aria-label="Deploy site"
                className="btn-accent relative h-8 gap-1.5 px-2.5 text-[10.5px] sm:px-3"
              >
                <Rocket className="size-3.5" />
                <span className="hidden sm:inline">Deploy</span>
                <span className="absolute -right-1 -top-1 size-2 rounded-full border-2 border-bg bg-amber-400" />
              </button>

              <ThemeToggle className="hidden size-8 sm:inline-flex" />

              <Link
                href="/dashboard"
                className="ml-0.5 hidden size-7 items-center justify-center rounded-full bg-gradient-to-br from-[#c084fc] to-[#6d28d9] text-[9px] font-semibold text-white sm:flex"
                aria-label="Account"
              >
                AR
              </Link>
            </div>
          </div>

          {/* Mobile controls row */}
          <div className="flex h-12 items-center justify-between gap-2 border-t border-line/[0.06] px-2.5 md:hidden">
            <div className="flex items-center rounded-lg border border-line/[0.08] bg-line/[0.02] p-0.5">
              <button
                type="button"
                onClick={() => setActiveView("preview")}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-md px-2 text-[10px]",
                  view === "preview" ? "bg-line/[0.08] text-fg" : "text-muted/60",
                )}
              >
                <Eye className="size-3" /> Preview
              </button>
              <button
                type="button"
                onClick={() => setActiveView("code")}
                className={cn(
                  "flex h-8 items-center gap-1.5 rounded-md px-2 text-[10px]",
                  view === "code" ? "bg-line/[0.08] text-fg" : "text-muted/60",
                )}
              >
                <Code2 className="size-3" /> Code
              </button>
            </div>
            <div className="flex items-center rounded-lg border border-line/[0.08] bg-line/[0.02] p-0.5">
              {DEVICES.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => setDevice(entry.id)}
                  className={cn(
                    "flex size-8 items-center justify-center rounded-md",
                    device === entry.id ? "bg-line/[0.08] text-fg" : "text-muted/50",
                  )}
                  aria-label={`${entry.label} preview`}
                >
                  <entry.icon className="size-3" />
                </button>
              ))}
            </div>
            <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.06em] text-muted/40">
              <span
                className={cn(
                  "size-1.5 rounded-full",
                  saveState === "saved" ? "bg-emerald-400/80" : "animate-pulse bg-amber-400",
                )}
              />
              {saveState === "saved" ? "Saved" : "Saving"}
            </span>
          </div>
        </header>
      )}

      {/* Free-provider notice */}
      <AnimatePresence>
        {noticeOpen && !fullscreen && (
          <motion.div
            initial={{ height: 30, opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className={cn(
              "flex shrink-0 items-center gap-2 overflow-hidden border-b px-3",
              readyProviders.length > 0
                ? "border-emerald-400/10 bg-emerald-400/[0.025]"
                : "border-amber-400/10 bg-amber-400/[0.035]",
            )}
          >
            <Info
              className={cn(
                "size-3 shrink-0",
                readyProviders.length > 0 ? "text-emerald-500/70" : "text-amber-500/70",
              )}
            />
            <p
              className={cn(
                "truncate text-[9.5px]",
                readyProviders.length > 0
                  ? "text-emerald-600/80 dark:text-emerald-200/60"
                  : "text-amber-600/80 dark:text-amber-200/55",
              )}
            >
              {!providersLoaded ? (
                <span>Checking free AI providers…</span>
              ) : readyProviders.length > 0 ? (
                <>
                  <span className="font-medium">
                    {readyProviders.length} free provider{readyProviders.length === 1 ? "" : "s"} ready.
                  </span>{" "}
                  <span className="hidden sm:inline">
                    {providerLabel} · {modelLabel}. Generation stops at the free limit; no paid model
                    is ever selected automatically.
                  </span>
                </>
              ) : providersError ? (
                <>
                  <span className="font-medium">Couldn&apos;t check free providers.</span>{" "}
                  <span className="hidden sm:inline">
                    The provider check did not reach the server. Retry in Setup; the sample stays
                    available.
                  </span>
                  <span className="sm:hidden">Retry in Setup.</span>
                </>
              ) : (
                <>
                  <span className="font-medium">No free AI provider configured.</span>{" "}
                  <span className="hidden sm:inline">
                    Pollinations should work with no key — use Setup to check it, or run Ollama
                    locally.
                  </span>
                  <span className="sm:hidden">Open Setup to check providers.</span>
                </>
              )}
            </p>
            {(providersError || (providersLoaded && readyProviders.length === 0)) && (
              <button
                type="button"
                onClick={() => {
                  setNoticeOpen(false);
                  setProvidersLoaded(false);
                  setProvidersReload((value) => value + 1);
                }}
                className="ml-auto h-8 shrink-0 rounded-md border border-line/[0.12] px-2 font-mono text-[8px] uppercase tracking-[0.08em] text-muted transition-colors hover:border-line/[0.22] hover:text-fg"
              >
                Retry
              </button>
            )}
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className="ml-auto h-8 shrink-0 rounded-md border border-line/[0.12] px-2 font-mono text-[8px] uppercase tracking-[0.08em] text-muted transition-colors hover:border-line/[0.22] hover:text-fg"
            >
              Setup
            </button>
            <button
              type="button"
              onClick={() => setNoticeOpen(false)}
              className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted/35 transition-colors hover:bg-line/[0.05] hover:text-fg"
              aria-label="Dismiss provider notice"
            >
              <X className="size-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Workspace */}
      <div className="flex min-h-0 flex-1 overflow-hidden">
        <div
          className={cn(
            "h-full min-h-0 w-full shrink-0 border-r border-line/[0.07] lg:flex lg:w-[372px] xl:w-[394px]",
            mobileTab === "chat" ? "flex" : "hidden",
          )}
        >
          <ChatPanel
            messages={messages}
            generating={generating}
            provider={provider}
            model={model}
            providers={providers}
            providerLabel={providerLabel}
            modelLabel={modelLabel}
            projectName={displayName}
            fileCount={files.length}
            sample={project?.kind === "sample"}
            onSend={handleSend}
            onStop={handleStop}
            onClear={resetChat}
            onSelectModel={(nextProvider, nextModel) =>
              setSelection(nextProvider, nextModel)
            }
            onOpenProviders={() => setSetupOpen(true)}
          />
        </div>

        <div
          className={cn(
            "h-full min-h-0 min-w-0 flex-1",
            mobileTab === "chat" ? "hidden lg:flex" : "flex",
          )}
        >
          {isDesktop ? (
            <PreviewPanel
              device={device}
              version={version}
              generating={generating}
              generationStep={generationStep}
              generatingTitle={generatingTitle}
              fullscreen={fullscreen}
              onToggleFullscreen={() => setFullscreen((value) => !value)}
              html={previewHtml}
              projectName={displayName}
              sample={project?.kind === "sample"}
              providerLabel={providerLabel}
              canGenerate={canGenerate}
              onGenerate={retryBuild}
            />
          ) : (
            <CodePanel
              files={files}
              projectName={displayName}
              readOnly={project?.kind === "sample"}
              onSaveFile={handleSaveFile}
            />
          )}
        </div>
      </div>

      {/* Mobile nav */}
      {!fullscreen && (
        <nav
          className="flex min-h-14 shrink-0 items-stretch justify-around border-t border-line/[0.08] bg-surface/70 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
          aria-label="Workspace panels"
        >
          {[
            { id: "chat" as const, label: "Chat", icon: MessageSquare },
            { id: "preview" as const, label: "Preview", icon: Eye },
            { id: "code" as const, label: "Code", icon: Code2 },
          ].map((item) => {
            const active =
              mobileTab === item.id ||
              (item.id === "preview" && mobileTab !== "chat" && view === "preview") ||
              (item.id === "code" && mobileTab !== "chat" && view === "code");
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "chat") setMobileTab("chat");
                  else setActiveView(item.id);
                }}
                aria-label={`${item.label} panel`}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative flex min-h-[52px] flex-1 flex-col items-center justify-center gap-1 py-2 text-[10px] transition-colors",
                  active ? "text-fg" : "text-muted/55",
                )}
              >
                <item.icon className={cn("size-[17px]", active && "text-accent-soft")} />
                {item.label}
                {active && (
                  <motion.span
                    layoutId="mobile-builder-tab"
                    className="absolute top-0 h-[2px] w-8 rounded-full bg-accent shadow-[0_0_12px_rgba(139,92,246,0.7)]"
                  />
                )}
                {item.id === "preview" && generating && (
                  <span className="absolute right-[28%] top-1 size-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </nav>
      )}

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            className="fixed bottom-20 right-4 z-[80] flex max-w-[calc(100vw-2rem)] items-center gap-2.5 rounded-xl border border-line/[0.12] bg-elevated/95 px-3.5 py-2.5 shadow-lift backdrop-blur-xl lg:bottom-6 lg:right-6"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 text-emerald-400">
              <Check className="size-3" />
            </span>
            <p className="text-[11.5px] text-fg/85">{toast}</p>
            <span className="ml-1 rounded-[4px] border border-emerald-400/20 bg-emerald-400/[0.07] px-1 py-px font-mono text-[7px] uppercase tracking-[0.08em] text-emerald-400/70">
              free
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      <ProviderSetup
        open={setupOpen}
        onClose={() => setSetupOpen(false)}
        providers={providers}
        provider={provider}
        model={model}
        onSelect={(nextProvider, nextModel) => setSelection(nextProvider, nextModel)}
      />

      {/* Deploy modal */}
      <AnimatePresence>
        {deployOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/60 px-4 backdrop-blur-md"
            onClick={() => setDeployOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 16, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              onClick={(event) => event.stopPropagation()}
              className="w-full max-w-[430px] overflow-hidden rounded-2xl border border-line/[0.12] bg-bg shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-start justify-between border-b border-line/[0.07] px-5 py-4">
                <div className="flex items-start gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl border border-accent/20 bg-accent/10 text-accent-soft">
                    <Rocket className="size-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[14px] font-medium text-fg">Deploy this site</h2>
                      <span className="rounded-[4px] border border-amber-400/20 bg-amber-400/[0.07] px-1.5 py-0.5 font-mono text-[7px] uppercase tracking-[0.08em] text-amber-400/80">
                        not connected
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-muted">
                      Deployment is not wired in this zero-budget build.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDeployOpen(false)}
                  className="flex size-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-line/[0.05] hover:text-fg"
                  aria-label="Close deploy dialog"
                >
                  <X className="size-3.5" />
                </button>
              </div>

              <div className="space-y-4 px-5 py-5">
                <div className="flex items-center gap-2.5 rounded-xl border border-line/[0.08] bg-surface/50 p-3">
                  <span className="flex size-7 items-center justify-center rounded-lg bg-black text-white">
                    <Globe className="size-3.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-mono text-[10px] text-fg/80">
                      {displayName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.vercel.app
                    </p>
                    <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-muted/50">
                      target · production
                    </p>
                  </div>
                  <span className="rounded-md border border-amber-400/20 bg-amber-400/[0.07] px-1.5 py-0.5 font-mono text-[7.5px] uppercase tracking-[0.08em] text-amber-400/80">
                    no request
                  </span>
                </div>

                <div className="space-y-2">
                  {[
                    ["1", "Export the ZIP", "The archive contains the real generated files."],
                    ["2", "Drop it on a free host", "Vercel Hobby, Netlify or Cloudflare Pages."],
                    ["3", "Add a domain later", "No paid service is required to launch."],
                  ].map(([step, title, detail]) => (
                    <div key={step} className="flex items-start gap-2.5">
                      <span className="flex size-4 shrink-0 items-center justify-center rounded-full border border-line/[0.1] font-mono text-[8px] text-muted/50">
                        {step}
                      </span>
                      <div>
                        <p className="text-[11px] font-medium text-fg/75">{title}</p>
                        <p className="text-[9.5px] leading-relaxed text-muted/60">{detail}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-emerald-400/15 bg-emerald-400/[0.045] px-3 py-2.5">
                  <p className="text-[10px] leading-relaxed text-emerald-600/80 dark:text-emerald-200/60">
                    No deploy request is sent. Nothing is charged. Your code stays in this browser
                    until you export it.
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-line/[0.07] px-5 py-3">
                <button
                  type="button"
                  onClick={copyEnv}
                  className="flex items-center gap-1.5 text-[10.5px] text-muted transition-colors hover:text-fg"
                >
                  <Copy className="size-3" /> Copy env template
                </button>
                <button
                  type="button"
                  onClick={() => setDeployOpen(false)}
                  className="btn-ghost h-8 px-3 text-[10.5px]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
