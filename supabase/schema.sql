-- =====================================================================
-- AI Sync Workspace · Esquema de Supabase
-- Pega este archivo completo en Supabase > SQL Editor > Run.
-- Es idempotente: puedes volver a ejecutarlo sin romper nada.
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- Tablas
-- ---------------------------------------------------------------------
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  name        text not null unique
              check (char_length(name) between 1 and 60),
  created_at  timestamptz not null default now()
);

create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  author      text not null check (author in ('yo', 'pablo')),
  ai_source   text not null check (ai_source in ('claude', 'gemini')),
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  is_pinned   boolean not null default false,
  created_at  timestamptz not null default now(),
  -- Extras (no estaban en la especificación, pero evitan duplicados y
  -- permiten volver al chat original):
  fingerprint text unique,   -- SHA-256 calculado por la extensión
  source_url  text           -- URL de la conversación en claude.ai / gemini
);

create index if not exists messages_project_created_idx
  on public.messages (project_id, created_at);
create index if not exists messages_pinned_idx
  on public.messages (project_id) where is_pinned;

-- Canales iniciales
insert into public.projects (name) values
  ('general'), ('chispas-unity'), ('audio-y-musica')
on conflict (name) do nothing;

-- ---------------------------------------------------------------------
-- Row Level Security
-- Solo usamos la anon key (sin login). Con RLS dejamos explícito qué
-- puede hacer esa key: leer, insertar y fijar/desfijar. Nadie puede
-- editar el contenido de un mensaje ni borrar desde el cliente.
-- ---------------------------------------------------------------------
alter table public.projects enable row level security;
alter table public.messages enable row level security;

drop policy if exists "anon lee proyectos"     on public.projects;
drop policy if exists "anon crea proyectos"    on public.projects;
drop policy if exists "anon lee mensajes"      on public.messages;
drop policy if exists "anon inserta mensajes"  on public.messages;
drop policy if exists "anon fija mensajes"     on public.messages;

create policy "anon lee proyectos"    on public.projects for select to anon, authenticated using (true);
create policy "anon crea proyectos"   on public.projects for insert to anon, authenticated with check (true);
create policy "anon lee mensajes"     on public.messages for select to anon, authenticated using (true);
create policy "anon inserta mensajes" on public.messages for insert to anon, authenticated with check (true);
create policy "anon fija mensajes"    on public.messages for update to anon, authenticated using (true) with check (true);

-- La política de UPDATE permite filas completas; con privilegios de columna
-- limitamos a la anon key a tocar solo is_pinned.
revoke update on public.messages from anon, authenticated;
grant  update (is_pinned) on public.messages to anon, authenticated;
revoke delete on public.messages from anon, authenticated;
revoke update, delete on public.projects from anon, authenticated;

-- ---------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages') then
    alter publication supabase_realtime add table public.messages;
  end if;
  if not exists (select 1 from pg_publication_tables
                 where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'projects') then
    alter publication supabase_realtime add table public.projects;
  end if;
end $$;
