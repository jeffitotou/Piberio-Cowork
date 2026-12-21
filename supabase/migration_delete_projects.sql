-- Cowork Piberio: permite borrar proyectos desde la app (y, por cascada, sus mensajes).
-- Seguro de pegar varias veces. No toca tablas ni datos existentes.
-- Cómo usarlo: Supabase > SQL Editor > New query > pegar todo > Run.

grant delete on public.projects to anon, authenticated;

drop policy if exists "anon borra proyectos" on public.projects;
create policy "anon borra proyectos" on public.projects
  for delete to anon, authenticated using (true);
