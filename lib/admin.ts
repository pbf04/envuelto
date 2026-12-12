import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

/** Correos con acceso al panel (tabla admin_emails). */
export async function correosAdmin(db: ReturnType<typeof createAdminClient>) {
  const { data } = await db.from("admin_emails").select("email");
  return new Set((data ?? []).map((r) => r.email.toLowerCase()));
}

/**
 * Exige una sesión de administrador. Sin sesión, lleva al acceso; si la cuenta no es admin
 * responde 404 para no revelar que el panel existe.
 * Se llama en el layout y también al principio de CADA acción del servidor.
 */
export async function requireAdmin() {
  const user = await getUser();
  if (!user) redirect("/acceso?next=/admin");
  const email = user.email?.toLowerCase();
  if (!email || !user.email_confirmed_at) notFound();
  const db = createAdminClient();
  const { data } = await db.from("admin_emails").select("email").eq("email", email).maybeSingle();
  if (!data) notFound();
  return { user, db };
}

export type AdminUser = {
  id: string;
  email: string;
  confirmado: boolean;
  creado: string;
  ultimoAcceso: string | null;
  bloqueado: boolean;
  esAdmin: boolean;
  tienePerfil: boolean;
  citas: number;
};

export function fechaCorta(iso: string | null | undefined) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Europe/Madrid",
  });
}
