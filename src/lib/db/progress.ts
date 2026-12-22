import type { SupabaseClient } from "@supabase/supabase-js";
import { getGlobalLevel, getSubjectLevel } from "@/lib/gamification";
import type { ActivityHistory, StudentState } from "@/lib/types";
import { listStudentClasses } from "./classes";
import { effectiveStreak, getBadges, getLeaderboard, getStats, getWeeklyStreak } from "./gamification";
import { asDifficulty, formatHistoryDate, mapProfile, mapSettings } from "./mappers";

export async function getHistory(supabase: SupabaseClient, userId: string, limit = 12): Promise<ActivityHistory[]> {
  const { data, error } = await supabase
    .from("practice_attempts")
    .select("id, subject_slug, title, xp_total, accuracy, difficulty, created_at, is_seed, subjects(name)")
    .eq("student_id", userId)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return (data ?? [])
    // Baris seed "nilai komponen" (xp 0) hanya dasar perhitungan nilai, bukan aktivitas yang ditampilkan.
    .filter((row) => !(row.is_seed && row.xp_total === 0))
    .slice(0, limit)
    .map((row) => ({
      id: row.id as string,
      subject: (row.subjects as unknown as { name: string } | null)?.name ?? row.subject_slug,
      activity: row.title as string,
      date: formatHistoryDate(row.created_at as string),
      xp: row.xp_total as number,
      accuracy: row.accuracy as number,
      difficulty: asDifficulty(row.difficulty as string),
    }));
}

/** Seluruh state siswa dalam satu panggilan: dasar untuk GET /api/dashboard dan AppContext. */
export async function getStudentState(supabase: SupabaseClient, userId: string): Promise<StudentState> {
  const [profile, settings, stats, progress, classes, code, history, badges, leaderboard, weekly] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).single(),
    supabase.from("user_settings").select("*").eq("user_id", userId).maybeSingle(),
    getStats(supabase, userId),
    supabase.from("user_progress").select("subject_slug, xp").eq("user_id", userId),
    listStudentClasses(supabase, userId),
    supabase.from("parent_link_codes").select("code").eq("student_id", userId).maybeSingle(),
    getHistory(supabase, userId),
    getBadges(supabase, userId),
    getLeaderboard(supabase, 6),
    getWeeklyStreak(supabase, userId),
  ]);
  for (const result of [profile, settings, progress, code]) if (result.error) throw result.error;

  const subjectXp: Record<string, number> = {};
  for (const row of progress.data ?? []) subjectXp[row.subject_slug as string] = row.xp as number;

  return {
    profile: mapProfile(profile.data!),
    ...mapSettings(settings.data),
    xp: stats.xp,
    streak: effectiveStreak(stats),
    todayMinutes: weekly.todayMinutes,
    completedActivities: stats.completed_activities,
    subjectXp,
    joinedSubjects: classes.map((c) => c.subject),
    classes,
    parentCode: code.data?.code ?? "",
    history,
    badges,
    leaderboard,
    weeklyStreak: weekly.days,
  };
}

/** Rekap progres & analitik per mapel (GET /api/progress). */
export async function getProgressSummary(supabase: SupabaseClient, userId: string) {
  const [stats, progress, attempts, subjects, weekly, history] = await Promise.all([
    getStats(supabase, userId),
    supabase.from("user_progress").select("*").eq("user_id", userId),
    supabase.from("practice_attempts").select("subject_slug, accuracy, score, counts_for_grade").eq("student_id", userId),
    supabase.from("subjects").select("slug, name").order("sort_order"),
    getWeeklyStreak(supabase, userId),
    getHistory(supabase, userId, 7),
  ]);
  for (const result of [progress, attempts, subjects]) if (result.error) throw result.error;

  const level = getGlobalLevel(stats.xp);
  return {
    xp: stats.xp,
    level: level.level,
    rank: level.rank,
    streak: effectiveStreak(stats),
    completedActivities: stats.completed_activities,
    weeklyStreak: weekly.days,
    history,
    subjects: (subjects.data ?? []).map((subject) => {
      const own = (progress.data ?? []).find((row) => row.subject_slug === subject.slug);
      const rows = (attempts.data ?? []).filter((row) => row.subject_slug === subject.slug);
      const xp = (own?.xp as number) ?? 0;
      const sl = getSubjectLevel(xp);
      return {
        slug: subject.slug as string,
        name: subject.name as string,
        xp,
        level: sl.level,
        rank: sl.rank,
        progress: (own?.progress_percent as number) ?? 0,
        difficulty: asDifficulty(own?.current_difficulty as string),
        weeklyMinutes: weekly.bySubject[subject.slug as string] ?? 0,
        attempts: rows.length,
        accuracy: rows.length ? Math.round(rows.reduce((s, r) => s + (r.accuracy as number), 0) / rows.length) : null,
        weakTopics: (own?.weak_topics as string[]) ?? [],
        strongTopics: (own?.strong_topics as string[]) ?? [],
      };
    }),
  };
}
