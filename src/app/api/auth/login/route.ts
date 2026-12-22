import { handle, HttpError, ok, readJson } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";
import { loginSchema } from "@/lib/validation";
import type { Role } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const input = loginSchema.parse(await readJson(request));
    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({ email: input.email, password: input.password });
    if (error || !data.user) {
      // Pesan sengaja generik agar tidak membocorkan apakah email terdaftar.
      throw new HttpError(401, "Email atau password salah.", "invalid_credentials");
    }
    const { data: profile } = await supabase.from("profiles").select("id, role, full_name, email").eq("id", data.user.id).maybeSingle();
    if (!profile) {
      await supabase.auth.signOut();
      throw new HttpError(401, "Profil akun tidak ditemukan.", "no_profile");
    }
    if (input.role && profile.role !== input.role) {
      await supabase.auth.signOut();
      const label = input.role === "teacher" ? "guru" : input.role === "parent" ? "orang tua" : "siswa";
      throw new HttpError(403, `Akun ini bukan akun ${label}. Pilih peran yang sesuai.`, "wrong_role");
    }
    return ok({ user: { id: profile.id, role: profile.role as Role, name: profile.full_name, email: profile.email ?? input.email } });
  });
}
