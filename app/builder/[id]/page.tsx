import type { Metadata } from "next";
import { BuilderWorkspace } from "@/components/builder/builder-workspace";
import { PROJECTS, TEMPLATES } from "@/lib/data";
import { titleCase } from "@/lib/utils";

interface BuilderPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const project = PROJECTS.find((entry) => entry.id === id);
  const template = TEMPLATES.find((entry) => entry.id === id);
  const name = project?.name ?? template?.name ?? titleCase(id.replace(/-/g, " "));
  return { title: `${name} — Builder` };
}

export default async function BuilderPage({ params, searchParams }: BuilderPageProps) {
  const { id } = await params;
  const query = await searchParams;

  const prompt = first(query.prompt);
  const templateId = first(query.template);
  const provider = first(query.provider) ?? "";
  const model = first(query.model) ?? "";
  const fresh = first(query.fresh) === "1";

  const project = PROJECTS.find((entry) => entry.id === id);
  const template = TEMPLATES.find(
    (entry) => entry.id === id || (templateId && entry.id === templateId),
  );

  const projectName =
    project?.name ??
    template?.name ??
    (fresh ? "New site" : titleCase(id.replace(/-/g, " ")));

  return (
    <BuilderWorkspace
      projectId={id}
      projectName={projectName}
      initialPrompt={prompt}
      initialProvider={provider}
      initialModel={model}
      fresh={fresh}
      templateName={template?.name}
    />
  );
}
