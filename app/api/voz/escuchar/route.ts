import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { elevenHeaders, MAX_AUDIO_BYTES, STT_MODEL, sttUrl, vozDisponible } from "@/lib/voz";
import { MAX_MESSAGE_CHARS } from "@/lib/site";

export const maxDuration = 30;

/** Voz → texto (ElevenLabs). Recibe un formulario con `audio` y devuelve { text }. Solo usuarios con sesión. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para usar la voz." }, { status: 401 });
  if (!vozDisponible()) return NextResponse.json({ error: "La voz no está disponible ahora mismo." }, { status: 503 });

  const form = await request.formData().catch(() => null);
  const audio = form?.get("audio");
  if (!(audio instanceof File) || audio.size === 0) return NextResponse.json({ error: "No he recibido audio." }, { status: 400 });
  if (audio.size > MAX_AUDIO_BYTES) return NextResponse.json({ error: "El audio es demasiado largo." }, { status: 413 });
  if (!audio.type.startsWith("audio/") && !audio.type.startsWith("video/")) {
    return NextResponse.json({ error: "Formato de audio no válido." }, { status: 400 });
  }

  const out = new FormData();
  out.append("file", audio, audio.name || "voz.webm");
  out.append("model_id", STT_MODEL);
  out.append("language_code", "spa");

  try {
    const res = await fetch(sttUrl, {
      method: "POST",
      headers: elevenHeaders(),
      body: out,
      signal: AbortSignal.timeout(25_000),
    });
    if (!res.ok) {
      console.error("ElevenLabs STT", res.status, (await res.text().catch(() => "")).slice(0, 300));
      return NextResponse.json({ error: "No he podido entender el audio. Prueba otra vez." }, { status: 502 });
    }
    const data = (await res.json()) as { text?: string };
    const text = (data.text ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) return NextResponse.json({ error: "No te he entendido. Prueba otra vez." }, { status: 422 });
    return NextResponse.json({ text });
  } catch (err) {
    console.error("/api/voz/escuchar", err);
    return NextResponse.json({ error: "No he podido entender el audio. Prueba otra vez." }, { status: 502 });
  }
}
