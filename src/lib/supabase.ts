import { createClient, SupabaseClient } from '@supabase/supabase-js';

/**
 * Creates a server-only Supabase client using SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * Never use NEXT_PUBLIC_ for service role credentials.
 */
export function getSupabaseAdmin(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceRoleKey) {
    throw new Error('Supabase server credentials are not configured');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}
