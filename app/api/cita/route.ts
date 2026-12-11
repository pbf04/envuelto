import { NextResponse } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { parseMessages, transcript } from "@/lib/messages";
import { complete, extractJson, AIError } from "@/lib/ai";
import { searchBooks, getWork, coverUrl, type Candidate } from "@/lib/openlibrary";
import { forbiddenTerms, findSpoiler, validPistas } from "@/lib/pistas";
import { MIN_USER_MESSAGES_FOR_CITA } from "@/lib/site";

export const maxDuration = 90;

type Plan = { perfil?: string; busquedas?: { q?: string; subject?: string }[]; prefiere_espanol?: boolean };

const PLAN_SYSTEM = `Eres el documentalista de un servicio de citas a ciegas con libros. Lee la conversación entre el librero y el lector y prepara búsquedas para la API de Open Library.

Responde SOLO con JSON válido, sin texto alrededor, con esta forma:
{"perfil":"2-3 frases sobre lo que busca el lector","prefiere_espanol":true,"busquedas":[{"subject":"..."},{"q":"..."}]}

Reglas para "busquedas" (entre 3 y 5):
- Usa sobre todo "subject" con temas o géneros que existan en Open Library. Funcionan mejor en inglés (p. ej. "mystery", "historical fiction", "humor", "friendship", "science fiction", "family", "grief"), aunque puedes incluir alguno en español ("novela", "misterio", "amor").
- "q" sirve para palabras clave libres (2-4 palabras), no para títulos.
- No busques los libros que el lector dice haber leído ya.
- "prefiere_espanol" es false solo si el lector dice que lee en inglés u otro idioma.`;

const CHOOSE_SYSTEM = `Eres un librero que elige UN libro para una cita a ciegas. Solo puedes elegir entre los candidatos de la lista (resultados reales de Open Library). No inventes libros.
Evita los libros que el lector dice haber leído ya. Prefiere obras con portada y, si el lector lee en español, con edición en español (idiomas incluye "spa").
Responde SOLO con JSON: {"clave":"/works/OL...W","motivo":"una frase sobre por qué encaja"}`;

const PISTAS_SYSTEM = `Escribes las tres pistas de un «libro envuelto» para una cita a ciegas. Son lo único que el lector verá antes de decidir si acepta la cita.

Reglas estrictas:
- Exactamente 3 pistas, en español, de una o dos frases cada una (máximo 200 caracteres).
- PROHIBIDO mencionar el título (ni parte de él), el autor, los nombres de personajes o lugares inventados, la portada, la saga o el final. Nada de giros ni desenlaces.
- Pista 1: el ambiente o la sensación que deja. Pista 2: de qué va el planteamiento inicial, sin nombres. Pista 3: por qué encaja con este lector en concreto.
- Usa solo la información que te doy sobre el libro; si es escasa, sé evocador pero no inventes hechos de la trama.
Responde SOLO con JSON: {"pistas":["...","...","..."]}`;

function dedupe(list: Candidate[]) {
  const seen = new Set<string>();
  return list.filter((c) => (seen.has(c.key) ? false : (seen.add(c.key), true)));
}

async function findCandidates(plan: Plan, excluded: Set<string>) {
  const busquedas = (plan.busquedas ?? []).filter((b) => b && (b.q || b.subject)).slice(0, 5);
  if (!busquedas.length) busquedas.push({ subject: "fiction" }, { subject: "novela" });
  const spanish = plan.prefiere_espanol !== false;

  let results = (await Promise.all(busquedas.map((b) => searchBooks({ ...b, spanishOnly: spanish })))).flat();
  results = dedupe(results).filter((c) => !excluded.has(c.key));

  // Pocas obras en español: ampliamos sin filtro de idioma.
  if (results.length < 6) {
    const more = (await Promise.all(busquedas.map((b) => searchBooks({ ...b, spanishOnly: false })))).flat();
    results = dedupe([...results, ...more]).filter((c) => !excluded.has(c.key));
  }

  // Con portada primero; máximo 25 candidatos para el modelo.
  return results.sort((a, b) => Number(!!b.coverId) - Number(!!a.coverId)).slice(0, 25);
}

async function previousKeys(userId: string) {
  const admin = createAdminClient();
  const { data: citas } = await admin.from("citas").select("id").eq("user_id", userId);
  const ids = (citas ?? []).map((c) => c.id as string);
  if (!ids.length) return new Set<string>();
  const { data: secretos } = await admin.from("secretos").select("clave_openlibrary").in("cita_id", ids);
  return new Set((secretos ?? []).map((s) => s.clave_openlibrary as string));
}

