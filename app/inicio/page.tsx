import "../admin/admin.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Elige tu entrada",
  description: "Entra a Envuelto como usuario o prueba el panel de administración de demostración.",
};

export default function Inicio() {
  return (
    <section className="adm" style={{ background: "transparent", minHeight: "auto" }}>
      <div className="adm-main" style={{ maxWidth: 820, textAlign: "center" }}>
        <h1>¿Cómo quieres entrar?</h1>
        <p className="adm-sub" style={{ margin: "0 auto 26px" }}>
          Elige una de las dos opciones. Las dos están abiertas a todo el mundo.
        </p>
        <div className="adm-cards" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))" }}>
          <div className="adm-card" style={{ alignItems: "center", textAlign: "center", gap: 10, padding: 24 }}>
            <span className="adm-card-t">Para lectores</span>
            <strong className="adm-card-v" style={{ fontSize: "1.5rem" }}>Soy usuario</strong>
            <span className="adm-card-n">Pide tu cita a ciegas con un libro.</span>
            <Link href="/" className="adm-btn" style={{ textDecoration: "none", color: "#fff", marginTop: 6 }}>
              Entrar a la web
            </Link>
          </div>
          <div className="adm-card" style={{ alignItems: "center", textAlign: "center", gap: 10, padding: 24 }}>
            <span className="adm-card-t">Para el equipo</span>
            <strong className="adm-card-v" style={{ fontSize: "1.5rem" }}>Soy administrador</strong>
            <span className="adm-card-n">Recorre el panel con datos de ejemplo. Solo lectura.</span>
            <Link href="/demo-admin" className="adm-btn" style={{ textDecoration: "none", color: "#fff", marginTop: 6 }}>
              Ver el panel (demo)
            </Link>
          </div>
        </div>
        <p className="adm-note" style={{ marginTop: 22 }}>
          ¿Eres del equipo y necesitas el panel real? <Link href="/admin">Acceso con cuenta de administrador</Link>
        </p>
      </div>
    </section>
  );
}
