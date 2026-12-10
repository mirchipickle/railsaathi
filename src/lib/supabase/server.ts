/**
 * Server-only Supabase client helper.
 *
 * Uses SUPABASE_SERVICE_ROLE_KEY strictly on the server so service credentials
 * are never bundled into or exposed to frontend React components.
 */
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let cachedAdminClient: SupabaseClient | null = null;

function isConfiguredValue(value: string | undefined): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (
    trimmed.includes("your-project-id") ||
    trimmed.includes("your_supabase") ||
    trimmed.includes("replace_with")
  ) {
    return false;
  }
  return true;
}

export function isSupabaseConfigured(): boolean {
  return (
    isConfiguredValue(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
    isConfiguredValue(process.env.SUPABASE_SERVICE_ROLE_KEY)
  );
}

/**
 * Returns a server-only Supabase admin client, or null when Supabase is not configured.
 */
export function getSupabaseAdminClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) {
    return null;
  }

  if (cachedAdminClient) {
    return cachedAdminClient;
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL!.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!.trim();

  cachedAdminClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return cachedAdminClient;
}
