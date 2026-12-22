// Definisi persona & relasi untuk seed demo. Katalog (mapel, materi, soal, badge)
// tetap diambil dari src/lib/data.ts agar tidak ada duplikasi konten.
import type { Difficulty } from "../src/lib/gamification";

export type SeedRole = "student" | "teacher" | "parent";

export type SeedAccount = {
  key: string;
  role: SeedRole;
  email: string;
  name: string;
  school?: string;
  level?: "SMP" | "SMA";
  grade?: string;
  goal?: string;
  habit?: string;
  interests?: string[];
  alias?: string;
  /** Hanya siswa. */
  stats?: { xp: number; streak: number; completed: number; lastActiveDaysAgo: number };
  parentCode?: string;
};

export const ACCOUNTS: SeedAccount[] = [
  // Guru
  { key: "rina", role: "teacher", email: "rina@pelajarin.id", name: "Bu Rina", school: "SMAN 3 Bandung" },
  { key: "dimas-t", role: "teacher", email: "dimas@pelajarin.id", name: "Pak Dimas", school: "SMAN 3 Bandung" },
  { key: "ayu", role: "teacher", email: "ayu@pelajarin.id", name: "Miss Ayu", school: "SMAN 3 Bandung" },
  { key: "hendra", role: "teacher", email: "hendra@pelajarin.id", name: "Pak Hendra", school: "SMPN 5 Bandung" },
  { key: "sinta", role: "teacher", email: "sinta@pelajarin.id", name: "Bu Sinta", school: "SMPN 5 Bandung" },
  { key: "ratna", role: "teacher", email: "ratna@pelajarin.id", name: "Bu Ratna", school: "SMPN 5 Bandung" },
  // Orang tua
  { key: "andi", role: "parent", email: "andi@pelajarin.id", name: "Pak Andi" },
  // Siswa
  {
    key: "raka", role: "student", email: "raka@pelajarin.id", name: "Raka Pratama", school: "SMAN 3 Bandung",
    level: "SMA", grade: "11", goal: "Persiapan ujian", habit: "Malam di rumah",
    interests: ["Matematika", "IPA", "Bahasa Inggris"], alias: "Raka", parentCode: "RAKA-2X7K",
    stats: { xp: 2280, streak: 6, completed: 23, lastActiveDaysAgo: 0 },
  },
  {
    key: "nadia", role: "student", email: "nadia@pelajarin.id", name: "Nadia Putri", school: "SMPN 5 Bandung",
    level: "SMP", grade: "8", goal: "Memperkuat dasar", habit: "Sore di rumah",
    interests: ["Matematika", "IPA", "Bahasa Indonesia"], alias: "BintangJatuh", parentCode: "NADIA-4M9P",
    stats: { xp: 2890, streak: 12, completed: 31, lastActiveDaysAgo: 0 },
  },
  {
    key: "bima", role: "student", email: "bima@pelajarin.id", name: "Bima Saputra", school: "SMAN 3 Bandung",
    level: "SMA", grade: "11", goal: "Persiapan ujian", habit: "Malam di rumah",
    interests: ["Matematika"], alias: "HujanSore",
    stats: { xp: 1820, streak: 0, completed: 12, lastActiveDaysAgo: 2 },
  },
  {
    key: "sari", role: "student", email: "sari@pelajarin.id", name: "Sari Wulandari", school: "SMAN 3 Bandung",
    level: "SMA", grade: "11", goal: "Naik level tiap hari", habit: "Pagi sebelum sekolah",
    interests: ["Matematika", "Bahasa Inggris"], alias: "KopiPagi",
    stats: { xp: 2740, streak: 9, completed: 28, lastActiveDaysAgo: 0 },
  },
  {
    key: "dimas-s", role: "student", email: "dimas.p@pelajarin.id", name: "Dimas Prakoso", school: "SMAN 3 Bandung",
    level: "SMA", grade: "11", goal: "Memperkuat dasar", habit: "Sore di rumah",
    interests: ["Matematika", "IPA"], alias: "Semesta",
    stats: { xp: 1990, streak: 3, completed: 16, lastActiveDaysAgo: 1 },
  },
  {
    key: "alya", role: "student", email: "alya@pelajarin.id", name: "Alya Rahma", school: "SMAN 3 Bandung",
    level: "SMA", grade: "11", goal: "Persiapan ujian", habit: "Malam di rumah",
    interests: ["Matematika", "Informatika"], alias: "PenaBiru",
    stats: { xp: 2140, streak: 11, completed: 25, lastActiveDaysAgo: 0 },
  },
];

