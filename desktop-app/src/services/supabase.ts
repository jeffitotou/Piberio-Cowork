import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { getConfig } from "./config";

let client: SupabaseClient | null = null;

export function getClient(): SupabaseClient {
  if (!client) {
    const { url, key } = getConfig();
    client = createClient(url, key, { realtime: { params: { eventsPerSecond: 20 } } });
  }
  return client;
}

/** Tras cambiar la configuración, descarta el cliente para crear otro con los datos nuevos. */
export function resetClient() {
  if (client) void client.removeAllChannels();
  client = null;
}
