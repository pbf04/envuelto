"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function RevelarButton({ id, estado }: { id: string; estado: string }) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function revelar() {
    setLoading(true);
    setMsg(null);
    const res = await fetch("/api/revelar", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ id }),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);
    if (res.ok) {
      setMsg({ ok: true, text: "Te lo hemos enviado al correo." });
      router.refresh();
    } else {
      setMsg({ ok: false, text: data.error ?? "No se ha podido enviar." });
    }
  }

  return (
    <div>
      <button className={`btn btn-small ${estado === "revelada" ? "btn-ghost" : "btn-primary"}`} onClick={revelar} disabled={loading}>
        {loading ? "Enviando…" : estado === "revelada" ? "Reenviar el correo" : "Acepto la cita"}
      </button>
      {msg ? (
        <p className={`small ${msg.ok ? "" : "muted"}`} role="status" style={{ margin: "8px 0 0" }}>
          {msg.text}
        </p>
      ) : null}
    </div>
  );
}