export type SeedClass = {
  code: string;
  teacher: string;
  subject: string;
  name: string;
  grade: string;
  weights: [number, number, number];
  students: string[];
};

export const CLASSES: SeedClass[] = [
  { code: "MTK11A-9K2", teacher: "rina", subject: "matematika", name: "Matematika 11A", grade: "SMA 11", weights: [20, 30, 50], students: ["raka", "sari", "alya"] },
  { code: "MTK11B-4F7", teacher: "rina", subject: "matematika", name: "Matematika 11B", grade: "SMA 11", weights: [20, 30, 50], students: ["bima", "dimas-s"] },
  { code: "MTK10C-1QX", teacher: "rina", subject: "matematika", name: "Matematika 10C", grade: "SMA 10", weights: [20, 30, 50], students: [] },
  { code: "IPA11-XYZ", teacher: "dimas-t", subject: "ipa", name: "IPA 11", grade: "SMA 11", weights: [30, 30, 40], students: ["raka"] },
  { code: "ENG11-XYZ", teacher: "ayu", subject: "bahasa-inggris", name: "Bahasa Inggris 11", grade: "SMA 11", weights: [30, 30, 40], students: [] },
  { code: "MTK8A-HND", teacher: "hendra", subject: "matematika", name: "Matematika 8A", grade: "SMP 8", weights: [20, 30, 50], students: ["nadia"] },
  { code: "IPA8A-SNT", teacher: "sinta", subject: "ipa", name: "IPA 8A", grade: "SMP 8", weights: [30, 30, 40], students: ["nadia"] },
  { code: "IND8A-RTN", teacher: "ratna", subject: "bahasa-indonesia", name: "Bahasa Indonesia 8A", grade: "SMP 8", weights: [40, 30, 30], students: ["nadia"] },
];

export type SeedProgress = {
  student: string;
  subject: string;
  xp: number;
  progress: number;
  difficulty: Difficulty;
  weak: string[];
  strong: string[];
};

export const PROGRESS: SeedProgress[] = [
  // Raka: angka dari SUBJECTS di data.ts
  { student: "raka", subject: "matematika", xp: 620, progress: 68, difficulty: "Medium", weak: ["Trigonometri", "Fungsi komposisi"], strong: ["Persamaan linear", "Gradien"] },
  { student: "raka", subject: "ipa", xp: 380, progress: 52, difficulty: "Easy", weak: ["Gaya & Gerak"], strong: ["Tata Surya", "Fotosintesis"] },
  { student: "raka", subject: "bahasa-inggris", xp: 300, progress: 41, difficulty: "Medium", weak: ["Passive voice"], strong: ["Vocabulary"] },
  { student: "raka", subject: "bahasa-indonesia", xp: 170, progress: 30, difficulty: "Easy", weak: [], strong: [] },
  { student: "raka", subject: "ips", xp: 110, progress: 18, difficulty: "Easy", weak: [], strong: [] },
  { student: "raka", subject: "informatika", xp: 60, progress: 12, difficulty: "Easy", weak: [], strong: [] },
  // Nadia: dari PARENT_CHILDREN p2
  { student: "nadia", subject: "matematika", xp: 840, progress: 84, difficulty: "Hard", weak: ["Persamaan kuadrat"], strong: ["Aljabar dasar", "Perbandingan"] },
  { student: "nadia", subject: "ipa", xp: 700, progress: 76, difficulty: "Medium", weak: ["Klasifikasi makhluk hidup"], strong: ["Sistem pencernaan"] },
  { student: "nadia", subject: "bahasa-indonesia", xp: 760, progress: 88, difficulty: "Hard", weak: ["Teks persuasi"], strong: ["Puisi", "Majas"] },
  // Siswa lain: dari TEACHER_STUDENTS
  { student: "bima", subject: "matematika", xp: 420, progress: 45, difficulty: "Easy", weak: ["Fungsi komposisi"], strong: ["Persamaan linear"] },
  { student: "sari", subject: "matematika", xp: 700, progress: 77, difficulty: "Medium", weak: ["Gradien"], strong: ["Persamaan kuadrat"] },
  { student: "dimas-s", subject: "matematika", xp: 520, progress: 58, difficulty: "Medium", weak: ["Persamaan kuadrat"], strong: ["Gradien"] },
  { student: "alya", subject: "matematika", xp: 800, progress: 86, difficulty: "Hard", weak: ["Fungsi"], strong: ["Persamaan kuadrat", "Gradien"] },
];

