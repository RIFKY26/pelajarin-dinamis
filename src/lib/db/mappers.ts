// Konversi snake_case (DB) <-> camelCase (tipe UI) serta format tampilan berbasis waktu WIB.
import type { AppSettings, Difficulty, IconName, StudentProfile } from "@/lib/types";

const WIB_MS = 7 * 3600_000;
export const wibDateString = (date: Date) => new Date(date.getTime() + WIB_MS).toISOString().slice(0, 10);
export const todayWib = () => wibDateString(new Date());
export function shiftDate(isoDate: string, days: number) {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
const DAY_LABELS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];
export const dayLabel = (isoDate: string) => DAY_LABELS[new Date(`${isoDate}T00:00:00Z`).getUTCDay()];

const clock = (date: Date) => {
  const wib = new Date(date.getTime() + WIB_MS);
  return `${String(wib.getUTCHours()).padStart(2, "0")}.${String(wib.getUTCMinutes()).padStart(2, "0")}`;
};

/** "Hari ini, 19.42" / "Kemarin, 07.15" / "2 hari lalu". */
export function formatHistoryDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const diffDays = Math.round(
    (Date.parse(`${wibDateString(now)}T00:00:00Z`) - Date.parse(`${wibDateString(date)}T00:00:00Z`)) / 86_400_000
  );
  if (diffDays <= 0) return `Hari ini, ${clock(date)}`;
  if (diffDays === 1) return `Kemarin, ${clock(date)}`;
  return `${diffDays} hari lalu`;
}

/** "3 menit lalu" / "1 jam lalu" / "Kemarin" / "2 hari lalu". */
export function formatLastActive(iso: string | null | undefined, now = new Date()): string {
  if (!iso) return "Belum aktif";
  const diffMs = now.getTime() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60_000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Kemarin" : `${days} hari lalu`;
}

export const initialsOf = (name: string) =>
  name.split(" ").filter(Boolean).map((part) => part[0]).slice(0, 2).join("").toUpperCase();

const STUDENT_COLORS = ["#6d5dfc", "#ff77a8", "#57c4ff", "#59d9a5", "#ffc94d", "#b18cff"];
export function colorFor(key: string) {
  let hash = 0;
  for (const char of key) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return STUDENT_COLORS[hash % STUDENT_COLORS.length];
}

type ProfileRow = {
  full_name: string;
  school: string | null;
  level: string | null;
  grade: string | null;
  goal: string | null;
  interests: string[] | null;
  habit: string | null;
  onboarded: boolean;
};

export function mapProfile(row: ProfileRow): StudentProfile {
  return {
    name: row.full_name,
    school: row.school ?? "",
    level: row.level === "SMP" ? "SMP" : "SMA",
    grade: row.grade ?? "11",
    goal: row.goal ?? "Persiapan ujian",
    interests: row.interests ?? [],
    habit: row.habit ?? "Malam di rumah",
    onboarded: row.onboarded,
  };
}

type SettingsRow = {
  theme: string;
  text_size: string;
  home_mode: string;
  adaptations: Partial<AppSettings["adaptations"]> | null;
  daily_goal: number;
};

export const DEFAULT_ADAPTATIONS = { theme: true, layout: true, content: true, context: true };

export function mapSettings(row: SettingsRow | null): { settings: AppSettings; dailyGoal: number } {
  return {
    settings: {
      theme: (row?.theme as AppSettings["theme"]) ?? "light",
      textSize: (row?.text_size as AppSettings["textSize"]) ?? "md",
      homeMode: (row?.home_mode as AppSettings["homeMode"]) ?? "seimbang",
      adaptations: { ...DEFAULT_ADAPTATIONS, ...(row?.adaptations ?? {}) },
    },
    dailyGoal: row?.daily_goal ?? 15,
  };
}

export const asDifficulty = (value: string | null | undefined): Difficulty =>
  value === "Hard" || value === "Medium" ? value : "Easy";
export const asIcon = (value: string) => value as IconName;

export const round1 = (value: number) => Math.round(value * 10) / 10;
export const mean = (values: number[]) => (values.length ? values.reduce((a, b) => a + b, 0) / values.length : null);
