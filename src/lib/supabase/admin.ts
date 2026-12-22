import "server-only";
import { createClient } from "@supabase/supabase-js";

/**
 * Client service role. MELEWATI RLS. Hanya boleh dipakai di server (route handler terpilih)
 * dan script CLI lokal. Jangan pernah mengimpor file ini dari komponen client.
 */
export function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL belum diisi di .env.local.");
  if (!serviceKey) throw new Error("SUPABASE_SERVICE_ROLE_KEY belum diisi di .env.local (hanya untuk server/script).");
  return createClient(url, serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}
