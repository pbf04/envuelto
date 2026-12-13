import { DEMO_SISTEMA } from "@/lib/demo";

export const metadata = { title: "Sistema · Demo" };

const ICONO = { ok: "✓", aviso: "!", error: "✕" } as const;

export default function SistemaDemo() {
  return (
    <>
      <h1>Sistema</h1>
      <p className="adm-sub">En el panel real, un botón comprueba en directo que Gemini, la voz, Open Library y el correo responden. Aquí se muestra un ejemplo.</p>
      <ul className="adm-checks">
        {DEMO_SISTEMA.map((r) => (
          <li key={r.nombre} className={r.estado}>
            <span className="adm-check-i" aria-hidden="true">{ICONO[r.estado]}</span>
            <div><strong>{r.nombre}</strong><span>{r.detalle}</span></div>
          </li>
        ))}
      </ul>
    </>
  );
}
