"use client";

import { useState, useTransition } from "react";
import { comprobarSistema, type Comprobacion } from "../actions";

const ICONO = { ok: "✓", aviso: "!", error: "✕" } as const;

export function SystemChecks() {
  const [resultados, setResultados] = useState<Comprobacion[] | null>(null);
  const [fallo, setFallo] = useState(false);
  const [cargando, empezar] = useTransition();

  return (
    <div>
      <button
        type="button"
        className="adm-btn"
        disabled={cargando}
        onClick={() =>
          empezar(async () => {
            setFallo(false);
            try {
              setResultados(await comprobarSistema());
            } catch {
              setFallo(true);
            }
          })
        }
      >
        {cargando ? "Comprobando…" : resultados ? "Volver a comprobar" : "Comprobar ahora"}
      </button>

      {fallo && <p className="adm-msg error" role="alert">No se ha podido ejecutar la comprobación. Inténtalo otra vez.</p>}

      {resultados && (
        <ul className="adm-checks" aria-live="polite">
          {resultados.map((r) => (
            <li key={r.nombre} className={r.estado}>
              <span className="adm-check-i" aria-hidden="true">{ICONO[r.estado]}</span>
              <div>
                <strong>{r.nombre}</strong>
                <span>{r.detalle}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
