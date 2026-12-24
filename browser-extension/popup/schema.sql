-- =====================================================================
-- AI Sync Workspace · Esquema v2 (multi-colaborador)
-- Pega este archivo COMPLETO en Supabase > SQL Editor > Run (un solo paso).
--
-- · Idempotente: si lo ejecutas dos veces no pasa nada.
-- · No borra ni reescribe ningún mensaje ni proyecto existente.
-- · Funciona sobre una base v1 (con 'yo'/'pablo') y sobre una base vacía.
-- · Todo ocurre en una transacción: si algo falla, no queda a medias.
-- =====================================================================
begin;

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 0. Metadatos (la app lee la versión para el "Probar conexión")
-- ---------------------------------------------------------------------
create table if not exists public.app_meta (
  key   text primary key,
  value text not null
);

-- ---------------------------------------------------------------------
-- 1. Workspaces (salas / equipos). Por defecto hay uno solo.
-- ---------------------------------------------------------------------
create table if not exists public.workspaces (
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

insert into public.workspaces (name)
select 'Mi equipo'
where not exists (select 1 from public.workspaces);

-- Workspace "por defecto" = el más antiguo. Lo usan los valores por defecto
-- de las columnas, así la extensión v0.1 sigue funcionando sin cambios.
create or replace function public.default_workspace_id()
returns uuid
language sql stable
set search_path = public
as $$ select id from public.workspaces order by created_at, id limit 1 $$;

-- ---------------------------------------------------------------------
-- 2. Projects: ahora pertenecen a un workspace
-- ---------------------------------------------------------------------
create table if not exists public.projects (       -- por si se parte de cero
  id         uuid primary key default gen_random_uuid(),
  name       text not null check (char_length(name) between 1 and 60),
  created_at timestamptz not null default now()
);

alter table public.projects
  add column if not exists workspace_id uuid references public.workspaces(id) on delete cascade;

update public.projects set workspace_id = public.default_workspace_id() where workspace_id is null;

alter table public.projects alter column workspace_id set default public.default_workspace_id();
alter table public.projects alter column workspace_id set not null;

-- El nombre era único global; ahora es único por workspace.
alter table public.projects drop constraint if exists projects_name_key;
create unique index if not exists projects_workspace_name_uidx
  on public.projects (workspace_id, name);

-- Canal inicial solo en instalaciones nuevas (si ya hay proyectos no se toca nada).
insert into public.projects (name)
select '#general'
where not exists (select 1 from public.projects);

-- ---------------------------------------------------------------------
-- 3. Members: colaboradores dinámicos (nombre, color, presencia)
-- ---------------------------------------------------------------------
create table if not exists public.members (
  id            uuid primary key default gen_random_uuid(),
  workspace_id  uuid not null default public.default_workspace_id()
                references public.workspaces(id) on delete cascade,
  slug          text not null check (slug ~ '^[a-z0-9_-]{1,32}$'),   -- id estable (antes 'yo' / 'pablo')
  display_name  text not null check (char_length(display_name) between 1 and 40),
  color         text not null default '#7c8cff' check (color ~ '^#[0-9a-fA-F]{6}$'),
  last_seen_at  timestamptz,                                         -- presencia: online si < 2 min
  created_at    timestamptz not null default now(),
  unique (workspace_id, slug)
);

-- Base vacía: la migración de abajo lee public.messages, así que debe existir
-- antes (en una base v1 ya existe y esta línea no hace nada). Los índices,
-- restricciones y la columna member_id se completan en la sección 4.
create table if not exists public.messages (
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  author      text not null,
  ai_source   text not null,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  is_pinned   boolean not null default false,
  created_at  timestamptz not null default now(),
  fingerprint text unique,
  source_url  text
);

-- Migración: un miembro por cada autor que ya exista, más 'yo' y 'pablo'.
insert into public.members (workspace_id, slug, display_name, color)
select public.default_workspace_id(),
       a.slug,
       initcap(a.slug),
       case a.slug when 'yo' then '#ff7b54' when 'pablo' then '#4e8cff' else '#7c8cff' end
from (
  select distinct author as slug from public.messages where author ~ '^[a-z0-9_-]{1,32}$'
  union select 'yo'
  union select 'pablo'
) a
on conflict (workspace_id, slug) do nothing;

-- ---------------------------------------------------------------------
-- 4. Messages: autor libre + member_id + cualquier IA
-- ---------------------------------------------------------------------
create table if not exists public.messages (        -- por si se parte de cero
  id          uuid primary key default gen_random_uuid(),
  project_id  uuid not null references public.projects(id) on delete cascade,
  author      text not null,
  ai_source   text not null,
  role        text not null check (role in ('user', 'assistant')),
  content     text not null,
  is_pinned   boolean not null default false,
  created_at  timestamptz not null default now(),
  fingerprint text unique,
  source_url  text
);

alter table public.messages
  add column if not exists member_id uuid references public.members(id) on delete set null;

-- Quita los CHECK antiguos ('yo','pablo' y 'claude','gemini'), sea cual sea su nombre.
do $$
declare c record;
begin
  for c in
    select conname
    from pg_constraint
    where conrelid = 'public.messages'::regclass
      and contype = 'c'
      and (pg_get_constraintdef(oid) ilike '%author%' or pg_get_constraintdef(oid) ilike '%ai_source%')
      and conname not in ('messages_author_format', 'messages_ai_source_format')
  loop
    execute format('alter table public.messages drop constraint %I', c.conname);
  end loop;

  if not exists (select 1 from pg_constraint where conname = 'messages_author_format'
                 and conrelid = 'public.messages'::regclass) then
    alter table public.messages
      add constraint messages_author_format check (author ~ '^[a-z0-9_-]{1,32}$');
  end if;
  if not exists (select 1 from pg_constraint where conname = 'messages_ai_source_format'
                 and conrelid = 'public.messages'::regclass) then
    alter table public.messages
      add constraint messages_ai_source_format check (ai_source ~ '^[a-z0-9_-]{2,32}$');
  end if;
end $$;

-- Enlaza los mensajes existentes con su miembro (sin tocar su contenido).
update public.messages m
set member_id = mem.id
from public.projects p, public.members mem
where p.id = m.project_id
  and mem.workspace_id = p.workspace_id
  and mem.slug = m.author
  and m.member_id is null;

create index if not exists messages_project_created_idx on public.messages (project_id, created_at);
create index if not exists messages_pinned_idx          on public.messages (project_id) where is_pinned;
create index if not exists messages_member_idx          on public.messages (member_id);

-- ---------------------------------------------------------------------
-- 5. Trigger: cada mensaje nuevo resuelve (o crea) a su miembro y marca
--    "visto ahora". Así la extensión v0.1 ('yo'/'pablo') y las nuevas
--    (cualquier slug) funcionan sin cambios en el cliente.
-- ---------------------------------------------------------------------
create or replace function public.messages_before_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  ws      uuid;
  mid     uuid;
  n       int;
  palette text[] := array['#ff7b54','#4e8cff','#22e58b','#c77dff','#ffd166','#ef476f','#06d6a0','#118ab2'];
begin
  new.author    := lower(btrim(new.author));
  new.ai_source := lower(btrim(new.ai_source));

  select workspace_id into ws from public.projects where id = new.project_id;

  select id into mid from public.members where workspace_id = ws and slug = new.author;
  if mid is null and new.author ~ '^[a-z0-9_-]{1,32}$' then
    select count(*) into n from public.members where workspace_id = ws;
    insert into public.members (workspace_id, slug, display_name, color)
    values (ws, new.author, initcap(new.author), palette[(n % array_length(palette, 1)) + 1])
    on conflict (workspace_id, slug) do update set slug = excluded.slug
    returning id into mid;
  end if;

  new.member_id := mid;
  update public.members set last_seen_at = now() where id = mid;
  return new;
end $$;

drop trigger if exists messages_before_insert on public.messages;
create trigger messages_before_insert
  before insert on public.messages
  for each row execute function public.messages_before_insert();

-- ---------------------------------------------------------------------
-- 6. Row Level Security
-- Modelo de confianza (BYO-Backend): quien tenga la anon key de TU
-- Supabase pertenece al equipo. Por eso la anon key puede leer, insertar
-- y fijar mensajes, pero NO editar su contenido ni borrar nada.
-- ---------------------------------------------------------------------
alter table public.app_meta   enable row level security;
alter table public.workspaces enable row level security;
alter table public.projects   enable row level security;
alter table public.members    enable row level security;
alter table public.messages   enable row level security;

drop policy if exists "anon lee meta"          on public.app_meta;
drop policy if exists "anon lee workspaces"    on public.workspaces;
drop policy if exists "anon lee proyectos"     on public.projects;
drop policy if exists "anon crea proyectos"    on public.projects;
drop policy if exists "anon lee miembros"      on public.members;
drop policy if exists "anon crea miembros"     on public.members;
drop policy if exists "anon edita perfil"      on public.members;
drop policy if exists "anon lee mensajes"      on public.messages;
drop policy if exists "anon inserta mensajes"  on public.messages;
drop policy if exists "anon fija mensajes"     on public.messages;

create policy "anon lee meta"         on public.app_meta   for select to anon, authenticated using (true);
create policy "anon lee workspaces"   on public.workspaces for select to anon, authenticated using (true);
create policy "anon lee proyectos"    on public.projects   for select to anon, authenticated using (true);
create policy "anon crea proyectos"   on public.projects   for insert to anon, authenticated with check (true);
create policy "anon lee miembros"     on public.members    for select to anon, authenticated using (true);
create policy "anon crea miembros"    on public.members    for insert to anon, authenticated with check (true);
create policy "anon edita perfil"     on public.members    for update to anon, authenticated using (true) with check (true);
create policy "anon lee mensajes"     on public.messages   for select to anon, authenticated using (true);
create policy "anon inserta mensajes" on public.messages   for insert to anon, authenticated with check (true);
create policy "anon fija mensajes"    on public.messages   for update to anon, authenticated using (true) with check (true);

-- Privilegios por columna: la RLS deja pasar filas, esto limita QUÉ columnas.
revoke update, delete on public.messages   from anon, authenticated;
revoke update, delete on public.projects   from anon, authenticated;
revoke update, delete on public.members    from anon, authenticated;
revoke insert, update, delete on public.workspaces from anon, authenticated;
revoke insert, update, delete on public.app_meta   from anon, authenticated;

grant select on public.app_meta, public.workspaces, public.projects, public.members, public.messages
  to anon, authenticated;
grant insert on public.projects, public.members, public.messages to anon, authenticated;
grant update (is_pinned) on public.messages to anon, authenticated;
grant update (display_name, color, last_seen_at) on public.members to anon, authenticated;

-- ---------------------------------------------------------------------
-- 7. Realtime (mensajes, proyectos y miembros/presencia)
-- ---------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['messages', 'projects', 'members'] loop
    if not exists (select 1 from pg_publication_tables
                   where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = t) then
      execute format('alter publication supabase_realtime add table public.%I', t);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- 8. setup_check(): lo llama el botón "Probar conexión" del asistente
-- ---------------------------------------------------------------------
insert into public.app_meta (key, value) values ('schema_version', '2')
on conflict (key) do update set value = excluded.value;

create or replace function public.setup_check()
returns jsonb
language sql stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'schema_version', (select value from public.app_meta where key = 'schema_version'),
    'tables', jsonb_build_object(
      'workspaces', to_regclass('public.workspaces') is not null,
      'projects',   to_regclass('public.projects')   is not null,
      'members',    to_regclass('public.members')    is not null,
      'messages',   to_regclass('public.messages')   is not null
    ),
    'realtime', jsonb_build_object(
      'messages', exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'messages'),
      'projects', exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'projects'),
      'members',  exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'members')
    )
  );
$$;
revoke all on function public.setup_check() from public;
grant execute on function public.setup_check() to anon, authenticated;

commit;

-- ---------------------------------------------------------------------
-- Resumen (aparece al terminar): estos números deben coincidir con los
-- que anotaste ANTES de migrar (mensajes y proyectos no cambian).
-- ---------------------------------------------------------------------
select
  (select count(*) from public.projects)                         as proyectos,
  (select count(*) from public.messages)                         as mensajes,
  (select count(*) from public.messages where member_id is null) as mensajes_sin_miembro,
  (select count(*) from public.members)                          as miembros,
  public.setup_check()                                           as chequeo;

-- Opcional: poner tu nombre real en lugar de "Yo" (ejecútalo aparte, cambia el nombre):
-- update public.members set display_name = 'Gabilu' where slug = 'yo';
