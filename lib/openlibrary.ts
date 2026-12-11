import "server-only";
import { SITE } from "@/lib/site";

const BASE = "https://openlibrary.org";

/** Correo de contacto para el User-Agent: se saca de SMTP_FROM («Nombre <correo>» o «correo»). */
function contactEmail() {
  const from = process.env.SMTP_FROM ?? "";
  const match = from.match(/<([^>]+)>/);
  const email = (match ? match[1] : from).trim();
  return email.includes("@") ? email : SITE.contactEmail;
}

function headers() {
  return {
    "User-Agent": `${SITE.name}/1.0 (${contactEmail()})`,
    Accept: "application/json",
  };
}

export type Candidate = {
  key: string; // /works/OL...W
  title: string;
  authors: string[];
  year?: number;
  coverId?: number;
  subjects: string[];
  languages: string[];
};

type SearchDoc = {
  key?: string;
  title?: string;
  author_name?: string[];
  first_publish_year?: number;
  cover_i?: number;
  subject?: string[];
  language?: string[];
};

const FIELDS = "key,title,author_name,first_publish_year,cover_i,subject,language";

/** Búsqueda en Open Library. Devuelve solo resultados con título, autor y clave de obra. */
export async function searchBooks(opts: { q?: string; subject?: string; spanishOnly?: boolean; limit?: number }) {
  const parts: string[] = [];
  if (opts.q?.trim()) parts.push(opts.q.trim());
  if (opts.subject?.trim()) parts.push(`subject:"${opts.subject.trim().replace(/"/g, "")}"`);
  if (opts.spanishOnly) parts.push("language:spa");
  if (!parts.length) return [];

  const params = new URLSearchParams({
    q: parts.join(" "),
    fields: FIELDS,
    limit: String(opts.limit ?? 15),
    lang: "es",
  });

  try {
    const res = await fetch(`${BASE}/search.json?${params}`, {
      headers: headers(),
      signal: AbortSignal.timeout(12_000),
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) {
      console.error("Open Library search", res.status);
      return [];
    }
    const data = (await res.json()) as { docs?: SearchDoc[] };
    return (data.docs ?? [])
      .filter((d) => d.key?.startsWith("/works/") && d.title && d.author_name?.length)
      .map<Candidate>((d) => ({
        key: d.key!,
        title: d.title!,
        authors: d.author_name!.slice(0, 3),
        year: d.first_publish_year,
        coverId: d.cover_i,
        subjects: (d.subject ?? []).slice(0, 10),
        languages: (d.language ?? []).slice(0, 8),
      }));
  } catch (err) {
    console.error("Open Library search falló", err);
    return [];
  }
}

export type WorkDetails = {
  description?: string;
  subjects: string[];
  people: string[];
  places: string[];
};

/** Detalles de una obra (descripción, temas, personajes) para escribir las pistas. */
export async function getWork(key: string): Promise<WorkDetails> {
  if (!/^\/works\/OL\d+W$/.test(key)) return { subjects: [], people: [], places: [] };
  try {
    const res = await fetch(`${BASE}${key}.json`, {
      headers: headers(),
      signal: AbortSignal.timeout(10_000),
      next: { revalidate: 60 * 60 * 24 },
    });
    if (!res.ok) return { subjects: [], people: [], places: [] };
    const w = (await res.json()) as {
      description?: string | { value?: string };
      subjects?: string[];
      subject_people?: string[];
      subject_places?: string[];
    };
    const description = typeof w.description === "string" ? w.description : w.description?.value;
    return {
      description: description?.slice(0, 2000),
      subjects: (w.subjects ?? []).slice(0, 15),
      people: (w.subject_people ?? []).slice(0, 15),
      places: (w.subject_places ?? []).slice(0, 10),
    };
  } catch {
    return { subjects: [], people: [], places: [] };
  }
}

export function coverUrl(coverId?: number) {
  return coverId ? `https://covers.openlibrary.org/b/id/${coverId}-L.jpg` : null;
}

export function workUrl(key: string) {
  return `${BASE}${key}`;
}
