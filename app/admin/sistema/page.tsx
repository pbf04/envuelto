import { requireAdmin } from "@/lib/admin";
import { SystemChecks } from "./SystemChecks";

export const metadata = { title: "Sistema · Administración" };

export default async function Sistema() {
  await requireAdmin();
  return (
    <>
      <h1>Sistema</h1>
      <p className="adm-sub">
        Comprueba que Gemini, la voz, Open Library y el correo responden. Pulsar el botón hace una llamada real a cada
        servicio (la de Gemini gasta una cantidad mínima de la cuota).
      </p>
      <SystemChecks />
    </>
  );
}
