import { getClient } from "./supabase";
import type { Message, Project } from "../types";

/** Lee proyectos. Borrar requiere aplicar supabase/migration_delete_projects.sql. */
export async function fetchProjects(): Promise<Project[]> {
  const { data, error } = await getClient().from("projects").select("*").order("created_at", { ascending: true });
  if (error) throw error;
  return data as Project[];
}

export async function createProject(rawName: string): Promise<Project> {
  const clean = rawName.trim().toLowerCase().replace(/^#+/, "").replace(/\s+/g, "-");
  const { data, error } = await getClient().from("projects").insert({ name: `#${clean}` }).select().single();
  if (error) throw error;
  return data as Project;
}

/** Borra un proyecto y (por cascada) sus mensajes. */
export async function deleteProject(id: string): Promise<void> {
  const { data, error } = await getClient().from("projects").delete().eq("id", id).select("id");
  if (error) {
    if (error.code === "42501") throw new NoDeletePermission();
    throw error;
  }
  // Sin política DELETE, Supabase no da error: simplemente no borra nada.
  if (!data || data.length === 0) throw new NoDeletePermission();
}

/** Tu Supabase aún no tiene el permiso de borrado: la app muestra la guía con el SQL. */
export class NoDeletePermission extends Error {
  constructor() { super("Tu Supabase aún no permite borrar proyectos."); this.name = "NoDeletePermission"; }
}

/** Últimos 500 mensajes del proyecto + todos los fijados (aunque sean antiguos). */
export async function fetchMessages(projectId: string): Promise<Message[]> {
  const db = getClient();
  const [recent, pinned] = await Promise.all([
    db.from("messages").select("*").eq("project_id", projectId).order("created_at", { ascending: false }).limit(500),
    db.from("messages").select("*").eq("project_id", projectId).eq("is_pinned", true),
  ]);
  if (recent.error) throw recent.error;
  if (pinned.error) throw pinned.error;
  const map = new Map<string, Message>();
  for (const m of [...(recent.data as Message[]), ...(pinned.data as Message[])]) map.set(m.id, m);
  return [...map.values()].sort((a, b) => a.created_at.localeCompare(b.created_at));
}

/** Único UPDATE permitido por la RLS: is_pinned. */
export async function setPinned(id: string, pinned: boolean): Promise<void> {
  const { error } = await getClient().from("messages").update({ is_pinned: pinned }).eq("id", id);
  if (error) throw error;
}
