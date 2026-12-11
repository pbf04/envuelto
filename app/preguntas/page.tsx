import Link from "next/link";
import type { Metadata } from "next";
import { USER_MESSAGE_LIMIT } from "@/lib/site";

export const metadata: Metadata = { title: "Preguntas frecuentes" };

const FAQ = [
  {
    q: "¿Cuánto cuesta?",
    a: "Nada. Envuelto es gratuito: no vendemos libros, solo te proponemos uno.",
  },
  {
    q: "¿De dónde salen los libros?",
    a: "De Open Library, un catálogo abierto y colaborativo de libros. El librero solo puede elegir entre los resultados reales de su búsqueda, así que nunca te propondrá un libro que no exista.",
  },
  {
    q: "¿Por qué necesito registrarme?",
    a: "Porque el libro se revela por correo y porque así puedes guardar tus citas en tu estantería. Solo te pedimos el correo y una contraseña.",
  },
  {
    q: "¿Y si no me convencen las pistas?",
    a: "Pulsa «Otra propuesta» y el librero te envolverá un libro distinto. No repetimos libros que ya te hayamos propuesto.",
  },
  {
    q: "¿Las pistas pueden destripar el libro?",
    a: "No deberían. Las pistas nunca incluyen el título, el autor, los personajes ni el final, y lo comprobamos antes de enseñártelas.",
  },
  {
    q: "¿Hay límite de mensajes?",
    a: `Sí, ${USER_MESSAGE_LIMIT} mensajes tuyos por conversación. Suele bastar con tres o cuatro para que el librero sepa qué envolverte.`,
  },
  {
    q: "¿Me recomiendan libros en español?",
    a: "Damos prioridad a libros con edición en español. Si le dices al librero que lees en otro idioma, también busca ahí.",
  },
  {
    q: "¿Guardáis mis conversaciones?",
    a: "No. La conversación se usa para generar las respuestas y elegir el libro, pero no la guardamos en nuestra base de datos. Solo guardamos las pistas, el estado de la cita y el libro asignado.",
  },
  {
    q: "No me llega el correo, ¿qué hago?",
    a: "Revisa la carpeta de spam o promociones. Si sigue sin llegar, puedes volver a pulsar «Acepto la cita» desde tu estantería.",
  },
];

export default function Preguntas() {
  return (
    <section className="section">
      <div className="wrap narrow faq">
        <p className="eyebrow">Preguntas frecuentes</p>
        <h1>Antes de la cita</h1>
        <div style={{ marginTop: 24 }}>
          {FAQ.map((f) => (
            <details key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
        <p className="muted" style={{ marginTop: 24 }}>
          ¿Dudas sobre tus datos? Mira la <Link href="/privacidad">política de privacidad</Link>.
        </p>
      </div>
    </section>
  );
}
