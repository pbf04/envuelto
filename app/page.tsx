import Link from "next/link";
import { Parcel } from "@/components/Parcel";
import { getUser } from "@/lib/supabase/server";

export default async function Home() {
  const user = await getUser();
  const cta = user ? { href: "/chat", label: "Charlar con el librero" } : { href: "/registro", label: "Pide tu cita a ciegas" };

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div>
            <p className="eyebrow">Una cita a ciegas con un libro</p>
            <h1>
              No juzgues un libro <em>por su portada</em>. Aquí ni siquiera la verás.
            </h1>
            <p className="lead">
              Cuéntale a nuestro librero cómo estás y qué te ha enganchado últimamente. Te envolvemos un libro real en tres pistas.
              Si te atreves con la cita, te llega al correo cuál es.
            </p>
            <div className="btn-row">
              <Link href={cta.href} className="btn btn-primary">
                {cta.label}
              </Link>
              <Link href="/como-funciona" className="btn btn-ghost">
                Cómo funciona
              </Link>
            </div>
          </div>
          <Parcel tag="¿Quién será?" />
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <p className="eyebrow">En tres pasos</p>
          <h2>Del «no sé qué leer» al paquete en tu correo</h2>
          <div className="grid grid-3" style={{ marginTop: 20 }}>
            <div className="card">
              <span className="step-num">1</span>
              <h3>Charla</h3>
              <p className="muted">Unos pocos mensajes sobre tus gustos, tu ánimo y lo último que te atrapó. Sin formularios eternos.</p>
            </div>
            <div className="card">
              <span className="step-num">2</span>
              <h3>Recibe el paquete</h3>
              <p className="muted">Buscamos en el catálogo abierto de Open Library y te presentamos un libro envuelto: tres pistas, sin título ni autor.</p>
            </div>
            <div className="card">
              <span className="step-num">3</span>
              <h3>Acepta la cita</h3>
              <p className="muted">Si te convence, lo desenvuelves: te llega por correo qué libro es. Tus citas se quedan en tu estantería.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section band">
        <div className="wrap narrow">
          <p className="eyebrow" style={{ color: "#e3b48a" }}>
            Sin trampas
          </p>
          <h2>Libros de verdad, sin destripes</h2>
          <p className="lead">
            El librero no se inventa nada: solo elige entre libros que existen en Open Library. Y las pistas nunca dicen el título, el
            autor, los personajes ni el final. La sorpresa es tuya.
          </p>
          <p>
            <Link href="/preguntas">Lee las preguntas frecuentes →</Link>
          </p>
        </div>
      </section>

      <section className="section">
        <div className="wrap narrow" style={{ textAlign: "center" }}>
          <h2>¿Te dejas sorprender?</h2>
          <p className="lead">Es gratis y solo necesitas un correo.</p>
          <Link href={cta.href} className="btn btn-primary">
            {cta.label}
          </Link>
        </div>
      </section>
    </>
  );
}
