import { requireAdmin } from "@/lib/admin";

export const metadata = { title: "Resumen · Administración" };

const DIAS = 14;

function clave(d: Date) {
  return d.toLocaleDateString("sv-SE", { timeZone: "Europe/Madrid" });
}

export default async function Resumen() {
  const { db } = await requireAdmin();
  const desde = new Date(Date.now() - DIAS * 24 * 3600 * 1000).toISOString();

  const contar = async (tabla: string, estado?: string) => {
    let q = db.from(tabla).select("*", { count: "exact", head: true });
    if (estado) q = q.eq("estado", estado);
    const { count } = await q;
    return count ?? 0;
  };

  const [usuariosRes, perfiles, citas, propuestas, aceptadas, reveladas, citasRecientes] = await Promise.all([
    db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    contar("perfiles"),
    contar("citas"),
    contar("citas", "propuesta"),
    contar("citas", "aceptada"),
    contar("citas", "revelada"),
    db.from("citas").select("created_at, user_id").gte("created_at", desde).limit(5000),
  ]);

  const usuarios = usuariosRes.data?.users ?? [];
  const confirmados = usuarios.filter((u) => u.email_confirmed_at).length;
  const nuevosSemana = usuarios.filter((u) => Date.now() - new Date(u.created_at).getTime() < 7 * 24 * 3600 * 1000).length;
  const conCita = new Set((citasRecientes.data ?? []).map((c) => c.user_id)).size;

  const porDia = new Map<string, number>();
  for (let i = DIAS - 1; i >= 0; i--) porDia.set(clave(new Date(Date.now() - i * 24 * 3600 * 1000)), 0);
  for (const c of citasRecientes.data ?? []) {
    const k = clave(new Date(c.created_at));
    if (porDia.has(k)) porDia.set(k, (porDia.get(k) ?? 0) + 1);
  }
  const serie = [...porDia.entries()];
  const max = Math.max(1, ...serie.map(([, n]) => n));

  const aceptacion = citas ? Math.round(((aceptadas + reveladas) / citas) * 100) : 0;

  return (
    <>
      <h1>Resumen</h1>
      <p className="adm-sub">Cómo va Envuelto ahora mismo.</p>

      <section className="adm-cards" aria-label="Cifras principales">
        <Card titulo="Usuarios" valor={usuarios.length} nota={`${confirmados} con el correo confirmado`} />
        <Card titulo="Nuevos (7 días)" valor={nuevosSemana} nota="Cuentas creadas esta semana" />
        <Card titulo="Con onboarding" valor={perfiles} nota="Han rellenado su perfil de lectura" />
        <Card titulo="Citas creadas" valor={citas} nota={`${conCita} personas distintas en 14 días`} />
        <Card titulo="Aceptadas o reveladas" valor={aceptadas + reveladas} nota={`${aceptacion}% de las citas`} />
        <Card titulo="Reveladas" valor={reveladas} nota="Libro enviado por correo" />
      </section>

      <section className="adm-panel">
        <h2>Citas por día (últimos {DIAS} días)</h2>
        <div className="adm-bars" role="img" aria-label="Gráfico de citas creadas por día">
          {serie.map(([dia, n]) => (
            <div key={dia} className="adm-bar">
              <span className="adm-bar-n">{n}</span>
              <span className="adm-bar-fill" style={{ height: `${Math.max((n / max) * 100, n ? 6 : 2)}%` }} />
              <span className="adm-bar-d">{dia.slice(8)}/{dia.slice(5, 7)}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="adm-panel">
        <h2>Estado de las citas</h2>
        <ul className="adm-split">
          <li><span className="adm-dot propuesta" /> Propuestas <strong>{propuestas}</strong></li>
          <li><span className="adm-dot aceptada" /> Aceptadas <strong>{aceptadas}</strong></li>
          <li><span className="adm-dot revelada" /> Reveladas <strong>{reveladas}</strong></li>
        </ul>
        {usuarios.length >= 1000 && <p className="adm-note">Se muestran como máximo los primeros 1000 usuarios.</p>}
      </section>
    </>
  );
}

function Card({ titulo, valor, nota }: { titulo: string; valor: number; nota: string }) {
  return (
    <div className="adm-card">
      <span className="adm-card-t">{titulo}</span>
      <strong className="adm-card-v">{valor.toLocaleString("es-ES")}</strong>
      <span className="adm-card-n">{nota}</span>
    </div>
  );
}