export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Inicia sesión para pedir tu cita." }, { status: 401 });

  const body = await request.json().catch(() => null);
  const parsed = parseMessages(body);
  if (!parsed.ok) return NextResponse.json({ error: parsed.error }, { status: parsed.status });
  if (parsed.userCount < MIN_USER_MESSAGES_FOR_CITA) {
    return NextResponse.json({ error: "Cuéntale un poco más al librero antes de pedir tu cita." }, { status: 400 });
  }

  const conversacion = transcript(parsed.messages);

  try {
    // 1. Plan de búsqueda a partir de la conversación
    const planText = await complete({
      system: PLAN_SYSTEM,
      messages: [{ role: "user", content: `Conversación:\n${conversacion}` }],
      maxTokens: 400,
      temperature: 0.4,
    });
    const plan = extractJson<Plan>(planText) ?? {};

    // 2. Búsqueda en Open Library (sin repetir libros que ya tuvo este usuario)
    const excluded = await previousKeys(user.id);
    let candidates = await findCandidates(plan, excluded);
    if (!candidates.length) candidates = await findCandidates({ busquedas: [{ subject: "fiction" }] }, excluded);
    if (!candidates.length) {
      return NextResponse.json({ error: "No he encontrado libros que encajen. Cuéntale algo más al librero." }, { status: 404 });
    }

    // 3. El modelo elige solo entre resultados reales
    const lista = candidates
      .map(
        (c) =>
          `- clave: ${c.key} | título: ${c.title} | autor: ${c.authors.join(", ")} | año: ${c.year ?? "?"} | portada: ${c.coverId ? "sí" : "no"} | idiomas: ${c.languages.join(", ") || "?"} | temas: ${c.subjects.slice(0, 6).join(", ")}`,
      )
      .join("\n");
    const choiceText = await complete({
      system: CHOOSE_SYSTEM,
      messages: [{ role: "user", content: `Perfil: ${plan.perfil ?? ""}\n\nConversación:\n${conversacion}\n\nCandidatos:\n${lista}` }],
      maxTokens: 200,
      temperature: 0.5,
    });
    const choice = extractJson<{ clave?: string; motivo?: string }>(choiceText);
    const libro = candidates.find((c) => c.key === choice?.clave) ?? candidates[0];

    // 4. Pistas sin destripes (se comprueban en el servidor)
    const work = await getWork(libro.key);
    const terms = forbiddenTerms({ title: libro.title, authors: libro.authors, people: work.people });
    const info = [
      `Título (NO mencionar): ${libro.title}`,
      `Autor (NO mencionar): ${libro.authors.join(", ")}`,
      work.people.length ? `Personajes (NO mencionar): ${work.people.join(", ")}` : "",
      `Año: ${libro.year ?? "desconocido"}`,
      `Temas: ${[...new Set([...work.subjects, ...libro.subjects])].slice(0, 15).join(", ")}`,
      work.places.length ? `Lugares: ${work.places.join(", ")}` : "",
      work.description ? `Descripción: ${work.description}` : "",
      `Por qué encaja: ${choice?.motivo ?? ""}`,
      `Perfil del lector: ${plan.perfil ?? ""}`,
    ]
      .filter(Boolean)
      .join("\n");

    let pistas: string[] | null = null;
    let feedback = "";
    for (let intento = 0; intento < 3 && !pistas; intento++) {
      const text = await complete({
        system: PISTAS_SYSTEM,
        messages: [{ role: "user", content: `${info}${feedback}` }],
        maxTokens: 400,
        temperature: 0.8,
      });
      const value = extractJson<{ pistas?: unknown }>(text)?.pistas;
      if (!validPistas(value)) {
        feedback = "\n\nTu respuesta anterior no tenía el formato correcto: devuelve exactamente 3 pistas en JSON.";
        continue;
      }
      const spoiler = findSpoiler(value, terms);
      if (spoiler) {
        feedback = `\n\nTu respuesta anterior mencionaba «${spoiler}», que está prohibido. Reescribe las tres pistas sin eso.`;
        continue;
      }
      pistas = value.map((p) => p.trim());
    }
    if (!pistas) {
      return NextResponse.json({ error: "No he conseguido envolver el libro sin destripes. Prueba otra vez." }, { status: 502 });
    }

    // 5. Guardar: pistas en citas, el resto en secretos (solo servidor)
    const admin = createAdminClient();
    const { data: cita, error: citaError } = await admin
      .from("citas")
      .insert({ user_id: user.id, pistas, estado: "propuesta" })
      .select("id")
      .single();
    if (citaError || !cita) throw citaError ?? new Error("No se creó la cita");

    const { error: secretoError } = await admin.from("secretos").insert({
      cita_id: cita.id,
      titulo: libro.title,
      autor: libro.authors.join(", "),
      portada_url: coverUrl(libro.coverId),
      clave_openlibrary: libro.key,
    });
    if (secretoError) {
      await admin.from("citas").delete().eq("id", cita.id);
      throw secretoError;
    }

    // Solo id y pistas: el título nunca sale del servidor aquí
    return NextResponse.json({ id: cita.id, pistas });
  } catch (err) {
    console.error("/api/cita", err);
    const msg =
      err instanceof AIError ? "El librero no ha podido envolver tu libro ahora mismo. Prueba otra vez." : "No se ha podido preparar tu cita.";
    return NextResponse.json({ error: msg }, { status: 502 });
  }
}
