-- Envuelto · tablas acordadas por el grupo: citas y secretos

create table if not exists public.citas (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  pistas jsonb not null check (jsonb_typeof(pistas) = 'array' and jsonb_array_length(pistas) = 3),
  estado text not null default 'propuesta' check (estado in ('propuesta', 'aceptada', 'revelada')),
  created_at timestamptz not null default now()
);

create index if not exists citas_user_id_created_at_idx on public.citas (user_id, created_at desc);

create table if not exists public.secretos (
  cita_id uuid primary key references public.citas (id) on delete cascade,
  titulo text not null,
  autor text not null,
  portada_url text,
  clave_openlibrary text not null
);

-- Row Level Security
alter table public.citas enable row level security;
alter table public.secretos enable row level security;

-- Cada usuario solo ve sus propias citas. Las altas y los cambios de estado los hace el servidor.
drop policy if exists "citas: cada usuario lee las suyas" on public.citas;
create policy "citas: cada usuario lee las suyas"
  on public.citas for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- secretos no tiene políticas: ni anon ni authenticated pueden leerla.
-- Solo el servidor accede con SUPABASE_SECRET_KEY, que se salta RLS.
revoke all on public.secretos from anon, authenticated;
revoke insert, update, delete on public.citas from anon, authenticated;
revoke all on public.citas from anon;
