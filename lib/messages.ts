import { MAX_MESSAGE_CHARS, USER_MESSAGE_LIMIT } from "@/lib/site";

export type ChatMessage = { role: "user" | "assistant"; content: string };

type ParseResult = { ok: true; messages: ChatMessage[]; userCount: number } | { ok: false; error: string; status: number };

/**
 * Valida el historial que manda el navegador ({ messages }).
 * Quita los mensajes iniciales del agente (el saludo vive en el cliente) para que empiece el usuario.
 */
export function parseMessages(body: unknown): ParseResult {
  const raw = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(raw) || raw.length === 0) {
    return { ok: false, error: "Falta el historial de mensajes.", status: 400 };
  }
  if (raw.length > USER_MESSAGE_LIMIT * 2 + 2) {
    return { ok: false, error: "La conversación es demasiado larga.", status: 400 };
  }

  const messages: ChatMessage[] = [];
  for (const m of raw) {
    const role = (m as ChatMessage)?.role;
    const content = (m as ChatMessage)?.content;
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") {
      return { ok: false, error: "Formato de mensaje no válido.", status: 400 };
    }
    const text = content.trim();
    if (!text) continue;
    if (text.length > MAX_MESSAGE_CHARS) {
      return { ok: false, error: `Cada mensaje puede tener como máximo ${MAX_MESSAGE_CHARS} caracteres.`, status: 400 };
    }
    messages.push({ role, content: text });
  }

  while (messages.length && messages[0].role === "assistant") messages.shift();

  const userCount = messages.filter((m) => m.role === "user").length;
  if (userCount === 0) return { ok: false, error: "Escribe algo para empezar.", status: 400 };
  if (userCount > USER_MESSAGE_LIMIT) {
    return { ok: false, error: "Has llegado al límite de mensajes de esta conversación.", status: 429 };
  }

  return { ok: true, messages, userCount };
}

export function transcript(messages: ChatMessage[]) {
  return messages.map((m) => `${m.role === "user" ? "LECTOR" : "LIBRERO"}: ${m.content}`).join("\n");
}
