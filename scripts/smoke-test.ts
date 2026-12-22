// Smoke test end-to-end terhadap dev server + Supabase nyata.
// Prasyarat: `npm run dev` berjalan, migrasi diterapkan, `npm run db:seed` sudah dijalankan.
// Menjalankan: npm run test:smoke
import { adminClient, requireEnv } from "./lib/env";
import type {
  ApiError,
  AuthUser,
  ParentOverview,
  PracticeSubmitResult,
  PublicQuestion,
  StudentState,
  TeacherOverview,
} from "../src/lib/types";

const env = requireEnv(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SEED_DEMO_PASSWORD"]);
/** Body respons JSON. Field bisa saja tidak ada (mis. respons error), jadi semuanya opsional. */
type Body<T> = Partial<T & ApiError> | null;
type UserBody = { user: AuthUser };

const BASE = (process.env.SMOKE_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const PASSWORD = env.SEED_DEMO_PASSWORD;

let failures = 0;
const check = (label: string, ok: boolean, detail?: unknown) => {
  console.log(`${ok ? "  ✓" : "  ✗ GAGAL"} ${label}${ok || detail === undefined ? "" : `  -> ${JSON.stringify(detail)}`}`);
  if (!ok) failures += 1;
};

/** Sesi HTTP dengan cookie jar sederhana (meniru browser). */
class Session {
  private jar = new Map<string, string>();
  async request<T = unknown>(path: string, init?: { method?: string; body?: unknown }) {
    const headers: Record<string, string> = {};
    if (init?.body !== undefined) headers["Content-Type"] = "application/json";
    if (this.jar.size) headers.Cookie = [...this.jar].map(([k, v]) => `${k}=${v}`).join("; ");
    const response = await fetch(`${BASE}${path}`, {
      method: init?.method ?? (init?.body !== undefined ? "POST" : "GET"),
      headers,
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
      redirect: "manual",
    });
    for (const line of response.headers.getSetCookie()) {
      const [pair] = line.split(";");
      const index = pair.indexOf("=");
      const name = pair.slice(0, index).trim();
      const value = pair.slice(index + 1);
      if (/max-age=0|expires=thu, 01 jan 1970/i.test(line) || value === "") this.jar.delete(name);
      else this.jar.set(name, value);
    }
    let json: Body<T> = null;
    try {
      json = (await response.json()) as Body<T>;
    } catch {
      // bukan JSON
    }
    return { status: response.status, json, headers: response.headers };
  }
  get cookieNames() {
    return [...this.jar.keys()];
  }
}

async function login(email: string, role: string) {
  const session = new Session();
  const res = await session.request<UserBody>("/api/auth/login", { body: { email, password: PASSWORD, role } });
  return { session, res };
}

async function main() {
  console.log(`Smoke test -> ${BASE}\n`);
  const admin = adminClient();
  let testStudentId: string | null = null;

  try {
    console.log("1. Endpoint privat tanpa login");
    const anon = new Session();
    for (const path of ["/api/dashboard", "/api/auth/me", "/api/teacher/overview", "/api/parent/overview", "/api/subjects", "/api/practice/matematika"]) {
      check(`GET ${path} -> 401`, (await anon.request(path)).status === 401);
    }
    check("POST /api/practice/matematika/submit -> 401", (await anon.request("/api/practice/matematika/submit", { body: { answers: [] } })).status === 401);
    const page = await anon.request("/dashboard");
    check("halaman /dashboard tanpa login -> redirect ke /login", [302, 303, 307, 308].includes(page.status) && (page.headers.get("location") ?? "").includes("/login"), page.status);
    check("login password salah -> 401", (await anon.request("/api/auth/login", { body: { email: "raka@pelajarin.id", password: "salah-salah" } })).status === 401);
    check("body tidak valid -> 400", (await anon.request("/api/auth/login", { body: { email: "bukan-email" } })).status === 400);

    console.log("2. Login 3 peran");
    const student = await login("raka@pelajarin.id", "student");
    const teacher = await login("rina@pelajarin.id", "teacher");
    const parent = await login("andi@pelajarin.id", "parent");
    check("siswa login 200", student.res.status === 200, student.res.json);
    check("guru login 200", teacher.res.status === 200, teacher.res.json);
    check("orang tua login 200", parent.res.status === 200, parent.res.json);
    check("cookie sesi di-set (HTTP-only dikelola Supabase SSR)", student.session.cookieNames.some((n) => n.startsWith("sb-")), student.session.cookieNames);
    check("peran salah ditolak (guru memilih peran siswa) -> 403", (await login("rina@pelajarin.id", "student")).res.status === 403);
    check("/api/auth/me mengembalikan peran benar", (await teacher.session.request<UserBody>("/api/auth/me")).json?.user?.role === "teacher");

    console.log("3. RBAC lintas peran");
    check("siswa -> /api/teacher/overview = 403", (await student.session.request("/api/teacher/overview")).status === 403);
    check("siswa -> /api/parent/overview = 403", (await student.session.request("/api/parent/overview")).status === 403);
    check("guru -> /api/dashboard (data siswa) = 403", (await teacher.session.request("/api/dashboard")).status === 403);
    check("guru -> submit latihan = 403", (await teacher.session.request("/api/practice/matematika/submit", { body: { answers: [{ questionId: "mtk-1", selected: 0 }] } })).status === 403);
    check("orang tua -> /api/teacher/overview = 403", (await parent.session.request("/api/teacher/overview")).status === 403);
    check("orang tua -> buat kelas = 403", (await parent.session.request("/api/teacher/classes", { body: { name: "x", subject: "matematika", grade: "SMA 11" } })).status === 403);
    const parentOverview = await parent.session.request<ParentOverview>("/api/parent/overview");
    const childNames: string[] = (parentOverview.json?.children ?? []).map((c) => c.name);
    check("orang tua hanya melihat anak tertaut (tanpa Bima/Sari/Alya)", childNames.length >= 1 && !childNames.some((n) => /Bima|Sari|Alya|Dimas/.test(n)), childNames);

    console.log("4. Akun siswa uji baru: daftar -> onboarding -> gabung kelas -> tautkan orang tua");
    const email = `smoke-${Date.now()}@pelajarin.test`;
    const fresh = new Session();
    const reg = await fresh.request<UserBody>("/api/auth/register", { body: { role: "student", name: "Siswa Smoke", email, password: PASSWORD } });
    check("register siswa 201", reg.status === 201, reg.json);
    testStudentId = reg.json?.user?.id ?? null;
    check("register guru tanpa izin -> 403", (await new Session().request("/api/auth/register", { body: { role: "teacher", name: "Guru Palsu", email: `x-${Date.now()}@pelajarin.test`, password: PASSWORD } })).status === 403);
    const onboard = await fresh.request("/api/onboarding", {
      body: { name: "Siswa Smoke", school: "SMAN Uji", level: "SMA", grade: "11", goal: "Persiapan ujian", interests: ["Matematika"], habit: "Malam di rumah", theme: "light", textSize: "md", dailyGoal: 15 },
    });
    check("onboarding 200", onboard.status === 200, onboard.json);
    const join = await fresh.request("/api/classes", { body: { code: "MTK11A-9K2" } });
    check("gabung kelas Matematika 11A 201", join.status === 201, join.json);
    check("gabung kelas dengan mapel sama dua kali -> 409", (await fresh.request("/api/classes", { body: { code: "MTK11B-4F7" } })).status === 409);
    check("kode kelas salah -> 404", (await fresh.request("/api/classes", { body: { code: "TIDAK-ADA" } })).status === 404);
    const state0 = (await fresh.request<StudentState>("/api/dashboard")).json;
    check("dashboard siswa uji: XP 0, profil terisi", state0?.xp === 0 && state0?.profile?.onboarded === true, state0?.xp);
    const link = await parent.session.request("/api/parent/link-student", { body: { code: state0?.parentCode } });
    check("orang tua menautkan siswa uji 201", link.status === 201, link.json);
    check("tautan kedua kali oleh orang tua yang sama -> 409", (await parent.session.request("/api/parent/link-student", { body: { code: state0?.parentCode } })).status === 409);

    console.log("5. Latihan: soal tanpa kunci + submit server-side");
    const set = await fresh.request<{ questions: PublicQuestion[] }>("/api/practice/matematika");
    const questions = set.json?.questions ?? [];
    check("5 soal diterima", questions.length === 5, questions.length);
    check("soal TIDAK memuat kunci jawaban/pembahasan", questions.every((q) => !("answer" in q) && !("answerIndex" in q) && !("answer_index" in q) && !("explanation" in q)), Object.keys(questions[0] ?? {}));
    const { data: keys } = await admin.from("questions").select("id, answer_index").in("id", questions.map((q) => q.id));
    const key = new Map((keys ?? []).map((k) => [k.id as string, k.answer_index as number]));
    const answers = questions.map((q, i) => ({ questionId: q.id, selected: i === 0 ? ((key.get(q.id) ?? 0) + 1) % 4 : (key.get(q.id) ?? 0) }));
    // Klien nakal mencoba menyuntikkan skor/XP/level: field ini harus diabaikan.
    const submit = await fresh.request<PracticeSubmitResult>("/api/practice/matematika/submit", { body: { activityType: "Latihan", minutes: 8, answers, score: 100, xp: 9999, level: 99, streak: 365 } });
    check("submit 200", submit.status === 200, submit.json);
    check("4 dari 5 benar, akurasi 80", submit.json?.correctCount === 4 && submit.json?.accuracy === 80, submit.json);
    check("XP dihitung server (bukan 9999)", (submit.json?.xp?.total ?? 0) > 0 && (submit.json?.xp?.total ?? 100) < 100, submit.json?.xp);
    check("streak dihitung server (1), bukan 365", submit.json?.streak === 1, submit.json?.streak);
    check("kunci & pembahasan baru muncul setelah submit", Boolean(submit.json?.answers?.every((a) => typeof a.explanation === "string" && typeof a.correctIndex === "number")));
    check("submit tidak lengkap -> 400", (await fresh.request("/api/practice/matematika/submit", { body: { answers: [{ questionId: questions[0]?.id, selected: 0 }] } })).status === 400);

    const state1 = (await fresh.request<StudentState>("/api/dashboard")).json;
    check("XP bertahan setelah dibaca ulang dari database", state1?.xp === submit.json?.xpAfter && (state1?.xp ?? 0) > 0, state1?.xp);
    check("riwayat memuat aktivitas baru", state1?.history?.[0]?.xp === submit.json?.xp?.total, state1?.history?.[0]);
    const retry = await fresh.request<PracticeSubmitResult>("/api/practice/matematika/submit", { body: { activityType: "Latihan", minutes: 8, answers } });
    check("ulang di hari sama: 0 XP (anti-farming)", retry.status === 200 && retry.json?.xp?.total === 0, retry.json?.xp);

    console.log("6. Progres terbaru terlihat di guru & orang tua");
    const tOverview = (await teacher.session.request<TeacherOverview>("/api/teacher/overview")).json;
    const mine = (tOverview?.students ?? []).find((s) => s.name === "Siswa Smoke");
    check("guru melihat siswa uji di kelasnya", Boolean(mine), tOverview?.students?.length);
    check("progres siswa uji > 0 di dashboard guru", (mine?.progress ?? 0) > 0, mine);
    check("nilai komponen latihan terisi (nilai pertama)", mine?.components?.latihan !== null && mine?.components?.latihan !== undefined, mine?.components);
    const pOverview = (await parent.session.request<ParentOverview>("/api/parent/overview")).json;
    const child = (pOverview?.children ?? []).find((c) => c.name === "Siswa Smoke");
    check("orang tua melihat siswa uji setelah tertaut", Boolean(child), pOverview?.children?.map((c) => c.name));
    check("data matematika siswa uji tampil di orang tua", Boolean(child?.subjects?.some((s) => s.name === "Matematika" && s.progress > 0)), child?.subjects);
    check("guru tidak melihat siswa kelas guru lain", !(tOverview?.students ?? []).some((s) => /Nadia/.test(s.name)));
  } finally {
    console.log("\n7. Pembersihan data uji");
    if (testStudentId) {
      const { error } = await admin.auth.admin.deleteUser(testStudentId);
      check("akun uji dihapus (cascade ke seluruh data turunan)", !error, error?.message);
      const { count } = await admin.from("practice_attempts").select("*", { count: "exact", head: true }).eq("student_id", testStudentId);
      check("tidak ada sisa attempt siswa uji", count === 0, count);
    }
  }

  console.log(failures ? `\n✗ ${failures} pemeriksaan gagal\n` : "\n✓ Semua pemeriksaan smoke test lolos\n");
  process.exit(failures ? 1 : 0);
}

main().catch((error) => {
  console.error("\n✗ Smoke test berhenti karena error:", error instanceof Error ? error.message : error);
  console.error("  Pastikan `npm run dev` berjalan di", BASE, "dan `npm run db:seed` sudah dijalankan.\n");
  process.exit(1);
});
