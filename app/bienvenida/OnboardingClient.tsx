"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ANIMOS, GENEROS, IDIOMAS, LONGITUDES, PERFIL_VACIO, type Perfil } from "@/lib/perfil";

const PASOS = 4;

function toggle(list: string[], id: string) {
  return list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
}

export function OnboardingClient({ inicial, esNuevo }: { inicial: Perfil; esNuevo: boolean }) {
  const router = useRouter();
  const [paso, setPaso] = useState(1);
  const [perfil, setPerfil] = useState<Perfil>(inicial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function guardar(p: Perfil) {
    setSaving(true);
    setError(null);
    const res = await fetch("/api/perfil", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(p) });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setSaving(false);
      setError((data as { error?: string }).error ?? "No se ha podido guardar. Prueba otra vez.");
      return;
    }
    router.replace("/chat");
    router.refresh();
  }

  return (
    <div className="card onboarding">
      <p className="eyebrow">{esNuevo ? "Bienvenida" : "Tu perfil"}</p>
      <div className="progress" role="progressbar" aria-valuemin={1} aria-valuemax={PASOS} aria-valuenow={paso} aria-label={`Paso ${paso} de ${PASOS}`}>
        <span style={{ width: `${(paso / PASOS) * 100}%` }} />
      </div>
      <p className="small muted">
        Paso {paso} de {PASOS}
      </p>

      {paso === 1 ? (
        <>
          <h1>¿Qué te gusta leer?</h1>
          <p className="muted">Elige todo lo que quieras. Así el librero no empieza de cero.</p>
          <div className="chips">
            {GENEROS.map((g) => (
              <button
                type="button"
                key={g.id}
                className="chip"
                aria-pressed={perfil.generos.includes(g.id)}
                onClick={() => setPerfil({ ...perfil, generos: toggle(perfil.generos, g.id) })}
              >
                {g.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {paso === 2 ? (
        <>
          <h1>¿Qué buscas en un libro?</h1>
          <p className="muted">Lo que te apetece sentir cuando lees.</p>
          <div className="chips">
            {ANIMOS.map((a) => (
              <button
                type="button"
                key={a.id}
                className="chip"
                aria-pressed={perfil.animo.includes(a.id)}
                onClick={() => setPerfil({ ...perfil, animo: toggle(perfil.animo, a.id) })}
              >
                {a.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {paso === 3 ? (
        <>
          <h1>Idioma y longitud</h1>
          <p className="muted" style={{ marginBottom: 8 }}>
            ¿En qué idioma lees?
          </p>
          <div className="chips" role="radiogroup" aria-label="Idioma">
            {IDIOMAS.map((i) => (
              <button
                type="button"
                key={i.id}
                role="radio"
                aria-checked={perfil.idioma === i.id}
                className="chip"
                aria-pressed={perfil.idioma === i.id}
                onClick={() => setPerfil({ ...perfil, idioma: i.id })}
              >
                {i.label}
              </button>
            ))}
          </div>
          <p className="muted" style={{ margin: "20px 0 8px" }}>
            ¿Qué tamaño de libro prefieres?
          </p>
          <div className="chips" role="radiogroup" aria-label="Longitud">
            {LONGITUDES.map((l) => (
              <button
                type="button"
                key={l.id}
                role="radio"
                aria-checked={perfil.longitud === l.id}
                className="chip"
                aria-pressed={perfil.longitud === l.id}
                onClick={() => setPerfil({ ...perfil, longitud: l.id })}
              >
                {l.label}
              </button>
            ))}
          </div>
        </>
      ) : null}

      {paso === 4 ? (
        <>
          <h1>Últimos detalles</h1>
          <div className="field">
            <label htmlFor="favoritos">Algún libro o autor que te encante (opcional)</label>
            <textarea
              id="favoritos"
              className="textarea"
              rows={3}
              maxLength={400}
              placeholder="Por ejemplo: Zafón, Murakami, Los renglones torcidos de Dios…"
              value={perfil.favoritos}
              onChange={(e) => setPerfil({ ...perfil, favoritos: e.target.value })}
            />
          </div>
          <label className="check" style={{ marginTop: 16 }}>
            <input type="checkbox" checked={perfil.voz} onChange={(e) => setPerfil({ ...perfil, voz: e.target.checked })} />
            <span>
              Que el librero me hable en voz alta. Podrás hablarle con el micrófono cuando quieras. Para esto, el audio y las
              respuestas se envían a ElevenLabs para pasarlos a texto y a voz; no los guardamos.
            </span>
          </label>
        </>
      ) : null}

      {error ? (
        <div className="alert alert-error" role="alert" style={{ marginTop: 16 }}>
          {error}
        </div>
      ) : null}

      <div className="btn-row" style={{ marginTop: 24, justifyContent: "space-between" }}>
        {paso > 1 ? (
          <button type="button" className="btn btn-ghost" onClick={() => setPaso(paso - 1)} disabled={saving}>
            Atrás
          </button>
        ) : (
          <button type="button" className="btn btn-ghost" onClick={() => guardar({ ...PERFIL_VACIO, voz: perfil.voz })} disabled={saving}>
            Saltar por ahora
          </button>
        )}
        {paso < PASOS ? (
          <button type="button" className="btn btn-primary" onClick={() => setPaso(paso + 1)}>
            Siguiente
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => guardar(perfil)} disabled={saving}>
            {saving ? "Guardando…" : "Empezar a charlar"}
          </button>
        )}
      </div>
    </div>
  );
}
