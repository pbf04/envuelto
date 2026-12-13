import { DEMO_CITAS } from "@/lib/demo";

export const metadata = { title: "Citas y libros · Demo" };

export default function CitasDemo() {
  return (
    <>
      <h1>Citas y libros</h1>
      <p className="adm-sub">Ejemplos inventados. En el panel real aquí se ve el libro secreto de cada cita y un aviso si las pistas lo destripan.</p>
      <div className="adm-list">
        {DEMO_CITAS.map((c) => (
          <article key={c.libro} className="adm-item">
            <header>
              <span className={`adm-tag ${c.estado}`}>{c.estado}</span>
              <span className="adm-item-meta">{c.fecha} · {c.usuario}</span>
            </header>
            <p className="adm-book"><strong>{c.libro}</strong> — {c.autor}</p>
            <ol className="adm-clues">
              {c.pistas.map((p, i) => <li key={i}>{p}</li>)}
            </ol>
          </article>
        ))}
      </div>
    </>
  );
}
