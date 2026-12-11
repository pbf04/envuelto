"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Parcel } from "@/components/Parcel";
import { GREETING, MAX_MESSAGE_CHARS, MIN_USER_MESSAGES_FOR_CITA, USER_MESSAGE_LIMIT } from "@/lib/site";

type Msg = { role: "user" | "assistant"; content: string };
type Cita = { id: string; pistas: string[] };
type Fase = "chat" | "envolviendo" | "paquete" | "revelando" | "revelado";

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

export function ChatClient() {
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", content: GREETING }]);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [fase, setFase] = useState<Fase>("chat");
  const [cita, setCita] = useState<Cita | null>(null);
  const [error, setError] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const userCount = messages.filter((m) => m.role === "user").length;
  const remaining = USER_MESSAGE_LIMIT - userCount;
  const canWrap = userCount >= MIN_USER_MESSAGES_FOR_CITA && !thinking;

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, thinking, fase]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    const text = input.trim();
    if (!text || thinking || remaining <= 0) return;
    const next = [...messages, { role: "user" as const, content: text }];
    setMessages(next);
    setInput("");
    setError(null);
    setThinking(true);
    try {
      const { reply } = await post<{ reply: string }>("/api/chat", { messages: next });
      setMessages([...next, { role: "assistant", content: reply }]);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setThinking(false);
    }
  }

  async function envolver() {
    setError(null);
    setFase("envolviendo");
    try {
      const data = await post<Cita>("/api/cita", { messages });
      setCita(data);
      setFase("paquete");
    } catch (err) {
      setError((err as Error).message);
      setFase(cita ? "paquete" : "chat");
    }
  }

  async function aceptar() {
    if (!cita) return;
    setError(null);
    setFase("revelando");
    try {
      await post<{ ok: boolean }>("/api/revelar", { id: cita.id });
      setFase("revelado");
    } catch (err) {
      setError((err as Error).message);
      setFase("paquete");
    }
  }

  function nuevaCharla() {
    setMessages([{ role: "assistant", content: GREETING }]);
    setCita(null);
    setFase("chat");
    setError(null);
  }

  return (
    <div className="chat">
      <div className="chat-head">
        <h1>El librero</h1>
        <span className="small muted">{fase === "chat" ? `${Math.max(remaining, 0)} mensajes restantes` : "Tu cita"}</span>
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

        {fase === "envolviendo" ? (
          <div className="wrapped unwrap-anim">
            <Parcel />
            <p className="muted">Buscando en las estanterías de Open Library y envolviendo tu libro…</p>
          </div>
        ) : null}

        {cita && (fase === "paquete" || fase === "revelando" || fase === "revelado") ? (
          <section className="wrapped" aria-label="Tu libro envuelto">
            <Parcel tag="Para ti" />
            <h2 style={{ marginBottom: 0 }}>Tu libro envuelto</h2>
            <ol className="clues">
              {cita.pistas.map((p, i) => (
                <li key={i} className="clue" data-n={i + 1}>
                  {p}
                </li>
              ))}
            </ol>
            {fase === "revelado" ? (
              <div className="alert alert-ok" role="status" style={{ width: "100%" }}>
                <strong>¡Cita aceptada!</strong> Te hemos enviado un correo con el libro. Míralo también en spam si no aparece.
              </div>
            ) : (
              <div className="btn-row" style={{ justifyContent: "center" }}>
                <button className="btn btn-primary" onClick={aceptar} disabled={fase === "revelando"}>
                  {fase === "revelando" ? "Desenvolviendo…" : "Acepto la cita"}
                </button>
                <button className="btn btn-ghost" onClick={envolver} disabled={fase === "revelando"}>
                  Otra propuesta
                </button>
              </div>
            )}
            {fase === "revelado" ? (
              <div className="btn-row" style={{ justifyContent: "center" }}>
                <Link href="/estanteria" className="btn btn-ghost btn-small">
                  Ver mi estantería
                </Link>
                <button className="btn btn-primary btn-small" onClick={nuevaCharla}>
                  Nueva cita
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
              Envuélveme un libro
            </button>
          ) : null}
          {remaining > 0 ? (
            <form className="composer" onSubmit={send}>
              <label htmlFor="msg" className="sr-only" style={{ position: "absolute", left: -9999 }}>
                Tu mensaje
              </label>
              <textarea
                id="msg"
                className="textarea"
                rows={1}
                placeholder="Escribe aquí…"
                value={input}
                maxLength={MAX_MESSAGE_CHARS}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    send();
                  }
                }}
              />
              <button type="submit" className="send" disabled={!input.trim() || thinking} aria-label="Enviar">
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
