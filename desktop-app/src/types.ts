/** Slug del miembro (antes solo "yo" | "pablo"). */
export type Author = string;
/** Id de la IA: claude, gemini, chatgpt, deepseek... */
export type AiSource = string;
export type Role = "user" | "assistant";
export type Filter = string; // "todo" o un AiSource
export type ConnStatus = "connecting" | "online" | "offline";

export interface Project {
  id: string;
  name: string;
  created_at: string;
}

export interface Message {
  id: string;
  project_id: string;
  author: Author;
  ai_source: AiSource;
  role: Role;
  content: string;
  is_pinned: boolean;
  fingerprint: string | null;
  source_url: string | null;
  created_at: string;
}

/** Payload del Broadcast `status` emitido por la extensión en el topic `activity:<project_id>` */
export interface ActivityPayload {
  author: Author;
  ai_source: AiSource;
  state: "working" | "idle";
  at: string;
}

export interface ActivityEntry extends ActivityPayload {
  project_id: string;
  working: boolean;
}

export interface Member {
  id: string;
  workspace_id: string;
  slug: string;
  display_name: string;
  color: string;
  last_seen_at: string | null;
  created_at: string;
}
