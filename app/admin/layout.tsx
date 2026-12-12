import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import "./admin.css";

export const metadata: Metadata = {
  title: "Administración",
  robots: { index: false, follow: false },
};

// El panel lee datos de usuarios: nunca se genera de antemano ni se guarda en caché.
export const dynamic = "force-dynamic";

const LINKS = [
  { href: "/admin", label: "Resumen" },
  { href: "/admin/usuarios", label: "Usuarios" },
  { href: "/admin/citas", label: "Citas y libros" },
  { href: "/admin/sistema", label: "Sistema" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();

  return (
    <div className="adm">
      {/* El panel tiene su propia cabecera: se oculta la de la web de usuarios solo mientras se está aquí. */}
      <style>{`body > header, body > footer { display: none; }`}</style>
      <header className="adm-top">
        <div className="adm-brand">
          <span className="adm-badge">Admin</span>
          <strong>Envuelto</strong>
        </div>
        <nav className="adm-nav" aria-label="Administración">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="adm-user">
          <span title={user.email ?? ""}>{user.email}</span>
          <Link href="/">Ver la web</Link>
          <form action="/auth/salir" method="post">
            <button type="submit">Salir</button>
          </form>
        </div>
      </header>
      <main className="adm-main">{children}</main>
    </div>
  );
}
