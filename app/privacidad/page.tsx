import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacidad" };

export default function Privacidad() {
  return (
    <section className="section">
      <div className="wrap narrow prose">
        <p className="eyebrow">Política de privacidad</p>
        <h1>Tus datos, envueltos con cuidado</h1>
        <p className="muted small">Última actualización: 11 de diciembre de 2026</p>

        <h2>Quién es el responsable</h2>
        <p>
          El responsable del tratamiento es el equipo de {SITE.name}, un proyecto académico. Puedes escribirnos a{" "}
          <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>.
        </p>

        <h2>Qué datos tratamos</h2>
        <ul>
          <li>Tu correo electrónico y tu contraseña (cifrada; nunca la vemos).</li>
          <li>La fecha en que aceptaste esta política.</li>
          <li>Tu perfil de lectura, que rellenas al registrarte: géneros, qué buscas en un libro, idioma, longitud, libros o autores favoritos y si quieres voz. Puedes cambiarlo cuando quieras en «Perfil».</li>
          <li>Tus citas: las tres pistas, el estado (propuesta, aceptada o revelada), la fecha y el libro asignado.</li>
          <li>
            Los mensajes de la conversación con el librero se envían al proveedor del modelo de IA para generar las respuestas y elegir
            el libro. <strong>No los guardamos en nuestra base de datos.</strong> Te pedimos que no incluyas datos personales en ellos.
          </li>
          <li>
            Si usas la voz, el audio que grabas con el micrófono (solo cuando pulsas el botón) y las respuestas del librero que se leen en voz alta
            se envían a ElevenLabs para pasarlos a texto y a voz. No los guardamos nosotros.
          </li>
        </ul>

        <h2>Para qué y con qué base legal</h2>
        <p>
          Usamos tus datos para crear tu cuenta, proponerte libros, enviarte por correo el libro que aceptes y mostrarte tu
          estantería. La base legal es tu consentimiento (art. 6.1.a del RGPD), que das al registrarte y puedes retirar cuando
          quieras.
        </p>

        <h2>Con quién los compartimos</h2>
        <ul>
          <li>Supabase: autenticación y base de datos.</li>
          <li>Vercel: alojamiento de la web.</li>
          <li>
            Google (Gemini): es el modelo de IA que procesa los mensajes de la conversación y tu perfil de lectura. Usamos su capa gratuita, y Google
            indica que en ella puede usar los datos enviados para mejorar sus productos, así que evita escribir datos personales en el chat.
          </li>
          <li>ElevenLabs: convierte tu voz en texto y el texto del librero en voz, solo si usas la voz.</li>
          <li>Nuestro proveedor de correo (SMTP): envía los correos de confirmación y de revelación.</li>
          <li>Open Library solo recibe términos de búsqueda (temas o géneros), nunca tus datos personales.</li>
        </ul>
        <p>Algunos de estos proveedores pueden tratar datos fuera del Espacio Económico Europeo con las garantías que exige el RGPD.</p>

        <h2>Cuánto tiempo</h2>
        <p>Mientras tengas la cuenta. Si nos pides borrarla, eliminamos tu cuenta y tus citas.</p>

        <h2>Tus derechos</h2>
        <p>
          Puedes pedir acceso, rectificación, supresión, oposición, limitación y portabilidad de tus datos, y retirar tu
          consentimiento, escribiendo a <a href={`mailto:${SITE.contactEmail}`}>{SITE.contactEmail}</a>. Si crees que no hemos
          atendido bien tu petición, puedes reclamar ante la Agencia Española de Protección de Datos (
          <a href="https://www.aepd.es" target="_blank" rel="noopener noreferrer">
            aepd.es
          </a>
          ).
        </p>

        <h2>Cookies</h2>
        <p>Solo usamos cookies técnicas, necesarias para mantener tu sesión iniciada. No usamos cookies de publicidad ni de analítica.</p>
      </div>
    </section>
  );
}
