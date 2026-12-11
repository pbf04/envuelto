import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { elevenHeaders, MAX_TTS_CHARS, TTS_MODEL, ttsUrl, vozDisponible } from "@/lib/voz";

export const maxDuration = 30;

/** Texto → voz (ElevenLabs). Recibe { text } y devuelve audio/mpeg. Solo usuarios con sesión. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para usar la voz." }, { status: 401 });
  if (!vozDisponible()) return NextResponse.json({ error: "La voz no está disponible ahora mismo." }, { status: 503 });

  const body = (await request.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.replace(/\s+/g, " ").trim().slice(0, MAX_TTS_CHARS) : "";
  if (!text) return NextResponse.json({ error: "No hay nada que decir." }, { status: 400 });

  try {
    const res = await fetch(ttsUrl(), {
      method: "POST",
      headers: { ...elevenHeaders(), "content-type": "application/json", accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: TTS_MODEL, language_code: "es" }),
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok || !res.body) {
      console.error("ElevenLabs TTS", res.status, (await res.text().catch(() => "")).slice(0, 300));
      return NextResponse.json({ error: "No he podido generar la voz. Prueba otra vez." }, { status: 502 });
    }
    return new Response(res.body, { headers: { "content-type": "audio/mpeg", "cache-control": "no-store" } });
  } catch (err) {
    console.error("/api/voz/hablar", err);
    return NextResponse.json({ error: "No he podido generar la voz. Prueba otra vez." }, { status: 502 });
  }
}
