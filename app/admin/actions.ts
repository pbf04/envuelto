"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import nodemailer from "nodemailer";
import { correosAdmin, requireAdmin } from "@/lib/admin";
import { complete } from "@/lib/ai";
import { searchBooks } from "@/lib/openlibrary";
import { elevenHeaders } from "@/lib/voz";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function volver(mensaje: string, tipo: "ok" | "error" = "ok"): never {
  redirect(`/admin/usuarios?${tipo}=${encodeURIComponent(mensaje)}`);
}

function idDe(formData: FormData) {
  const id = String(formData.get("id") ?? "");
  return UUID.test(id) ? id : null;
}

async function esAdminUsuario(db: Awaited<ReturnType<typeof requireAdmin>>["db"], id: string) {
  const { data } = await db.auth.admin.getUserById(id);
  const email = data.user?.email?.toLowerCase();
  return !!email && (await correosAdmin(db)).has(email);
}

/** Bloquea o desbloquea una cuenta (no puede iniciar sesión mientras esté bloqueada). */
export async function bloquearUsuario(formData: FormData) {
  const { user, db } = await requireAdmin();
  const id = idDe(formData);
  const bloquear = formData.get("bloquear") === "1";
  if (!id) volver("Usuario no válido.", "error");
  if (id === user.id) volver("No puedes bloquear tu propia cuenta.", "error");
  if (await esAdminUsuario(db, id)) volver("Esa cuenta es de administrador: no se puede bloquear ni borrar desde el panel.", "error");

  const { error } = await db.auth.admin.updateUserById(id, { ban_duration: bloquear ? "876000h" : "none" });
  if (error) volver("No se ha podido cambiar el bloqueo.", "error");
  revalidatePath("/admin/usuarios");
  volver(bloquear ? "Cuenta bloqueada." : "Cuenta desbloqueada.");
}

/** Borra una cuenta y todos sus datos (perfil, citas, libros secretos). Exige escribir su correo. */
export async function borrarUsuario(formData: FormData) {
  const { user, db } = await requireAdmin();
  const id = idDe(formData);
  const confirmacion = String(formData.get("confirmacion") ?? "").trim().toLowerCase();
  if (!id) volver("Usuario no válido.", "error");
  if (id === user.id) volver("No puedes borrar tu propia cuenta.", "error");
  if (await esAdminUsuario(db, id)) volver("Esa cuenta es de administrador: no se puede bloquear ni borrar desde el panel.", "error");

  const { data, error: getError } = await db.auth.admin.getUserById(id);
  if (getError || !data.user) volver("No encuentro esa cuenta.", "error");
  if ((data.user.email ?? "").toLowerCase() !== confirmacion) {
    volver("El correo escrito no coincide: no se ha borrado nada.", "error");
  }

  const { error } = await db.auth.admin.deleteUser(id);
  if (error) volver("No se ha podido borrar la cuenta.", "error");
  revalidatePath("/admin", "layout");
  volver("Cuenta borrada con todos sus datos.");
}

export type Comprobacion = { nombre: string; estado: "ok" | "aviso" | "error"; detalle: string };

async function medir<T>(fn: () => Promise<T>) {
  const t0 = Date.now();
  const valor = await fn();
  return { valor, ms: Date.now() - t0 };
}

function codigoError(err: unknown) {
  // Nunca se muestran mensajes completos: podrían incluir datos de configuración.
  const e = err as { code?: string; name?: string };
  return e?.code || e?.name || "error";
}

