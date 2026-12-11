-- Envuelto · perfil del onboarding (preferencias de lectura). Tabla nueva: avisar al grupo.

create table if not exists public.perfiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  generos text[] not null default '{}' check (cardinality(generos) <= 12),
  animo text[] not null default '{}' check (cardinality(animo) <= 8),
  idioma text not null default 'es' check (idioma in ('es', 'en', 'ambos')),
  longitud text not null default 'cualquiera' check (longitud in ('corto', 'medio', 'largo', 'cualquiera')),
  favoritos text not null default '' check (char_length(favoritos) <= 400),
  voz boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.perfiles enable row level security;

drop policy if exists "perfiles: lee el suyo" on public.perfiles;
create policy "perfiles: lee el suyo"
  on public.perfiles for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "perfiles: crea el suyo" on public.perfiles;
create policy "perfiles: crea el suyo"
  on public.perfiles for insert to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "perfiles: actualiza el suyo" on public.perfiles;
create policy "perfiles: actualiza el suyo"
  on public.perfiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on public.perfiles from anon;
revoke delete on public.perfiles from authenticated;
