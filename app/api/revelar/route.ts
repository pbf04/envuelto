import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendRevealEmail } from "@/lib/mail";

export const maxDuration = 30;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function POST(request: Request) {
  const user = await getUser();
  if (!user?.email) return NextResponse.json({ error: "Inicia sesión para abrir tu cita." }, { status: 401 });

  const body = (await request.json().catch(() => null)) as { id?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  if (!UUID.test(id)) return NextResponse.json({ error: "Cita no válida." }, { status: 400 });

  const admin = createAdminClient();

  // La cita tiene que ser de este usuario
  const { data: cita } = await admin
    .from("citas")
    .select("id, user_id, pistas, estado")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle();
  if (!cita) return NextResponse.json({ error: "No encuentro esa cita." }, { status: 404 });

  const { data: secreto } = await admin
    .from("secretos")
    .select("titulo, autor, portada_url, clave_openlibrary")
    .eq("cita_id", id)
    .maybeSingle();
  if (!secreto) return NextResponse.json({ error: "Esta cita está incompleta." }, { status: 500 });

  if (cita.estado === "propuesta") {
    await admin.from("citas").update({ estado: "aceptada" }).eq("id", id);
  }

  try {
    await sendRevealEmail({
      to: user.email,
      titulo: secreto.titulo,
      autor: secreto.autor,
      portadaUrl: secreto.portada_url,
      clave: secreto.clave_openlibrary,
      pistas: Array.isArray(cita.pistas) ? (cita.pistas as string[]) : [],
    });
  } catch (err) {
    console.error("/api/revelar correo", err);
    return NextResponse.json({ error: "No he podido enviarte el correo. Prueba otra vez en un rato." }, { status: 502 });
  }

  await admin.from("citas").update({ estado: "revelada" }).eq("id", id);
  return NextResponse.json({ ok: true });
}
