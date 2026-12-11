import Link from "next/link";
import { SITE } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <p style={{ margin: 0 }}>
          {SITE.name} · Datos de libros de{" "}
          <a href="https://openlibrary.org" target="_blank" rel="noopener noreferrer">
            Open Library
          </a>
        </p>
        <nav aria-label="Pie de página">
          <Link href="/como-funciona">Cómo funciona</Link>
          <Link href="/preguntas">Preguntas frecuentes</Link>
          <Link href="/privacidad">Privacidad</Link>
        </nav>
      </div>
    </footer>
  );
}
