/** Comprobaciones para que las pistas no destripen el libro. */

export function normalize(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Términos que no pueden aparecer en las pistas: título, autor (y apellidos) y personajes. */
export function forbiddenTerms(opts: { title: string; authors: string[]; people: string[] }) {
  const terms = new Set<string>();
  const title = normalize(opts.title);
  if (title.length >= 3) terms.add(title);
  const mainTitle = normalize(opts.title.split(/[:(.]/)[0] ?? "");
  if (mainTitle.length >= 4) terms.add(mainTitle);

  for (const a of opts.authors) {
    const full = normalize(a);
    if (full) terms.add(full);
    for (const token of full.split(" ")) if (token.length >= 4) terms.add(token);
  }
  for (const p of opts.people) {
    const name = normalize(p.split("(")[0] ?? "");
    if (name.length >= 4) terms.add(name);
    for (const token of name.split(" ")) if (token.length >= 5) terms.add(token);
  }
  return [...terms];
}

/** Devuelve el término prohibido encontrado, o null si las pistas están limpias. */
export function findSpoiler(pistas: string[], terms: string[]) {
  for (const pista of pistas) {
    const text = ` ${normalize(pista)} `;
    for (const t of terms) if (text.includes(` ${t} `)) return t;
  }
  return null;
}

export function validPistas(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.length === 3 &&
    value.every((p) => typeof p === "string" && p.trim().length >= 10 && p.trim().length <= 240)
  );
}
