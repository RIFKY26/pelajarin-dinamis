import type { SupabaseClient } from "@supabase/supabase-js";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AuthUser, OnboardingPayload, Role } from "@/lib/types";
import { mapProfile, mapSettings } from "./mappers";

export async function getProfileBundle(supabase: SupabaseClient, userId: string) {
  const [profile, settings] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
  ]);
  if (profile.error) throw profile.error;
  if (settings.error) throw settings.error;
  return { profile: mapProfile(profile.data), ...mapSettings(settings.data) };
}

export async function updateProfile(
  supabase: SupabaseClient,
  userId: string,
  patch: { name?: string; school?: string; goal?: string; alias?: string | null; leaderboardOptIn?: boolean }
) {
  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.full_name = patch.name;
  if (patch.school !== undefined) update.school = patch.school || null;
  if (patch.goal !== undefined) update.goal = patch.goal;
  if (patch.alias !== undefined) update.alias = patch.alias;
  if (patch.leaderboardOptIn !== undefined) update.leaderboard_opt_in = patch.leaderboardOptIn;
  const { error } = await supabase.from("profiles").update(update).eq("id", userId);
  if (error) throw error;
}

export async function updateSettings(
  supabase: SupabaseClient,
  userId: string,
  patch: {
    theme?: string;
    textSize?: string;
    homeMode?: string;
    dailyGoal?: number;
    adaptations?: Record<string, boolean>;
  }
) {
  const row: Record<string, unknown> = { user_id: userId };
  if (patch.theme !== undefined) row.theme = patch.theme;
  if (patch.textSize !== undefined) row.text_size = patch.textSize;
  if (patch.homeMode !== undefined) row.home_mode = patch.homeMode;
  if (patch.dailyGoal !== undefined) row.daily_goal = patch.dailyGoal;
  if (patch.adaptations !== undefined) row.adaptations = patch.adaptations;
  const { error } = await supabase.from("user_settings").upsert(row, { onConflict: "user_id" });
  if (error) throw error;
}

export async function completeOnboarding(supabase: SupabaseClient, payload: OnboardingPayload) {
  const { error } = await supabase.rpc("complete_onboarding", { p: payload });
  if (error) throw error;
}

export async function regenerateParentCode(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.rpc("regenerate_parent_code");
  if (error) throw error;
  return data as string;
}

export async function linkStudent(supabase: SupabaseClient, code: string) {
  const { data, error } = await supabase.rpc("link_student_by_code", { p_code: code });
  if (error) throw error;
  return data as { studentId: string; name: string };
}

/**
 * Registrasi dikontrol server: role ditulis ke app_metadata (hanya bisa lewat service role),
 * sehingga trigger handle_new_user tidak pernah mempercayai input pengguna untuk role.
 */
export async function registerAccount(input: { role: Role; name: string; email: string; password: string }): Promise<AuthUser> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.createUser({
    email: input.email,
    password: input.password,
    email_confirm: true,
    user_metadata: { full_name: input.name },
    app_metadata: { role: input.role },
  });
  if (error || !data.user) {
    const message = error?.message ?? "";
    if (/already|registered|exists/i.test(message)) {
      const conflict = new Error("Email sudah terdaftar.") as Error & { code: string };
      conflict.code = "23505";
      throw conflict;
    }
    throw error ?? new Error("createUser gagal");
  }
  return { id: data.user.id, role: input.role, name: input.name, email: input.email };
}
