// Seed demo PELAJARIN. IDEMPOTENT: aman dijalankan berkali-kali (upsert dengan kunci deterministik,
// progres nyata siswa tidak ditimpa). Dijalankan: npm run db:seed
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import { BADGES, QUESTIONS, SUBJECTS } from "../src/lib/data";
import { getGlobalLevel } from "../src/lib/gamification";
import {
  ACCOUNTS,
  ASSIGNMENTS,
  BADGE_CRITERIA,
  CLASSES,
  COMPONENTS,
  DAILY,
  EARNED_BADGES,
  PROGRESS,
  RAKA_HISTORY,
  SUBJECT_CATEGORY,
  type SeedAccount,
} from "../supabase/seed-data";
import { adminClient, requireEnv } from "./lib/env";

const NAMESPACE = "pelajarin-seed:";

function uuidFrom(name: string): string {
  const hash = createHash("sha1").update(NAMESPACE + name).digest();
  hash[6] = (hash[6] & 0x0f) | 0x50;
  hash[8] = (hash[8] & 0x3f) | 0x80;
  const hex = hash.subarray(0, 16).toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const wibDate = (date: Date) => new Date(date.getTime() + WIB_OFFSET_MS).toISOString().slice(0, 10);
const shiftDate = (isoDate: string, days: number) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};
const currentSemester = () => {
  const wib = new Date(Date.now() + WIB_OFFSET_MS);
  return `${wib.getUTCFullYear()}-${wib.getUTCMonth() + 1 >= 7 ? "S1" : "S2"}`;
};

function must<T>(result: { data: T | null; error: { message: string } | null }, label: string): T {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data as T;
}

async function upsert(
  admin: SupabaseClient,
  table: string,
  rows: Record<string, unknown>[],
  onConflict: string,
  ignoreDuplicates = false
) {
  if (!rows.length) return;
  for (let i = 0; i < rows.length; i += 200) {
    const { error } = await admin
      .from(table)
      .upsert(rows.slice(i, i + 200), { onConflict, ignoreDuplicates });
    if (error) throw new Error(`upsert ${table}: ${error.message}`);
  }
}

async function loadUsersByEmail(admin: SupabaseClient): Promise<Map<string, { id: string; role?: string }>> {
  const map = new Map<string, { id: string; role?: string }>();
  for (let page = 1; page < 50; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 200 });
    if (error) throw new Error(`listUsers: ${error.message}`);
    for (const user of data.users) {
      if (user.email) map.set(user.email.toLowerCase(), { id: user.id, role: user.app_metadata?.role as string });
    }
    if (data.users.length < 200) break;
  }
  return map;
}

async function ensureAccounts(admin: SupabaseClient, password: string): Promise<Map<string, string>> {
  const existing = await loadUsersByEmail(admin);
  const ids = new Map<string, string>();
  for (const account of ACCOUNTS) {
    const found = existing.get(account.email.toLowerCase());
    if (found) {
      ids.set(account.key, found.id);
      if (found.role !== account.role) {
        const { error } = await admin.auth.admin.updateUserById(found.id, { app_metadata: { role: account.role } });
        if (error) throw new Error(`updateUser ${account.email}: ${error.message}`);
      }
      continue;
    }
    const { data, error } = await admin.auth.admin.createUser({
      email: account.email,
      password,
      email_confirm: true,
      user_metadata: { full_name: account.name },
      app_metadata: { role: account.role },
    });
    if (error || !data.user) throw new Error(`createUser ${account.email}: ${error?.message}`);
    ids.set(account.key, data.user.id);
    console.log(`  + akun dibuat: ${account.email} (${account.role})`);
  }
  return ids;
}

async function seedProfiles(admin: SupabaseClient, ids: Map<string, string>) {
  const rows = ACCOUNTS.map((account: SeedAccount) => ({
    id: ids.get(account.key),
    role: account.role,
    full_name: account.name,
    email: account.email,
    school: account.school ?? null,
    level: account.level ?? null,
    grade: account.grade ?? null,
    goal: account.goal ?? null,
    habit: account.habit ?? null,
    interests: account.interests ?? [],
    alias: account.alias ?? null,
    onboarded: true,
  }));
  await upsert(admin, "profiles", rows, "id");

  // Pengaturan awal hanya dibuat bila belum ada (jangan menimpa pilihan pengguna).
  await upsert(
    admin,
    "user_settings",
    ACCOUNTS.map((account) => ({ user_id: ids.get(account.key), daily_goal: 15 })),
    "user_id",
    true
  );

  const codes = ACCOUNTS.filter((a) => a.parentCode).map((a) => ({
    student_id: ids.get(a.key),
    code: a.parentCode,
  }));
  await upsert(admin, "parent_link_codes", codes, "student_id");
}

