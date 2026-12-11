import Link from "next/link";
import type { Metadata } from "next";
import { USER_MESSAGE_LIMIT } from "@/lib/site";

export const metadata: Metadata = { title: "Cómo funciona" };

const PASOS = [
  {
    t: "Te registras",
    d: "Con tu correo y una contraseña. Te enviamos un enlace para confirmar que el correo es tuyo: ahí es donde te llegará el libro.",
  },
  {
    t: "Charlas con el librero",
    d: `Un agente conversacional te pregunta por tus gustos, tu estado de ánimo y lo último que te enganchó. Cada conversación tiene un máximo de ${USER_MESSAGE_LIMIT} mensajes tuyos, así que al grano.`,
  },
  {
    t: "Buscamos en Open Library",
    d: "Con lo que le cuentas, el librero busca en el catálogo abierto de Open Library y elige un libro que exista de verdad. Nunca se inventa títulos.",
  },
  {
    t: "Te presentamos el libro envuelto",
    d: "Ves tres pistas: el ambiente, el planteamiento y por qué encaja contigo. Sin título, autor, portada ni destripes. Si no te convence, pide otra propuesta.",
  },
  {
    t: "Aceptas la cita",
    d: "Pulsas «Acepto la cita» y te llega un correo con el título, el autor, la portada y el enlace al libro en Open Library.",
  },
  {
    t: "Tu estantería",
    d: "En «Mi estantería» guardas tus citas anteriores con sus pistas y su estado, para recordar qué te envolvimos.",
  },
];

export default function ComoFunciona() {
  return (
    <section className="section">
      <div className="wrap narrow">
        <p className="eyebrow">Cómo funciona</p>
        <h1>Una cita a ciegas, paso a paso</h1>
        <div className="grid" style={{ marginTop: 24 }}>
          {PASOS.map((p, i) => (
            <div className="card" key={p.t}>
              <span className="step-num">{i + 1}</span>
              <h3>{p.t}</h3>
              <p className="muted" style={{ margin: 0 }}>
                {p.d}
              </p>
            </div>
          ))}
        </div>
        <div className="btn-row" style={{ marginTop: 28 }}>
          <Link href="/registro" className="btn btn-primary">
            Empezar
          </Link>
          <Link href="/preguntas" className="btn btn-ghost">
            Preguntas frecuentes
          </Link>
        </div>
      </div>
    </section>
  );
}
