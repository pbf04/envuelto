import "server-only";
import nodemailer from "nodemailer";
import { SITE } from "@/lib/site";
import { workUrl } from "@/lib/openlibrary";

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

function transport() {
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS) throw new Error("Falta la configuración SMTP");
  const port = Number(SMTP_PORT);
  return nodemailer.createTransport({
    host: SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: port !== 465 && port !== 25,
    // Tiempos máximos cortos: si el servidor de correo no responde, falla pronto y deja el motivo en el registro.
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
    auth: { user: SMTP_USER, pass: SMTP_PASS },
  });
}

export async function sendRevealEmail(opts: {
  to: string;
  titulo: string;
  autor: string;
  portadaUrl: string | null;
  clave: string;
  pistas: string[];
}) {
  const titulo = escapeHtml(opts.titulo);
  const autor = escapeHtml(opts.autor);
  const link = workUrl(opts.clave);
  const pistas = opts.pistas.map((p) => `<li style="margin:0 0 8px">${escapeHtml(p)}</li>`).join("");

  const html = `<!doctype html>
<html lang="es"><body style="margin:0;background:#f4ecdf;font-family:Georgia,'Times New Roman',serif;color:#2b2118">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4ecdf;padding:32px 12px">
    <tr><td align="center">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#fffaf2;border:1px solid #e3d3bb;border-radius:14px;overflow:hidden">
        <tr><td style="background:#b98a5e;padding:18px 24px;color:#fffaf2;font-size:14px;letter-spacing:2px;text-transform:uppercase">${SITE.name} · tu cita</td></tr>
        <tr><td style="padding:28px 24px 8px;text-align:center">
          <p style="margin:0 0 6px;font-size:15px;color:#7a6450">Has abierto el paquete. Tu libro es…</p>
          <h1 style="margin:0 0 6px;font-size:28px;line-height:1.2">${titulo}</h1>
          <p style="margin:0 0 20px;font-size:17px;color:#7a6450">de ${autor}</p>
          ${opts.portadaUrl ? `<img src="${escapeHtml(opts.portadaUrl)}" alt="Portada de ${titulo}" width="180" style="max-width:180px;border-radius:6px;box-shadow:0 6px 18px rgba(43,33,24,.25)">` : ""}
        </td></tr>
        <tr><td style="padding:16px 24px 8px">
          <p style="margin:0 0 8px;font-size:14px;color:#7a6450">Las pistas que te llevaron hasta él:</p>
          <ul style="margin:0;padding-left:20px;font-size:15px;line-height:1.5">${pistas}</ul>
        </td></tr>
        <tr><td style="padding:20px 24px 28px;text-align:center">
          <a href="${link}" style="display:inline-block;background:#a8322d;color:#fffaf2;text-decoration:none;padding:12px 22px;border-radius:999px;font-family:Arial,sans-serif;font-size:15px">Ver el libro en Open Library</a>
          <p style="margin:18px 0 0;font-size:12px;color:#9a8670;font-family:Arial,sans-serif">Datos del libro: Open Library (openlibrary.org). Has recibido este correo porque aceptaste una cita en ${SITE.name}.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const text = `Tu libro es: ${opts.titulo}, de ${opts.autor}.\n\nPistas:\n${opts.pistas.map((p) => `- ${p}`).join("\n")}\n\nMás información: ${link}\n\nDatos del libro: Open Library.`;

  await transport().sendMail({
    from: process.env.SMTP_FROM,
    to: opts.to,
    subject: `Tu cita a ciegas: ${opts.titulo}`,
    text,
    html,
  });
}
