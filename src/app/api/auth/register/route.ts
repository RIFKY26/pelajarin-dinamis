import { handle, HttpError, ok, readJson } from "@/lib/auth/server";
import { registerAccount } from "@/lib/db/users";
import { createClient } from "@/lib/supabase/server";
import { registerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const input = registerSchema.parse(await readJson(request));
    if (input.role === "teacher" && process.env.ALLOW_TEACHER_SIGNUP !== "true") {
      throw new HttpError(403, "Pendaftaran guru dilakukan oleh admin sekolah. Hubungi admin untuk dibuatkan akun.", "teacher_signup_disabled");
    }
    const user = await registerAccount(input);

    // Langsung masuk: cookie sesi HTTP-only diset lewat @supabase/ssr.
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword({ email: input.email, password: input.password });
    if (error) throw new HttpError(500, "Akun dibuat, tetapi gagal masuk otomatis. Silakan masuk manual.", "login_after_register");
    return ok({ user }, 201);
  });
}
