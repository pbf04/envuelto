import { DEMO_RESUMEN as R } from "@/lib/demo";

export const metadata = { title: "Resumen · Demo" };

export default function ResumenDemo() {
  const max = Math.max(...R.porDia);
  const hoy = new Date();
  const dias = R.porDia.map((n, i) => {
    const d = new Date(hoy.getTime() - (R.porDia.length - 1 - i) * 24 * 3600 * 1000);
    return { n, etiqueta: `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}` };
  });
  const propuestas = R.citas - R.aceptadas - R.reveladas;
  return (
    <>
      <h1>Resumen</h1>
      <p className="adm-sub">Cómo va Envuelto (datos de ejemplo).</p>
      <section className="adm-cards">
        <Card t="Usuarios" v={R.usuarios} n={`${R.confirmados} con el correo confirmado`} />
        <Card t="Nuevos (7 días)" v={R.nuevosSemana} n="Cuentas creadas esta semana" />
        <Card t="Con onboarding" v={R.onboarding} n="Han rellenado su perfil de lectura" />
        <Card t="Citas creadas" v={R.citas} n={`${R.personas14} personas distintas en 14 días`} />
        <Card t="Aceptadas o reveladas" v={R.aceptadas + R.reveladas} n={`${Math.round(((R.aceptadas + R.reveladas) / R.citas) * 100)}% de las citas`} />
        <Card t="Reveladas" v={R.reveladas} n="Libro enviado por correo" />
      </section>
      <section className="adm-panel">
        <h2>Citas por día (últimos 14 días)</h2>
        <div className="adm-bars" role="img" aria-label="Gráfico de citas creadas por día">
          {dias.map((d, i) => (
            <div key={i} className="adm-bar">
              <span className="adm-bar-n">{d.n}</span>
              <span className="adm-bar-fill" style={{ height: `${(d.n / max) * 100}%` }} />
              <span className="adm-bar-d">{d.etiqueta}</span>
            </div>
          ))}
        </div>
      </section>
      <section className="adm-panel">
        <h2>Estado de las citas</h2>
        <ul className="adm-split">
          <li><span className="adm-dot propuesta" /> Propuestas <strong>{propuestas}</strong></li>
          <li><span className="adm-dot aceptada" /> Aceptadas <strong>{R.aceptadas}</strong></li>
          <li><span className="adm-dot revelada" /> Reveladas <strong>{R.reveladas}</strong></li>
        </ul>
      </section>
    </>
  );
}

function Card({ t, v, n }: { t: string; v: number; n: string }) {
  return (
    <div className="adm-card">
      <span className="adm-card-t">{t}</span>
      <strong className="adm-card-v">{v.toLocaleString("es-ES")}</strong>
      <span className="adm-card-n">{n}</span>
    </div>
  );
}
