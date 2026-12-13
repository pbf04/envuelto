import type { Metadata } from "next";
import Link from "next/link";
import "../admin/admin.css";

export const metadata: Metadata = {
  title: "Panel de administración (demo)",
  robots: { index: false, follow: false },
};

const LINKS = [
  { href: "/demo-admin", label: "Resumen" },
  { href: "/demo-admin/usuarios", label: "Usuarios" },
  { href: "/demo-admin/citas", label: "Citas y libros" },
  { href: "/demo-admin/sistema", label: "Sistema" },
];

export default function DemoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="adm">
      <style>{`body > header, body > footer { display: none; }`}</style>
      <header className="adm-top">
        <div className="adm-brand">
          <span className="adm-badge">Demo</span>
          <strong>Envuelto</strong>
        </div>
        <nav className="adm-nav" aria-label="Administración (demo)">
          {LINKS.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="adm-user">
          <Link href="/inicio">Cambiar de entrada</Link>
          <Link href="/">Ver la web</Link>
        </div>
      </header>
      <main className="adm-main">
        <p className="adm-msg ok" role="note">
          Demostración con <strong>datos inventados</strong> y solo lectura. No muestra ninguna información real.
        </p>
        {children}
      </main>
    </div>
  );
}
