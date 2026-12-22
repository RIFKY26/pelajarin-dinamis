import "server-only";
import { NextResponse } from "next/server";
import type { SupabaseClient, User } from "@supabase/supabase-js";
import { ZodError } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { AuthUser, Role } from "@/lib/types";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

export type AuthContext = { supabase: SupabaseClient; user: AuthUser; authUser: User };

/**
 * Selalu memvalidasi sesi lewat auth.getUser() (verifikasi ke server Auth),
 * bukan getSession() yang hanya membaca cookie.
 */
export async function requireUser(): Promise<AuthContext> {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) throw new HttpError(401, "Silakan masuk terlebih dahulu.", "unauthenticated");

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("id, role, full_name, email")
    .eq("id", data.user.id)
    .maybeSingle();
  if (profileError) throw profileError;
  if (!profile) throw new HttpError(401, "Profil akun tidak ditemukan.", "no_profile");

  return {
    supabase,
    authUser: data.user,
    user: { id: profile.id, role: profile.role as Role, name: profile.full_name, email: profile.email ?? data.user.email ?? "" },
  };
}

export async function requireRole(...roles: Role[]): Promise<AuthContext> {
  const context = await requireUser();
  if (!roles.includes(context.user.role)) {
    throw new HttpError(403, "Akun ini tidak punya akses ke sumber daya tersebut.", "forbidden");
  }
  return context;
}

const PG_MESSAGES: Record<string, { status: number; message: string }> = {
  unauthenticated: { status: 401, message: "Silakan masuk terlebih dahulu." },
  forbidden: { status: 403, message: "Akun ini tidak punya akses ke aksi tersebut." },
  role_immutable: { status: 403, message: "Peran akun tidak dapat diubah." },
  weights_locked: { status: 403, message: "Bobot nilai terkunci selama satu semester." },
  class_not_found: { status: 404, message: "Kode kelas tidak ditemukan. Periksa kembali atau minta kode baru ke guru." },
  already_enrolled: { status: 409, message: "Kamu sudah bergabung di kelas ini." },
  subject_taken: { status: 409, message: "Mapel ini sudah terdaftar di semester ini. Satu mapel hanya boleh satu kelas." },
  code_not_found: { status: 404, message: "Kode tautan tidak valid. Periksa kembali kode dari akun anak." },
  student_already_linked: { status: 409, message: "Anak ini sudah tertaut ke akun orang tua/wali lain." },
  already_linked: { status: 409, message: "Anak ini sudah tertaut ke akunmu." },
  invalid_code: { status: 400, message: "Format kode tidak valid." },
  question_not_found: { status: 404, message: "Soal tidak ditemukan." },
  subject_not_found: { status: 404, message: "Mapel tidak ditemukan." },
  lesson_not_found: { status: 404, message: "Materi tidak ditemukan." },
  no_questions: { status: 404, message: "Mapel ini belum punya bank soal." },
  answers_do_not_match_set: { status: 400, message: "Jawaban tidak sesuai dengan set soal latihan." },
  invalid_answers: { status: 400, message: "Format jawaban tidak valid." },
  invalid_option: { status: 400, message: "Pilihan jawaban tidak valid." },
  invalid_activity_type: { status: 400, message: "Jenis aktivitas tidak valid." },
  invalid_weights: { status: 400, message: "Total bobot nilai harus 100%." },
  not_a_material: { status: 400, message: "Hanya materi yang dapat ditandai selesai." },
};

type PgLike = { code?: string; message?: string };

function fromPostgres(error: PgLike): HttpError | null {
  const key = (error.message ?? "").trim();
  if (PG_MESSAGES[key]) {
    const hit = PG_MESSAGES[key];
    return new HttpError(hit.status, hit.message, key);
  }
  switch (error.code) {
    case "28000":
      return new HttpError(401, "Silakan masuk terlebih dahulu.", "unauthenticated");
    case "42501":
    case "PGRST301":
      return new HttpError(403, "Akun ini tidak punya akses ke sumber daya tersebut.", "forbidden");
    case "P0002":
    case "PGRST116":
      return new HttpError(404, "Data tidak ditemukan.", "not_found");
    case "23505":
      return new HttpError(409, "Data sudah ada.", "conflict");
    case "22023":
    case "22P02":
    case "23514":
    case "23502":
      return new HttpError(400, "Data yang dikirim tidak valid.", "invalid");
    default:
      return null;
  }
}

/** Membungkus handler: error apa pun diubah menjadi JSON konsisten tanpa membocorkan detail internal. */
export async function handle(fn: () => Promise<NextResponse | Response>): Promise<NextResponse | Response> {
  try {
    return await fn();
  } catch (error) {
    if (error instanceof HttpError) {
      return NextResponse.json({ error: error.message, code: error.code }, { status: error.status });
    }
    if (error instanceof ZodError) {
      const first = error.issues[0];
      return NextResponse.json(
        {
          error: first ? `Data tidak valid (${first.path.join(".") || "body"}): ${first.message}` : "Data yang dikirim tidak valid.",
          code: "validation",
          details: error.issues.map((issue) => ({ path: issue.path.join("."), message: issue.message })),
        },
        { status: 400 }
      );
    }
    if (error && typeof error === "object" && ("code" in error || "message" in error)) {
      const mapped = fromPostgres(error as PgLike);
      if (mapped) {
        return NextResponse.json({ error: mapped.message, code: mapped.code }, { status: mapped.status });
      }
    }
    console.error("[api] kesalahan tak terduga:", error);
    return NextResponse.json({ error: "Terjadi kesalahan pada server.", code: "internal" }, { status: 500 });
  }
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Body request harus berupa JSON yang valid.", "invalid_json");
  }
}

export const ok = <T>(data: T, status = 200) => NextResponse.json(data, { status });
