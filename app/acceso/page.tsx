import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { AccesoForm } from "./AccesoForm";

export const metadata: Metadata = { title: "Entrar" };

function safeNext(next?: string) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/chat";
}

export default async function Acceso({ searchParams }: { searchParams: Promise<{ next?: string; aviso?: string }> }) {
  const { next, aviso } = await searchParams;
  const destino = safeNext(next);
  if (await getUser()) redirect(destino);

  return (
    <section className="section">
      <div className="wrap">
        <div className="card auth-card">
          <p className="eyebrow">Acceso</p>
          <h1 style={{ fontSize: "2rem" }}>Vuelve a tu cita</h1>
          {aviso === "confirmacion" ? (
            <div className="alert alert-info" style={{ marginBottom: 16 }}>
              Si ya has abierto el enlace del correo, tu cuenta está confirmada: entra con tu correo y contraseña. Si el enlace ha
              caducado, regístrate de nuevo.
            </div>
          ) : null}
          <AccesoForm next={destino} />
          <p className="small muted" style={{ marginTop: 18, marginBottom: 0 }}>
            ¿Primera vez? <Link href="/registro">Crea tu cuenta</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
