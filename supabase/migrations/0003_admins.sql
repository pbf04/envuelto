-- Envuelto · lista de correos con acceso al panel /admin. Tabla nueva: avisar al grupo.
-- Solo estos correos (con la cuenta ya confirmada) entran al panel. Nadie la lee ni la cambia
-- desde el navegador: solo el servidor comprueba la lista. Para cambiarla hay que editar esta tabla.

create table if not exists public.admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);

alter table public.admin_emails enable row level security;

revoke all on public.admin_emails from anon;
revoke all on public.admin_emails from authenticated;

insert into public.admin_emails (email) values
  ('pabloberenguer04@icloud.com'),
  ('leireegimeno@gmail.com'),
  ('jutoci@edem.es'),
  ('agmage@edem.es')
on conflict do nothing;
