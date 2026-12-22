// Pembantu CLI: validasi env dan pembuatan client admin TANPA mengimpor "server-only".
import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export function requireEnv(names: string[]): Record<string, string> {
  const missing = names.filter((name) => !process.env[name]?.trim());
  if (missing.length) {
    console.error(`\n✗ Env var belum diisi: ${missing.join(", ")}`);
    console.error("  Salin .env.example menjadi .env.local lalu isi nilainya (lihat supabase/README.md).\n");
    process.exit(1);
  }
  return Object.fromEntries(names.map((name) => [name, process.env[name] as string]));
}

export function adminClient(): SupabaseClient {
  const env = requireEnv(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"]);
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export function anonClient(): SupabaseClient {
  const env = requireEnv(["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"]);
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export const REQUIRED_TABLES = [
  "profiles",
  "user_settings",
  "parent_link_codes",
  "parent_student_links",
  "subjects",
  "units",
  "lessons",
  "questions",
  "badges",
  "classes",
  "class_enrollments",
  "assignments",
  "practice_attempts",
  "practice_answers",
  "user_progress",
  "lesson_completions",
  "student_stats",
  "xp_events",
  "daily_activity",
  "user_badges",
] as const;
