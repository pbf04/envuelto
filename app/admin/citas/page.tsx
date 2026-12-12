import { requireAdmin, fechaCorta } from "@/lib/admin";
import { forbiddenTerms, findSpoiler } from "@/lib/pistas";

export const metadata = { title: "Citas y libros · Administración" };

const ESTADOS = ["propuesta", "aceptada", "revelada"] as const;

export default async function Citas({ searchParams }: { searchParams: Promise<{ estado?: string }> }) {
  const { estado } = await searchParams;
  const { db } = await requireAdmin();
  const filtro = ESTADOS.find((e) => e === estado);

  let q = db.from("citas").select("id, user_id, pistas, estado, created_at").order("created_at", { ascending: false }).limit(100);
  if (filtro) q = q.eq("estado", filtro);
  const { data: citas } = await q;

  const ids = (citas ?? []).map((c) => c.id);
  const [secretosRes, usuariosRes] = await Promise.all([
    ids.length ? db.from("secretos").select("cita_id, titulo, autor, clave_openlibrary").in("cita_id", ids) : Promise.resolve({ data: [] }),
    db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
  ]);
  const secretos = new Map((secretosRes.data ?? []).map((s) => [s.cita_id, s]));
  const correos = new Map((usuariosRes.data?.users ?? []).map((u) => [u.id, u.email ?? "(sin correo)"]));

  return (
    <>
      <h1>Citas y libros</h1>
      <p className="adm-sub">Las 100 más recientes. Aquí se ve el libro secreto: es solo para administradores.</p>

      <nav className="adm-filters" aria-label="Filtrar por estado">
        <a href="/admin/citas" className={!filtro ? "on" : ""}>Todas</a>
        {ESTADOS.map((e) => (
          <a key={e} href={`/admin/citas?estado=${e}`} className={filtro === e ? "on" : ""}>
            {e[0].toUpperCase() + e.slice(1)}s
          </a>
        ))}
      </nav>

      <div className="adm-list">
        {(citas ?? []).map((c) => {
          const s = secretos.get(c.id);
          const pistas = Array.isArray(c.pistas) ? (c.pistas as string[]) : [];
          const destripe = s ? findSpoiler(pistas, forbiddenTerms({ title: s.titulo, authors: [s.autor], people: [] })) : null;
          return (
            <article key={c.id} className="adm-item">
              <header>
                <span className={`adm-tag ${c.estado}`}>{c.estado}</span>
                <span className="adm-item-meta">{fechaCorta(c.created_at)} · {correos.get(c.user_id) ?? "cuenta borrada"}</span>
              </header>
              <p className="adm-book">
                {s ? (
                  <>
                    <strong>{s.titulo}</strong> — {s.autor}{" "}
                    <a href={`https://openlibrary.org${s.clave_openlibrary}`} target="_blank" rel="noreferrer noopener">Open Library ↗</a>
                  </>
                ) : (
                  <em>Sin libro asociado</em>
                )}
              </p>
              {destripe && <p className="adm-msg error">⚠ Las pistas contienen «{destripe}», que revela el libro.</p>}
              <ol className="adm-clues">
                {pistas.map((p, i) => (
                  <li key={i}>{p}</li>
                ))}
              </ol>
            </article>
          );
        })}
        {!citas?.length && <p className="adm-sub">No hay citas todavía.</p>}
      </div>
    </>
  );
}
