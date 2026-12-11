import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { RevelarButton } from "./RevelarButton";

export const metadata: Metadata = { title: "Mi estantería" };

const ESTADOS: Record<string, string> = {
  propuesta: "Sin abrir",
  aceptada: "Aceptada",
  revelada: "Revelada en tu correo",
};

export default async function Estanteria() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/acceso?next=/estanteria");

  // RLS: esta consulta solo devuelve las citas del usuario
  const { data: citas, error } = await supabase
    .from("citas")
    .select("id, pistas, estado, created_at")
    .order("created_at", { ascending: false });

  return (
    <section className="section">
      <div className="wrap">
        <p className="eyebrow">Mi estantería</p>
        <h1>Tus citas anteriores</h1>
        <p className="muted">El título de cada libro solo viaja en el correo de revelación, así la sorpresa no se escapa.</p>

        {error ? <div className="alert alert-error">No hemos podido cargar tu estantería. Prueba a recargar.</div> : null}

        {!error && !citas?.length ? (
          <div className="card" style={{ textAlign: "center", marginTop: 20 }}>
            <p>Todavía no tienes citas. ¿Empezamos?</p>
            <Link href="/chat" className="btn btn-primary">
              Charlar con el librero
            </Link>
          </div>
        ) : null}

        <div className="shelf" style={{ marginTop: 20 }}>
          {citas?.map((c) => (
            <article key={c.id} className={`shelf-item ${c.estado}`}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
                <span className={`badge ${c.estado}`}>{ESTADOS[c.estado] ?? c.estado}</span>
                <time className="small muted" dateTime={c.created_at}>
                  {new Date(c.created_at).toLocaleDateString("es-ES", { day: "numeric", month: "long", year: "numeric" })}
                </time>
              </div>
              <ol>
                {(Array.isArray(c.pistas) ? (c.pistas as string[]) : []).map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
              <RevelarButton id={c.id} estado={c.estado} />
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
