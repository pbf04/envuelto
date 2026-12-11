import Link from "next/link";
import { getUser } from "@/lib/supabase/server";
import { SITE } from "@/lib/site";

export async function Header() {
  const user = await getUser();

  return (
    <header className="header">
      <div className="wrap">
        <Link href="/" className="logo" aria-label={`${SITE.name}, inicio`}>
          <span className="logo-mark" aria-hidden="true" />
          {SITE.name}
        </Link>
        <nav className="nav" aria-label="Principal">
          <Link href="/como-funciona" className="hide-sm">
            Cómo funciona
          </Link>
          {user ? (
            <>
              <Link href="/chat">Charlar</Link>
              <Link href="/estanteria">Mi estantería</Link>
              <Link href="/bienvenida" className="hide-sm">
                Perfil
              </Link>
              <form action="/auth/salir" method="post">
                <button type="submit" className="link">
                  Salir
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/acceso">Entrar</Link>
              <Link href="/registro" className="btn btn-primary btn-small">
                Pide tu cita
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
