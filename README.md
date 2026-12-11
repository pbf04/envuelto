# Envuelto · una cita a ciegas con un libro

Landing en español y para móvil: registro con confirmación por correo, un librero conversacional (IA), libros reales de Open Library envueltos en tres pistas, revelación por correo SMTP y «Mi estantería».

Stack: Next.js 16 (App Router, TypeScript) · Supabase (Auth + Postgres con RLS) · nodemailer (SMTP propio) · API de Anthropic (modelo `claude-haiku-5-5`, en `lib/ai.ts`) · Vercel.

## Puesta en marcha

1. `npm install`
2. Copia `.env.example` a `.env.local` y rellena las variables (ver abajo).
3. En Supabase, ejecuta `supabase/migrations/0001_citas_secretos.sql` (SQL Editor o `supabase db push`).
4. `npm run dev` y abre http://localhost:3000

## Configuración de Supabase (panel)

- **Authentication > Sign In / Providers > Email**: activa «Confirm email».
- **Authentication > URL Configuration**: `Site URL` = la URL de Vercel; añade en *Redirect URLs* `https://TU-DOMINIO/auth/confirm` y `http://localhost:3000/auth/confirm`.
- **Authentication > Emails > SMTP Settings**: activa el SMTP propio con los mismos datos que `SMTP_*`.
- **Plantilla «Confirm signup»** (recomendado, para que el enlace funcione aunque se abra en otro dispositivo):
  ```html
  <h2>Confirma tu correo</h2>
  <p><a href="{{ .SiteURL }}/auth/confirm?token_hash={{ .TokenHash }}&type=email&next=/chat">Confirmar y empezar mi cita</a></p>
  ```

## Variables de entorno (acordadas)

| Variable | Dónde se usa |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Cliente y servidor (públicas) |
| `SUPABASE_SECRET_KEY` | Solo servidor (`lib/supabase/admin.ts`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` | Correo de revelación (`lib/mail.ts`). `SMTP_FROM` también da el correo de contacto del User-Agent de Open Library |
| `AI_API_KEY` | Solo servidor (`lib/ai.ts`) |

## API (solo usuarios con sesión; si no, 401)

- `POST /api/chat` `{ messages }` → `{ reply }` · límite de 12 mensajes del usuario
- `POST /api/cita` `{ messages }` → `{ id, pistas }` · busca en Open Library, el modelo elige solo entre resultados reales, pistas comprobadas contra título, autor y personajes
- `POST /api/revelar` `{ id }` → `{ ok }` · comprueba que la cita es del usuario y envía el correo

## Seguridad

- `secretos` tiene RLS sin políticas: solo la lee el servidor con la clave secreta.
- El título solo sale del servidor dentro del correo de revelación.
- Los módulos con claves importan `server-only`, así que no pueden acabar en el navegador.
- No se guarda la conversación en la base de datos.

## Pendiente del grupo

- Cambiar `contactEmail` en `lib/site.ts` por el correo real del proyecto.
- Revisar el texto legal de `/privacidad`.

## Producción

https://envuelto-three.vercel.app
