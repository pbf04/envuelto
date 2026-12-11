import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { RegistroForm } from "./RegistroForm";

export const metadata: Metadata = { title: "Crea tu cuenta" };

export default async function Registro() {
  if (await getUser()) redirect("/chat");
  return (
    <section className="section">
      <div className="wrap">
        <div className="card auth-card">
          <p className="eyebrow">Registro</p>
          <h1 style={{ fontSize: "2rem" }}>Pide tu cita a ciegas</h1>
          <p className="muted">Necesitamos tu correo para enviarte el libro cuando aceptes la cita.</p>
          <RegistroForm />
          <p className="small muted" style={{ marginTop: 18, marginBottom: 0 }}>
            ¿Ya tienes cuenta? <Link href="/acceso">Entra</Link>
          </p>
        </div>
      </div>
    </section>
  );
}
