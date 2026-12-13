import { NextResponse } from "next/server";
import { PROVIDER_INFO } from "@/lib/ai/catalog";
import { defaultModelKey, getRuntimeStatus } from "@/lib/ai/providers.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/providers
 * Reports which free providers are usable right now. Never returns keys.
 * Ollama is probed locally with a short timeout.
 */
export async function GET() {
  try {
    const providers = await getRuntimeStatus();
    const payload = providers.map((provider) => ({
      ...provider,
      info: PROVIDER_INFO[provider.id],
    }));

    return NextResponse.json(
      {
        providers: payload,
        defaultKey: defaultModelKey(providers)?.key ?? null,
        configured: providers.some((provider) => provider.ready),
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json(
      { error: { code: "provider_error", message: "Could not read provider status." } },
      { status: 500, headers: { "Cache-Control": "no-store" } },
    );
  }
}