async function seedCatalog(admin: SupabaseClient) {
  await upsert(
    admin,
    "subjects",
    SUBJECTS.map((subject, index) => ({
      slug: subject.slug,
      name: subject.name,
      tagline: subject.tagline,
      description: subject.description,
      color: subject.color,
      soft: subject.soft,
      icon: subject.icon,
      category: SUBJECT_CATEGORY[subject.slug],
      sort_order: index,
    })),
    "slug"
  );

  const units: Record<string, unknown>[] = [];
  const lessons: Record<string, unknown>[] = [];
  for (const subject of SUBJECTS) {
    subject.units.forEach((unit, unitIndex) => {
      units.push({ id: unit.id, subject_slug: subject.slug, title: unit.title, subtitle: unit.subtitle, sort_order: unitIndex });
      unit.lessons.forEach((lesson, lessonIndex) => {
        lessons.push({
          id: lesson.id, unit_id: unit.id, title: lesson.title, kind: lesson.kind,
          xp: lesson.xp, minutes: lesson.minutes, sort_order: lessonIndex,
        });
      });
    });
  }
  await upsert(admin, "units", units, "id");
  await upsert(admin, "lessons", lessons, "id");

  const perSubject: Record<string, number> = {};
  await upsert(
    admin,
    "questions",
    QUESTIONS.map((question) => {
      perSubject[question.subject] = (perSubject[question.subject] ?? -1) + 1;
      return {
        id: question.id,
        subject_slug: question.subject,
        topic: question.topic,
        difficulty: question.difficulty,
        qtype: question.type,
        prompt: question.prompt,
        options: question.options,
        answer_index: question.answer,
        explanation: question.explanation,
        sort_order: perSubject[question.subject],
        active: true,
      };
    }),
    "id"
  );

  await upsert(
    admin,
    "badges",
    BADGES.map((badge, index) => ({
      id: badge.id,
      name: badge.name,
      description: badge.description,
      icon: badge.icon,
      tone: badge.tone,
      criteria_type: BADGE_CRITERIA[badge.id].type,
      criteria_value: BADGE_CRITERIA[badge.id].value,
      sort_order: index,
    })),
    "id"
  );
}

async function seedClasses(admin: SupabaseClient, ids: Map<string, string>) {
  const semester = currentSemester();
  await upsert(
    admin,
    "classes",
    CLASSES.map((cls) => ({
      code: cls.code,
      teacher_id: ids.get(cls.teacher),
      subject_slug: cls.subject,
      name: cls.name,
      grade_label: cls.grade,
      semester,
      weight_latihan: cls.weights[0],
      weight_kuis: cls.weights[1],
      weight_ujian: cls.weights[2],
    })),
    "code"
  );
  const rows = must(await admin.from("classes").select("id, code, semester, subject_slug"), "select classes") as Array<{
    id: string; code: string; semester: string; subject_slug: string;
  }>;
  const byCode = new Map(rows.map((row) => [row.code, row]));

  const enrollments: Record<string, unknown>[] = [];
  for (const cls of CLASSES) {
    const row = byCode.get(cls.code);
    if (!row) continue;
    for (const student of cls.students) {
      enrollments.push({
        class_id: row.id,
        student_id: ids.get(student),
        subject_slug: row.subject_slug,
        semester: row.semester,
      });
    }
  }
  await upsert(admin, "class_enrollments", enrollments, "class_id,student_id");

  await upsert(
    admin,
    "assignments",
    ASSIGNMENTS.map((item) => ({
      id: uuidFrom(`assignment:${item.key}`),
      class_id: byCode.get(item.classCode)?.id,
      title: item.title,
      activity_type: item.type,
      due_label: item.due,
    })),
    "id"
  );

  // Orang tua <-> anak.
  await upsert(
    admin,
    "parent_student_links",
    ["raka", "nadia"].map((child) => ({ parent_id: ids.get("andi"), student_id: ids.get(child) })),
    "student_id",
    true
  );
  return byCode;
}

