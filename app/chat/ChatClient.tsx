"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Parcel } from "@/components/Parcel";
import { GREETING, MAX_MESSAGE_CHARS, MIN_USER_MESSAGES_FOR_CITA, USER_MESSAGE_LIMIT } from "@/lib/site";

type Msg = { role: "user" | "assistant"; content: string };
type Cita = { id: string; pistas: string[] };
type Fase = "chat" | "envolviendo" | "serie" | "revelando" | "revelado";

// WAV vacío: sirve para "desbloquear" el audio en móviles con un toque del usuario
const SILENCE = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
const MAX_RECORD_MS = 30_000;

async function post<T>(url: string, body: unknown): Promise<T> {
  const res = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    window.location.href = "/acceso?next=/chat";
    throw new Error("Tu sesión ha caducado.");
  }
  if (!res.ok) throw new Error((data as { error?: string }).error ?? "Algo ha fallado. Prueba otra vez.");
  return data as T;
}

export function ChatClient({ vozDisponible, vozInicial }: { vozDisponible: boolean; vozInicial: boolean }) {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [fase, setFase] = useState<Fase>("chat");
  const [citas, setCitas] = useState<Cita[]>([]);
  const [elegida, setElegida] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [voiceOn, setVoiceOn] = useState(vozDisponible && vozInicial);
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const logRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const speakId = useRef(0);
  const recorderRef = useRef<MediaRecorder | null>(null);

  const userCount = messages.filter((m) => m.role === "user").length;
  const remaining = USER_MESSAGE_LIMIT - userCount;
  const canWrap = userCount >= MIN_USER_MESSAGES_FOR_CITA && !thinking && !recording && !transcribing;

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking, fase, citas]);

  useEffect(() => {
    return () => {
      speakId.current++;
      audioRef.current?.pause();
      recorderRef.current?.stream.getTracks().forEach((t) => t.stop());
    };
  }, []);

  // ---------- Voz ----------
  function unlockAudio() {
    if (audioRef.current) return;
    const a = new Audio(SILENCE);
    a.play().catch(() => {});
    audioRef.current = a;
  }

  function stopSpeaking() {
    speakId.current++;
    audioRef.current?.pause();
    setSpeaking(false);
  }

  async function speak(text: string) {
    const clean = text.replace(/\s+/g, " ").trim();
    if (!clean) return;
    stopSpeaking();
    const id = speakId.current;
    setSpeaking(true);
    try {
      const res = await fetch("/api/voz/hablar", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ text: clean }) });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error((data as { error?: string }).error ?? "La voz no está disponible ahora mismo.");
      }
      const blob = await res.blob();
      if (id !== speakId.current) return;
      const url = URL.createObjectURL(blob);
      const audio = audioRef.current ?? (audioRef.current = new Audio());
      audio.src = url;
      audio.onended = () => {
        URL.revokeObjectURL(url);
        if (id === speakId.current) setSpeaking(false);
      };
      await audio.play();
    } catch (err) {
      if (id === speakId.current) {
        setSpeaking(false);
        setError((err as Error).message);
      }
    }
  }

  function toggleVoice() {
    unlockAudio();
    if (voiceOn) stopSpeaking();
    setVoiceOn(!voiceOn);
  }

  async function toggleMic() {
    unlockAudio();
    if (recording) {
      recorderRef.current?.stop();
      return;
    }
    if (thinking || transcribing || remaining <= 0) return;
    stopSpeaking();
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4"].find((t) => MediaRecorder.isTypeSupported(t));
      const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined);
      const chunks: Blob[] = [];
      let timer: ReturnType<typeof setTimeout> | undefined;
      rec.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      rec.onstop = async () => {
        clearTimeout(timer);
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        const type = rec.mimeType || "audio/webm";
        const blob = new Blob(chunks, { type });
        if (blob.size < 1500) {
          setError("No te he oído. Pulsa el micrófono y habla un poco más.");
          return;
        }
        await transcribirYEnviar(blob, type);
      };
      rec.start();
      recorderRef.current = rec;
      setRecording(true);
      timer = setTimeout(() => rec.state === "recording" && rec.stop(), MAX_RECORD_MS);
    } catch {
      setError("No he podido usar el micrófono. Revisa el permiso del navegador.");
    }
  }

  async function transcribirYEnviar(blob: Blob, type: string) {
    setTranscribing(true);
    try {
      const form = new FormData();
      form.append("audio", blob, type.includes("mp4") ? "voz.m4a" : "voz.webm");
      const res = await fetch("/api/voz/escuchar", { method: "POST", body: form });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        window.location.href = "/acceso?next=/chat";
        return;
      }
      if (!res.ok) throw new Error((data as { error?: string }).error ?? "No he podido entender el audio.");
      setTranscribing(false);
      await enviar((data as { text: string }).text);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setTranscribing(false);
    }
  }

  // ---------- Chat ----------
  async function enviar(raw: string) {
    const text = raw.trim();
    if (!text || thinking || remaining <= 0) return;
    stopSpeaking();
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setThinking(true);
    try {
      const { reply } = await post<{ reply: string }>("/api/chat", { messages: next });
      setMessages([...next, { role: "assistant", content: reply }]);
      if (voiceOn) void speak(reply);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setThinking(false);
    }
  }

  async function envolver() {
    stopSpeaking();
    setError(null);
    setFase("envolviendo");
    try {
      const data = await post<{ citas: Cita[] }>("/api/serie", { messages });
      setCitas(data.citas);
      setElegida(null);
      setFase("serie");
      if (voiceOn) void speak("Aquí tienes tus libros envueltos. Escucha las pistas y elige el que más te llame.");
    } catch (err) {
      setError((err as Error).message);
      setFase(citas.length ? "serie" : "chat");
    }
  }

  async function aceptar(id: string) {
    stopSpeaking();
    setError(null);
    setElegida(id);
    setFase("revelando");
    try {
      await post<{ ok: boolean }>("/api/revelar", { id });
      setFase("revelado");
    } catch (err) {
      setError((err as Error).message);
      setFase("serie");
    }
  }

  function nuevaCharla() {
    stopSpeaking();
    setMessages([{ role: "assistant", content: GREETING }]);
    setCitas([]);
    setElegida(null);
    setFase("chat");
    setError(null);
  }

  const mostrandoSerie = fase === "serie" || fase === "revelando" || fase === "revelado";

  return (
    <div className="chat">
      <div className="chat-head">
        <h1>El librero</h1>
        <div className="chat-head-right">
          {vozDisponible ? (
            <button type="button" className="voice-toggle" aria-pressed={voiceOn} onClick={toggleVoice} title="Que el librero hable en voz alta">
              {voiceOn ? "🔊 Voz" : "🔇 Voz"}
            </button>
          ) : null}
          <span className="small muted">{fase === "chat" ? `${Math.max(remaining, 0)} mensajes` : "Tus citas"}</span>
        </div>
      </div>

      <div className="chat-log" ref={logRef} aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`bubble ${m.role}`}>
            {m.content}
          </div>
        ))}
        {thinking ? (
          <div className="bubble assistant" aria-label="El librero está escribiendo">
            <span className="typing">
              <span />
              <span />
              <span />
            </span>
          </div>
        ) : null}
        {speaking ? (
          <button type="button" className="btn btn-ghost btn-small" style={{ alignSelf: "flex-start" }} onClick={stopSpeaking}>
            ⏹ Parar la voz
          </button>
        ) : null}

        {fase === "envolviendo" ? (
          <div className="wrapped unwrap-anim">
            <Parcel />
            <p className="muted">Buscando en las estanterías de Open Library y envolviendo tus libros…</p>
          </div>
        ) : null}

        {mostrandoSerie ? (
          <section className="serie" aria-label="Tus libros envueltos">
            <h2>{citas.length > 1 ? `${citas.length} libros envueltos` : "Tu libro envuelto"}</h2>
            <p className="muted">
              {fase === "revelado"
                ? "¡Cita aceptada! Te hemos enviado un correo con el libro. Los demás se quedan en tu estantería."
                : "Elige el que más te llame. Si no, pide otra tanda."}
            </p>
            {citas.map((c, i) => {
              const esLaElegida = elegida === c.id;
              const oculta = fase === "revelado" && !esLaElegida;
              return (
                <article key={c.id} className={`serie-card${esLaElegida ? " elegida" : ""}${oculta ? " apagada" : ""}`}>
                  <Parcel tag={`Libro ${i + 1}`} />
                  <ol className="clues">
                    {c.pistas.map((p, j) => (
                      <li key={j} className="clue" data-n={j + 1}>
                        {p}
                      </li>
                    ))}
                  </ol>
                  {fase === "revelado" ? (
                    esLaElegida ? (
                      <div className="alert alert-ok" role="status">
                        Revisa tu correo (y el spam) para ver cuál era.
                      </div>
                    ) : null
                  ) : (
                    <div className="btn-row" style={{ justifyContent: "center" }}>
                      {vozDisponible ? (
                        <button type="button" className="btn btn-ghost btn-small" disabled={fase === "revelando"} onClick={() => { unlockAudio(); void speak(c.pistas.join(" ")); }}>
                          🔊 Escuchar
                        </button>
                      ) : null}
                      <button type="button" className="btn btn-primary btn-small" disabled={fase === "revelando"} onClick={() => aceptar(c.id)}>
                        {fase === "revelando" && esLaElegida ? "Desenvolviendo…" : "Acepto esta cita"}
                      </button>
                    </div>
                  )}
                </article>
              );
            })}
            {fase === "serie" ? (
              <div className="btn-row" style={{ justifyContent: "center" }}>
                <button type="button" className="btn btn-ghost" onClick={envolver}>
                  Otra tanda
                </button>
              </div>
            ) : null}
            {fase === "revelado" ? (
              <div className="btn-row" style={{ justifyContent: "center" }}>
                <Link href="/estanteria" className="btn btn-ghost btn-small">
                  Ver mi estantería
                </Link>
                <button type="button" className="btn btn-primary btn-small" onClick={nuevaCharla}>
                  Nueva charla
                </button>
              </div>
            ) : null}
          </section>
        ) : null}

        {error ? (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        ) : null}
      </div>

      {fase === "chat" ? (
        <div className="chat-foot">
          {canWrap ? (
            <button className="btn btn-primary" onClick={envolver}>
              Envuélveme libros
            </button>
          ) : null}
          {recording ? <p className="counter rec">● Grabando… pulsa el micrófono para enviar</p> : null}
          {transcribing ? <p className="counter">Entendiendo lo que has dicho…</p> : null}
          {remaining > 0 ? (
            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                void enviar(input);
              }}
            >
              <label htmlFor="msg" style={{ position: "absolute", left: -9999 }}>
                Tu mensaje
              </label>
              <textarea
                id="msg"
                className="textarea"
                rows={1}
                placeholder="Escribe o habla…"
                value={input}
                maxLength={MAX_MESSAGE_CHARS}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void enviar(input);
                  }
                }}
              />
              {vozDisponible ? (
                <button
                  type="button"
                  className={`mic${recording ? " on" : ""}`}
                  onClick={toggleMic}
                  disabled={thinking || transcribing}
                  aria-pressed={recording}
                  aria-label={recording ? "Parar y enviar" : "Hablar con el librero"}
                >
                  {recording ? "■" : "🎤"}
                </button>
              ) : null}
              <button type="submit" className="send" disabled={!input.trim() || thinking || recording} aria-label="Enviar">
                ↑
              </button>
            </form>
          ) : (
            <p className="counter">Has llegado al límite de mensajes. ¡Es hora de abrir el paquete!</p>
          )}
        </div>
      ) : null}
    </div>
  );
}
