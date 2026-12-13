import { createClient as createSupabaseClient } from "@supabase/supabase-js";

// No login: every request uses the public (anon) role, limited by the table's RLS policies
export function createClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { persistSession: false } },
  );
}