async function seedStudentData(admin: SupabaseClient, ids: Map<string, string>, classByCode: Map<string, { id: string }>) {
  const today = wibDate(new Date());

  // Statistik: hanya diisi bila siswa belum punya aktivitas (jangan menimpa progres nyata).
  for (const account of ACCOUNTS.filter((a) => a.stats)) {
    const userId = ids.get(account.key)!;
    const stats = account.stats!;
    const { data } = await admin.from("student_stats").select("xp, completed_activities").eq("user_id", userId).maybeSingle();
    if (!data) {
      await upsert(admin, "student_stats", [{ user_id: userId }], "user_id", true);
    }
    if (!data || (data.xp === 0 && data.completed_activities === 0)) {
      must(
        await admin.from("student_stats").update({
          xp: stats.xp,
          level: getGlobalLevel(stats.xp).level,
          streak: stats.streak,
          best_streak: stats.streak,
          last_active_date: shiftDate(today, -stats.lastActiveDaysAgo),
          completed_activities: stats.completed,
        }).eq("user_id", userId).select("user_id"),
        `stats ${account.key}`
      );
    }
  }

  await upsert(
    admin,
    "user_progress",
    PROGRESS.map((row) => ({
      user_id: ids.get(row.student),
      subject_slug: row.subject,
      xp: row.xp,
      progress_percent: row.progress,
      current_difficulty: row.difficulty,
      weak_topics: row.weak,
      strong_topics: row.strong,
      last_activity_at: new Date(Date.now() - 3600_000).toISOString(),
    })),
    "user_id,subject_slug",
    true
  );

  // Kelas yang diikuti tiap siswa per mapel (untuk class_id di attempt).
  const classOf = new Map<string, string>();
  for (const cls of CLASSES) {
    for (const student of cls.students) classOf.set(`${student}:${cls.subject}`, classByCode.get(cls.code)!.id);
  }
  const questionsBySubject = new Map<string, typeof QUESTIONS>();
  for (const question of QUESTIONS) {
    const list = questionsBySubject.get(question.subject) ?? [];
    list.push(question);
    questionsBySubject.set(question.subject, list);
  }
  const difficultyOf = new Map(PROGRESS.map((p) => [`${p.student}:${p.subject}`, p.difficulty]));

  const attempts: Record<string, unknown>[] = [];
  const answers: Record<string, unknown>[] = [];

  const addAttempt = (opts: {
    key: string; student: string; subject: string; type: "Latihan" | "Kuis" | "Ujian"; title: string;
    accuracyPct: number; score: number; xp: number; countsForGrade: boolean; createdAt: Date; minutes: number;
  }) => {
    const id = uuidFrom(`attempt:${opts.key}`);
    const subjectQuestions = questionsBySubject.get(opts.subject) ?? [];
    // Hanya nilai 100 yang boleh menjadi semua-benar; selain itu dibatasi 4/5 agar badge "Ujian sempurna" tidak terbuka tak sengaja.
    const k = opts.accuracyPct >= 100 ? subjectQuestions.length : Math.min(Math.max(subjectQuestions.length - 1, 0), Math.round(opts.accuracyPct / 20));
    const rotate = parseInt(createHash("sha1").update(opts.key).digest("hex").slice(0, 4), 16) % Math.max(subjectQuestions.length, 1);
    attempts.push({
      id,
      student_id: ids.get(opts.student),
      subject_slug: opts.subject,
      class_id: classOf.get(`${opts.student}:${opts.subject}`) ?? null,
      activity_type: opts.type,
      activity_key: `${opts.subject}:${opts.type.toLowerCase()}:seed-${opts.key.split(":").slice(1).join("-")}`,
      title: opts.title,
      difficulty: difficultyOf.get(`${opts.student}:${opts.subject}`) ?? "Easy",
      correct_count: k,
      total_count: subjectQuestions.length,
      accuracy: Math.round((k / Math.max(subjectQuestions.length, 1)) * 100),
      score: opts.score,
      xp_completion: opts.xp > 0 ? Math.min(5, opts.xp) : 0,
      xp_answer: opts.xp > 0 ? Math.max(0, opts.xp - 5) : 0,
      xp_total: opts.xp,
      minutes: opts.minutes,
      counts_for_grade: opts.countsForGrade,
      is_seed: true,
      created_at: opts.createdAt.toISOString(),
    });
    subjectQuestions.forEach((question, index) => {
      const correct = (index + rotate) % subjectQuestions.length < k;
      answers.push({
        attempt_id: id,
        question_id: question.id,
        topic: question.topic,
        difficulty: question.difficulty,
        selected_index: correct ? question.answer : (question.answer + 1) % question.options.length,
        is_correct: correct,
        xp_awarded: 0,
        created_at: opts.createdAt.toISOString(),
      });
    });
  };

  // Nilai komponen (dasar nilai akhir guru/orang tua).
  COMPONENTS.forEach((row, rowIndex) => {
    const subjectName = SUBJECTS.find((s) => s.slug === row.subject)?.name ?? row.subject;
    (["latihan", "kuis", "ujian"] as const).forEach((component, componentIndex) => {
      const score = row[component];
      if (score === null) return;
      const type = component === "latihan" ? "Latihan" : component === "kuis" ? "Kuis" : "Ujian";
      addAttempt({
        key: `grade:${row.student}:${row.subject}:${component}`,
        student: row.student,
        subject: row.subject,
        type,
        title: `${type} ${subjectName}`,
        accuracyPct: score,
        score,
        xp: 0,
        countsForGrade: true,
        createdAt: new Date(Date.now() - (9 + rowIndex + componentIndex * 2) * 86_400_000),
        minutes: 8,
      });
    });
  });

  // Riwayat aktivitas Raka (tampil di beranda/progres).
  for (const item of RAKA_HISTORY) {
    addAttempt({
      key: `history:raka:${item.key}`,
      student: "raka",
      subject: item.subject,
      type: "type" in item && item.type ? item.type : "Latihan",
      title: item.title,
      accuracyPct: item.accuracy,
      score: item.accuracy,
      xp: item.xp,
      countsForGrade: false,
      createdAt: new Date(Date.now() - item.minutesAgo * 60_000),
      minutes: 8,
    });
  }

  await upsert(admin, "practice_attempts", attempts, "id");
  await upsert(admin, "practice_answers", answers, "attempt_id,question_id");

  // Aktivitas harian 7 hari terakhir.
  const daily: Record<string, unknown>[] = [];
  for (const [student, entries] of Object.entries(DAILY)) {
    entries.forEach(([subject, minutes], index) => {
      if (!subject || minutes <= 0) return;
      daily.push({
        user_id: ids.get(student),
        day: shiftDate(today, index - 6),
        subject_slug: subject,
        minutes,
        xp: 0,
        attempts: 1,
      });
    });
  }
  await upsert(admin, "daily_activity", daily, "user_id,day,subject_slug");

  // Materi pertama tiap mapel sudah selesai untuk Raka (status "done" di mock).
  await upsert(
    admin,
    "lesson_completions",
    SUBJECTS.map((subject) => ({ user_id: ids.get("raka"), lesson_id: `${subject.slug}-u1-l1` })),
    "user_id,lesson_id",
    true
  );

  const earned: Record<string, unknown>[] = [];
  for (const [student, badgeIds] of Object.entries(EARNED_BADGES)) {
    for (const badgeId of badgeIds) earned.push({ user_id: ids.get(student), badge_id: badgeId });
  }
  await upsert(admin, "user_badges", earned, "user_id,badge_id", true);
}

