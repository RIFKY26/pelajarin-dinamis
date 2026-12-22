import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Role } from "@/lib/types";

const HOME: Record<Role, string> = { student: "/dashboard", teacher: "/teacher", parent: "/parent" };

/**
 * Guard sisi server untuk layout: sesi divalidasi dengan auth.getUser(), lalu role dicek.
 * Belum login -> /login; salah role -> dashboard role sendiri; siswa belum onboarding -> /onboarding.
 */
export async function requirePageRole(role: Role) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect(`/login?role=${role}`);

  const { data: profile } = await supabase.from("profiles").select("role, onboarded").eq("id", data.user.id).maybeSingle();
  if (!profile) redirect(`/login?role=${role}`);
  if (profile.role !== role) redirect(HOME[profile.role as Role]);
  if (role === "student" && !profile.onboarded) redirect("/onboarding");
}
