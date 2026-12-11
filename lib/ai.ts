import "server-only";
import type { ChatMessage } from "@/lib/messages";

// Modelo de IA llamado solo desde el servidor con AI_API_KEY (API de Gemini, Google AI Studio).
// El modelo se puede cambiar con la variable opcional GEMINI_MODEL sin tocar el código.
const DEFAULT_MODEL = "gemini-3.5-flash-lite";
const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

export class AIError extends Error {}

type GeminiResponse = {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
  promptFeedback?: { blockReason?: string };
};

export async function complete(opts: {
  system: string;
  messages: ChatMessage[];
  maxTokens?: number;
  temperature?: number;
}): Promise<string> {
  const key = process.env.AI_API_KEY;
  if (!key) throw new AIError("Falta AI_API_KEY");
  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;

  const res = await fetch(`${BASE}/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: opts.messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: {
        // Margen extra por si el modelo gasta tokens en razonar antes de responder
        maxOutputTokens: (opts.maxTokens ?? 500) + 500,
        temperature: opts.temperature ?? 0.7,
      },
    }),
    signal: AbortSignal.timeout(45_000),
    cache: "no-store",
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error("Error del modelo de IA", res.status, detail.slice(0, 300));
    throw new AIError(`El modelo de IA respondió ${res.status}`);
  }

  const data = (await res.json()) as GeminiResponse;
  if (data.promptFeedback?.blockReason) throw new AIError(`Respuesta bloqueada: ${data.promptFeedback.blockReason}`);

  const text = (data.candidates?.[0]?.content?.parts ?? [])
    .filter((p) => !p.thought)
    .map((p) => p.text ?? "")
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