async function summary(admin: SupabaseClient) {
  const tables = [
    "profiles", "user_settings", "parent_link_codes", "parent_student_links", "subjects", "units", "lessons",
    "questions", "badges", "classes", "class_enrollments", "assignments", "practice_attempts", "practice_answers",
    "user_progress", "lesson_completions", "student_stats", "daily_activity", "user_badges",
  ];
  console.log("\nRingkasan jumlah baris:");
  for (const table of tables) {
    const { count, error } = await admin.from(table).select("*", { count: "exact", head: true });
    console.log(`  ${table.padEnd(22)} ${error ? `error: ${error.message}` : count}`);
  }
  console.log("\nAkun demo (password = nilai SEED_DEMO_PASSWORD di .env.local):");
  for (const account of ACCOUNTS) console.log(`  ${account.role.padEnd(8)} ${account.email.padEnd(26)} ${account.name}`);
}

export async function runSeed(admin: SupabaseClient, password: string) {
  console.log("1/5 Katalog (mapel, materi, soal, badge)…");
  await seedCatalog(admin);
  console.log("2/5 Akun demo…");
  const ids = await ensureAccounts(admin, password);
  console.log("3/5 Profil, pengaturan, kode tautan…");
  await seedProfiles(admin, ids);
  console.log("4/5 Kelas, pendaftaran, tugas, tautan orang tua…");
  const classByCode = await seedClasses(admin, ids);
  console.log("5/5 Progres, riwayat, gamifikasi…");
  await seedStudentData(admin, ids, classByCode as Map<string, { id: string }>);
  await summary(admin);
  return ids;
}

async function main() {
  const env = requireEnv(["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY", "SEED_DEMO_PASSWORD"]);
  if (env.SEED_DEMO_PASSWORD.length < 8) {
    console.error("✗ SEED_DEMO_PASSWORD minimal 8 karakter.");
    process.exit(1);
  }
  await runSeed(adminClient(), env.SEED_DEMO_PASSWORD);
  console.log("\n✓ Seed selesai (aman diulang).\n");
}

// Hanya jalan bila dieksekusi langsung (`npm run db:seed`), bukan saat diimpor oleh test.
if (process.argv[1] && /seed\.ts$/.test(process.argv[1])) {
  main().catch((error) => {
    console.error(`\n✗ Seed gagal: ${error instanceof Error ? error.message : error}\n`);
    process.exit(1);
  });
}
