import { getClient } from "./supabase";
import type { Member } from "../types";

export async function fetchMembers(): Promise<Member[]> {
  const { data, error } = await getClient().from("members").select("*").order("created_at", { ascending: true });
  if (error) throw error;
  return data as Member[];
}

export async function createMember(m: { slug: string; display_name: string; color: string }): Promise<Member> {
  const { data, error } = await getClient().from("members").insert(m).select().single();
  if (error) throw error;
  return data as Member;
}

/** La RLS solo permite cambiar display_name, color y last_seen_at. */
export async function updateProfile(slug: string, p: { display_name: string; color: string }): Promise<void> {
  const { data, error } = await getClient().from("members").update(p).eq("slug", slug).select();
  if (error) throw error;
  if (!data?.length) throw new Error("No se encontró tu perfil en la base de datos.");
}

export async function touchPresence(slug: string): Promise<void> {
  await getClient().from("members").update({ last_seen_at: new Date().toISOString() }).eq("slug", slug);
}