/** Comprueba las conexiones externas. Solo muestra estados, nunca valores de claves. */
export async function comprobarSistema(): Promise<Comprobacion[]> {
  await requireAdmin();
  const out: Comprobacion[] = [];

  const variables = [
    "NEXT_PUBLIC_SUPABASE_URL",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY",
    "SUPABASE_SECRET_KEY",
    "AI_API_KEY",
    "ELEVENLABS_API_KEY",
    "SMTP_HOST",
    "SMTP_PORT",
    "SMTP_USER",
    "SMTP_PASS",
    "SMTP_FROM",
  ];
  const faltan = variables.filter((v) => !process.env[v]);
  out.push({
    nombre: "Variables de entorno",
    estado: faltan.length ? "error" : "ok",
    detalle: faltan.length ? `Faltan: ${faltan.join(", ")}` : `Las ${variables.length} están definidas`,
  });

  const [ia, voz, openlibrary, correo] = await Promise.all([
    medir(() => complete({ system: "Responde solo: ok", messages: [{ role: "user", content: "hola" }], maxTokens: 5 }))
      .then((r): Comprobacion => ({ nombre: "Gemini (IA)", estado: "ok", detalle: `Responde en ${r.ms} ms` }))
      .catch((e): Comprobacion => ({ nombre: "Gemini (IA)", estado: "error", detalle: `Falla (${codigoError(e)}). Mira los registros de Vercel.` })),

    medir(async () => {
      const res = await fetch("https://api.elevenlabs.io/v1/user/subscription", {
        headers: elevenHeaders(),
        cache: "no-store",
        signal: AbortSignal.timeout(10_000),
      });
      return { status: res.status, data: res.ok ? ((await res.json()) as { character_count?: number; character_limit?: number }) : null };
    })
      .then((r): Comprobacion => {
        if (r.valor.data && typeof r.valor.data.character_limit === "number") {
          const usados = r.valor.data.character_count ?? 0;
          const limite = r.valor.data.character_limit;
          const quedan = Math.max(limite - usados, 0);
          return {
            nombre: "ElevenLabs (voz)",
            estado: quedan <= 0 ? "error" : quedan < limite * 0.1 ? "aviso" : "ok",
            detalle: `Créditos usados: ${usados.toLocaleString("es-ES")} de ${limite.toLocaleString("es-ES")}`,
          };
        }
        if (r.valor.status === 401) {
          return { nombre: "ElevenLabs (voz)", estado: "aviso", detalle: "La clave es válida pero no puede leer el saldo. Puede que la voz funcione igualmente." };
        }
        return { nombre: "ElevenLabs (voz)", estado: "error", detalle: `Respuesta inesperada (${r.valor.status})` };
      })
      .catch((e): Comprobacion => ({ nombre: "ElevenLabs (voz)", estado: "error", detalle: `Falla (${codigoError(e)})` })),

    medir(() => searchBooks({ q: "don quijote", limit: 3 }))
      .then((r): Comprobacion => ({ nombre: "Open Library", estado: r.valor.length ? "ok" : "aviso", detalle: `${r.valor.length} resultados en ${r.ms} ms` }))
      .catch((e): Comprobacion => ({ nombre: "Open Library", estado: "error", detalle: `Falla (${codigoError(e)})` })),

    medir(async () => {
      const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
      if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) throw Object.assign(new Error("config"), { code: "FALTA_CONFIG" });
      const port = Number(SMTP_PORT);
      const t = nodemailer.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465,
        requireTLS: port !== 465 && port !== 25,
        connectionTimeout: 8_000,
        greetingTimeout: 8_000,
        socketTimeout: 8_000,
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      });
      await t.verify();
    })
      .then((r): Comprobacion => ({ nombre: "Correo (SMTP)", estado: "ok", detalle: `Conexión y contraseña correctas (${r.ms} ms)` }))
      .catch((e): Comprobacion => {
        const code = codigoError(e);
        const pista = code === "EAUTH" ? "usuario o contraseña rechazados" : code === "EDNS" || code === "ESOCKET" ? "servidor o puerto incorrectos" : "revisa SMTP_*";
        return { nombre: "Correo (SMTP)", estado: "error", detalle: `Falla (${code}): ${pista}` };
      }),
  ]);

  out.push(ia, voz, openlibrary, correo);
  return out;
}
