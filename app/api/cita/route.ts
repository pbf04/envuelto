import { NextResponse } from "next/server";
import { createClient, getUser } from "@/lib/supabase/server";
import { parseMessages } from "@/lib/messages";
import { getPerfil } from "@/lib/perfil";
import { generarCitas, AIError, PistasError, SinLibrosError } from "@/lib/cita";
import { MIN_USER_MESSAGES_FOR_CITA } from "@/lib/site";

export const maxDuration = 90;

/** Un solo libro envuelto. Contrato acordado: recibe { messages } y devuelve { id, pistas }. */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para pedir tu cita." }, { status: 401 });

  const parsed = parseMessages(await request.json().catch(() => null));
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  if (parsed.userCount < MIN_USER_MESSAGES_FOR_CITA) {
    return NextResponse.json({ error: "Cuéntale un poco más al librero antes de pedir tu cita." }, { status: 400 });
  }

  try {
    const perfil = await getPerfil(await createClient(), user.id);
    const [cita] = await generarCitas({ userId: user.id, messages: parsed.messages, perfil, cantidad: 1 });
    // Solo id y pistas: el título nunca sale del servidor aquí
    return NextResponse.json({ id: cita.id, pistas: cita.pistas });
  } catch (err) {
    console.error("/api/cita", err);
    if (err instanceof SinLibrosError) {
      return NextResponse.json({ error: "No he encontrado libros que encajen. Cuéntale algo más al librero." }, { status: 404 });
    }
    if (err instanceof PistasError) {
      return NextResponse.json({ error: "No he conseguido envolver el libro sin destripes. Prueba otra vez." }, { status: 502 });
    }
    const msg = err instanceof AIError ? "El librero no ha podido envolver tu libro ahora mismo. Prueba otra vez." : "No se ha podido preparar tu cita.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
