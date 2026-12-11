import { NextResponse } from "next/server";
import { createClient, getUser } from "@/lib/supabase/server";
import { parsePerfil } from "@/lib/perfil";

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para guardar tu perfil." }, { status: 401 });

  const perfil = parsePerfil(await request.json().catch(() => null));
  if (!perfil) return NextResponse.json({ error: "Perfil no válido." }, { status: 400 });

  // Con la sesión del usuario: RLS solo permite escribir su propia fila
  const supabase = await createClient();
  const { error } = await supabase
    .from("perfiles")
    .upsert({ user_id: user.id, ...perfil, updated_at: new Date().toISOString() }, { onConflict: "user_id" });
  if (error) {
    console.error("/api/perfil", error);
    return NextResponse.json({ error: "No se ha podido guardar tu perfil." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
