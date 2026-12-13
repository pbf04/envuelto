import { DEMO_USUARIOS } from "@/lib/demo";

export const metadata = { title: "Usuarios · Demo" };

export default function UsuariosDemo() {
  return (
    <>
      <h1>Usuarios</h1>
      <p className="adm-sub">{DEMO_USUARIOS.length} cuentas de ejemplo. En el panel real aquí se puede bloquear o borrar una cuenta.</p>
      <div className="adm-table-wrap">
        <table className="adm-table">
          <thead>
            <tr><th>Correo</th><th>Estado</th><th>Creada</th><th>Último acceso</th><th>Citas</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {DEMO_USUARIOS.map((u) => (
              <tr key={u.correo}>
                <td data-label="Correo"><strong>{u.correo}</strong></td>
                <td data-label="Estado">
                  {u.admin && <span className="adm-tag admin">admin</span>}
                  <span className={`adm-tag ${u.confirmado ? "ok" : "warn"}`}>{u.confirmado ? "confirmado" : "sin confirmar"}</span>
                  {u.onboarding && <span className="adm-tag">onboarding</span>}
                </td>
                <td data-label="Creada">{u.creada}</td>
                <td data-label="Último acceso">{u.acceso ?? "—"}</td>
                <td data-label="Citas">{u.citas}</td>
                <td data-label="Acciones" className="adm-actions">
                  <button type="button" disabled title="Desactivado en la demo">Bloquear</button>
                  <button type="button" disabled title="Desactivado en la demo">Borrar…</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
