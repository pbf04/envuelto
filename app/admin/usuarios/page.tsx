import { requireAdmin, correosAdmin, fechaCorta, type AdminUser } from "@/lib/admin";
import { bloquearUsuario, borrarUsuario } from "../actions";

export const metadata = { title: "Usuarios · Administración" };

export default async function Usuarios({ searchParams }: { searchParams: Promise<{ ok?: string; error?: string; q?: string }> }) {
  const { ok, error, q } = await searchParams;
  const { user: yo, db } = await requireAdmin();

  const [usuariosRes, perfilesRes, admins, citasRes] = await Promise.all([
    db.auth.admin.listUsers({ page: 1, perPage: 1000 }),
    db.from("perfiles").select("user_id"),
    correosAdmin(db),
    db.from("citas").select("user_id").limit(10000),
  ]);

  const perfiles = new Set((perfilesRes.data ?? []).map((p) => p.user_id));
  const citasPor = new Map<string, number>();
  for (const c of citasRes.data ?? []) citasPor.set(c.user_id, (citasPor.get(c.user_id) ?? 0) + 1);

  const filtro = (q ?? "").trim().toLowerCase().slice(0, 80);
  const usuarios: AdminUser[] = (usuariosRes.data?.users ?? [])
    .map((u) => ({
      id: u.id,
      email: u.email ?? "(sin correo)",
      confirmado: !!u.email_confirmed_at,
      creado: u.created_at,
      ultimoAcceso: u.last_sign_in_at ?? null,
      bloqueado: !!u.banned_until && new Date(u.banned_until) > new Date(),
      esAdmin: admins.has((u.email ?? "").toLowerCase()),
      tienePerfil: perfiles.has(u.id),
      citas: citasPor.get(u.id) ?? 0,
    }))
    .filter((u) => !filtro || u.email.toLowerCase().includes(filtro))
    .sort((a, b) => b.creado.localeCompare(a.creado));

  return (
    <>
      <h1>Usuarios</h1>
      <p className="adm-sub">{usuarios.length} cuentas{filtro ? ` que coinciden con «${filtro}»` : ""}.</p>

      {ok && <p className="adm-msg ok" role="status">{ok}</p>}
      {error && <p className="adm-msg error" role="alert">{error}</p>}

      <form className="adm-search" action="/admin/usuarios" method="get">
        <input type="search" name="q" defaultValue={q ?? ""} placeholder="Buscar por correo…" maxLength={80} />
        <button type="submit">Buscar</button>
      </form>

      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr>
              <th>Correo</th>
              <th>Estado</th>
              <th>Creada</th>
              <th>Último acceso</th>
              <th>Citas</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => {
              const soyYo = u.id === yo.id;
              return (
                <tr key={u.id}>
                  <td data-label="Correo">
                    <strong>{u.email}</strong>
                    {soyYo && <span className="adm-tag">tú</span>}
                  </td>
                  <td data-label="Estado">
                    {u.esAdmin && <span className="adm-tag admin">admin</span>}
                    <span className={`adm-tag ${u.confirmado ? "ok" : "warn"}`}>{u.confirmado ? "confirmado" : "sin confirmar"}</span>
                    {u.bloqueado && <span className="adm-tag bad">bloqueado</span>}
                    {u.tienePerfil && <span className="adm-tag">onboarding</span>}
                  </td>
                  <td data-label="Creada">{fechaCorta(u.creado)}</td>
                  <td data-label="Último acceso">{fechaCorta(u.ultimoAcceso)}</td>
                  <td data-label="Citas">{u.citas}</td>
                  <td data-label="Acciones" className="adm-actions">
                    {!soyYo && (
                      <>
                        {!u.esAdmin && (
                          <>
                            <form action={bloquearUsuario}>
                              <input type="hidden" name="id" value={u.id} />
                              <input type="hidden" name="bloquear" value={u.bloqueado ? "0" : "1"} />
                              <button type="submit">{u.bloqueado ? "Desbloquear" : "Bloquear"}</button>
                            </form>
                            <details className="adm-danger">
                              <summary>Borrar…</summary>
                              <form action={borrarUsuario}>
                                <p>Se borran su cuenta, su perfil y todas sus citas. No se puede deshacer. Escribe su correo para confirmar:</p>
                                <input type="hidden" name="id" value={u.id} />
                                <input type="email" name="confirmacion" required placeholder={u.email} autoComplete="off" />
                                <button type="submit" className="danger">Borrar para siempre</button>
                              </form>
                            </details>
                          </>
                        )}
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
            {!usuarios.length && (
              <tr>
                <td colSpan={6}>No hay usuarios que mostrar.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
