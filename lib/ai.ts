import "server-only";
import type { ChatMessage } from "@/lib/messages";

// Modelo de IA llamado solo desde el servidor con AI_API_KEY (API de Anthropic).
const API_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-haiku-5-5";

export class AIError extends Error {}

export async function complete(opts: {
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const key = process.env.AI_API_KEY;
  if (!key) throw new AIError("Falta AI_API_KEY");

  const res = await fetch(API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 500,
      temperature: opts.temperature ?? 0.7,
      system: opts.system,
      messages: opts.messages,
    }),
    signal: AbortSignal.timeout(45_000),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Error del modelo de IA", res.status, detail.slice(0, 300));
    throw new AIError(`El modelo de IA respondió ${res.status}`);
  }

  const data = (await res.json()) as { content?: { type: string; text?: string }[] };
  const text = (data.content ?? [])
    .filter((b) => b.type === "text")
    .map((b) => b.text ?? "")
    .join("")
    .trim();
  if (!text) throw new AIError("Respuesta vacía del modelo");
  return text;
}

/** Extrae el primer objeto JSON de una respuesta del modelo. */
export function extractJson<T>(text: string): T | null {
  const start = text.indexOf("{");
  const end = text.lastIndexOf("}");
  if (start === -1 || end <= start) return null;
  try {
    return JSON.parse(text.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
