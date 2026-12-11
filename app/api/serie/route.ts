import { NextResponse } from "next/server";
import { createClient, getUser } from "@/lib/supabase/server";
import { parseMessages } from "@/lib/messages";
import { getPerfil } from "@/lib/perfil";
import { generarCitas, AIError, PistasError, SinLibrosError } from "@/lib/cita";
import { MIN_USER_MESSAGES_FOR_CITA } from "@/lib/site";

export const maxDuration = 120;

const CANTIDAD = 3;

/** Una tanda de libros envueltos. Recibe { messages } y devuelve { citas: [{ id, pistas }] }. Sin títulos. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para pedir tus citas." }, { status: 401 });

  const parsed = parseMessages(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  if (parsed.userCount < MIN_USER_MESSAGES_FOR_CITA) {
    return NextResponse.json({ error: "Cuéntale un poco más al librero antes de pedir tus citas." }, { status: 400 });
  }

  try {
    const perfil = await getPerfil(await createClient(), user.id);
    const citas = await generarCitas({ userId: user.id, messages: parsed.messages, perfil, cantidad: CANTIDAD });
    return NextResponse.json({ citas });
  } catch (err) {
    console.error("/api/serie", err);
    if (err instanceof SinLibrosError) {
      return NextResponse.json({ error: "No he encontrado libros que encajen. Cuéntale algo más al librero." }, { status: 404 });
    }
    if (err instanceof PistasError) {
      return NextResponse.json({ error: "No he conseguido envolver los libros sin destripes. Prueba otra vez." }, { status: 502 });
    }
    const msg = err instanceof AIError ? "El librero no ha podido envolver tus libros ahora mismo. Prueba otra vez." : "No se han podido preparar tus citas.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