/** Nilai komponen (latihan, kuis, ujian). null = belum ada aktivitas. */
export const COMPONENTS: Array<{
  student: string;
  subject: string;
  latihan: number | null;
  kuis: number | null;
  ujian: number | null;
}> = [
  { student: "raka", subject: "matematika", latihan: 76, kuis: 85, ujian: 90 },
  { student: "raka", subject: "ipa", latihan: 80, kuis: 79, ujian: 86 },
  { student: "nadia", subject: "matematika", latihan: 88, kuis: 90, ujian: 92 },
  { student: "nadia", subject: "ipa", latihan: 86, kuis: 90, ujian: 92 },
  { student: "nadia", subject: "bahasa-indonesia", latihan: 90, kuis: 91, ujian: 92 },
  { student: "bima", subject: "matematika", latihan: 66, kuis: 72, ujian: 75 },
  { student: "sari", subject: "matematika", latihan: 84, kuis: 89, ujian: 91 },
  { student: "dimas-s", subject: "matematika", latihan: 74, kuis: 80, ujian: 82 },
  { student: "alya", subject: "matematika", latihan: 88, kuis: 90, ujian: 92 },
];

/** Riwayat aktivitas Raka (ACTIVITY_HISTORY di data.ts). minutesAgo diisi relatif terhadap waktu seed. */
export const RAKA_HISTORY = [
  { key: "h1", subject: "matematika", title: "Latihan Fungsi & Persamaan", xp: 19, accuracy: 80, difficulty: "Medium" as Difficulty, minutesAgo: 15 },
  { key: "h2", subject: "ipa", title: "Kuis Tata Surya", type: "Kuis" as const, xp: 28, accuracy: 60, difficulty: "Easy" as Difficulty, minutesAgo: 60 * 24 + 60 * 5 },
  { key: "h3", subject: "bahasa-inggris", title: "Latihan Tenses", xp: 16, accuracy: 80, difficulty: "Medium" as Difficulty, minutesAgo: 60 * 24 + 60 * 3 },
  { key: "h4", subject: "matematika", title: "Latihan Gradien", xp: 22, accuracy: 100, difficulty: "Medium" as Difficulty, minutesAgo: 60 * 24 * 2 },
  { key: "h5", subject: "ips", title: "Materi Indonesia Merdeka", xp: 5, accuracy: 100, difficulty: "Easy" as Difficulty, minutesAgo: 60 * 24 * 3 },
];

/** Menit belajar 7 hari terakhir (WEEKLY_STREAK di data.ts), urutan: 6 hari lalu ... hari ini. */
export const DAILY: Record<string, Array<[string, number]>> = {
  raka: [
    ["matematika", 18], ["ipa", 12], ["bahasa-inggris", 24], ["matematika", 9], ["ipa", 15], ["", 0], ["matematika", 12],
  ],
  nadia: [
    ["matematika", 30], ["ipa", 35], ["bahasa-indonesia", 28], ["matematika", 40], ["ipa", 25], ["bahasa-indonesia", 26], ["matematika", 30],
  ],
};

export const ASSIGNMENTS = [
  { key: "a1", classCode: "MTK11A-9K2", title: "Latihan Trigonometri Dasar", type: "Latihan" as const, due: "Besok, 21.00" },
  { key: "a2", classCode: "MTK11A-9K2", title: "Kuis Fungsi Komposisi", type: "Kuis" as const, due: "Jumat, 23.59" },
  { key: "a3", classCode: "MTK11A-9K2", title: "Ujian Tengah Semester", type: "Ujian" as const, due: "Senin depan" },
];

export const EARNED_BADGES: Record<string, string[]> = {
  raka: ["streak-7", "accuracy-90", "ten-lessons"],
  nadia: ["streak-7", "accuracy-90", "ten-lessons"],
  sari: ["ten-lessons"],
  alya: ["streak-7", "ten-lessons"],
};

export const BADGE_CRITERIA: Record<string, { type: string; value: number }> = {
  "streak-7": { type: "streak", value: 7 },
  "accuracy-90": { type: "accuracy_attempt", value: 90 },
  "ten-lessons": { type: "activities", value: 10 },
  "exam-perfect": { type: "perfect_exam", value: 100 },
  "night-owl": { type: "night_days", value: 5 },
  explorer: { type: "subjects_tried", value: 6 },
};

export const SUBJECT_CATEGORY: Record<string, string> = {
  matematika: "sains",
  ipa: "sains",
  informatika: "sains",
  "bahasa-inggris": "bahasa",
  "bahasa-indonesia": "bahasa",
  ips: "sosial",
};
