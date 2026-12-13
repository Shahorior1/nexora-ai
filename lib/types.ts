export type Theme = "dark" | "light";

export type ProjectStatus = "live" | "building" | "draft" | "error";

export interface Project {
  id: string;
  name: string;
  description: string;
  prompt: string;
  template: string;
  status: ProjectStatus;
  updatedAt: string;
  pages: number;
  components: number;
  model: string;
  thumb: string;
  accent: string;
  progress: number;
  domain?: string;
}

export interface Template {
  id: string;
  name: string;
  category:
    | "All"
    | "SaaS"
    | "Commerce"
    | "Portfolio"
    | "Hospitality"
    | "Editorial";
  tagline: string;
  pages: number;
  thumb: string;
  accent: string;
  premium?: boolean;
  tags: string[];
  prompt: string;
}

export interface ActivityItem {
  id: string;
  type: "generated" | "deployed" | "edited" | "exported" | "created";
  title: string;
  detail: string;
  time: string;
}

export interface AiErrorInfo {
  code: string;
  message: string;
  retryAfter?: number;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  time?: string;
  changes?: string[];
  status?: "streaming" | "done";
  error?: AiErrorInfo;
}

export type FileLanguage =
  | "tsx"
  | "ts"
  | "css"
  | "json"
  | "md"
  | "html"
  | "js"
  | "svg"
  | "txt";

export interface ProjectFile {
  path: string;
  language: FileLanguage;
  code: string;
  changed?: boolean;
}

/** Local-first project shape. Migrates to Supabase in a later phase. */
export interface StoredProject {
  id: string;
  name: string;
  prompt: string;
  template?: string;
  kind: "sample" | "generated";
  provider: string;
  model: string;
  files: ProjectFile[];
  messages: ChatMessage[];
  version: number;
  createdAt: string;
  updatedAt: string;
}
