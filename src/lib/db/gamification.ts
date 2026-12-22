import type { SupabaseClient } from "@supabase/supabase-js";
import type { Badge, LeaderboardEntry, WeeklyStreakDay } from "@/lib/types";
import { asIcon, dayLabel, shiftDate, todayWib } from "./mappers";

type StatsRow = { xp: number; level: number; streak: number; last_active_date: string | null; completed_activities: number };

/** Streak yang masih berlaku: putus bila tidak aktif kemarin maupun hari ini. */
export function effectiveStreak(stats: Pick<StatsRow, "streak" | "last_active_date"> | null): number {
  if (!stats?.last_active_date) return 0;
  const today = todayWib();
  return stats.last_active_date >= shiftDate(today, -1) ? stats.streak : 0;
}

export async function getStats(supabase: SupabaseClient, userId: string): Promise<StatsRow> {
  const { data, error } = await supabase.from("student_stats").select("*").eq("user_id", userId).maybeSingle();
  if (error) throw error;
  return data ?? { xp: 0, level: 1, streak: 0, last_active_date: null, completed_activities: 0 };
}

export async function getBadges(supabase: SupabaseClient, userId: string): Promise<Badge[]> {
  const [badges, earned] = await Promise.all([
    supabase.from("badges").select("*").order("sort_order"),
    supabase.from("user_badges").select("badge_id").eq("user_id", userId),
  ]);
  if (badges.error) throw badges.error;
  if (earned.error) throw earned.error;
  const earnedIds = new Set((earned.data ?? []).map((row) => row.badge_id as string));

  return Promise.all(
    (badges.data ?? []).map(async (badge) => {
      let progress = 100;
      if (!earnedIds.has(badge.id)) {
        const { data } = await supabase.rpc("badge_progress", { p_user: userId, p_badge: badge.id });
        progress = Math.min(99, Number(data ?? 0));
      }
      return {
        id: badge.id,
        name: badge.name,
        description: badge.description,
        icon: asIcon(badge.icon),
        tone: badge.tone,
        earned: earnedIds.has(badge.id),
        progress,
      };
    })
  );
}

export async function getLeaderboard(supabase: SupabaseClient, limit = 6): Promise<LeaderboardEntry[]> {
  const { data, error } = await supabase.rpc("get_leaderboard", { p_limit: limit });
  if (error) throw error;
  return (data ?? []) as LeaderboardEntry[];
}

/** 7 hari terakhir berakhir hari ini (WIB): total menit per hari dari daily_activity. */
export async function getWeeklyStreak(supabase: SupabaseClient, userId: string) {
  const today = todayWib();
  const from = shiftDate(today, -6);
  const { data, error } = await supabase
    .from("daily_activity")
    .select("day, subject_slug, minutes")
    .eq("user_id", userId)
    .gte("day", from)
    .lte("day", today);
  if (error) throw error;
  const rows = data ?? [];
  const days: WeeklyStreakDay[] = [];
  for (let i = 0; i < 7; i += 1) {
    const day = shiftDate(from, i);
    const minutes = rows.filter((row) => row.day === day).reduce((sum, row) => sum + row.minutes, 0);
    days.push({ day: dayLabel(day), active: minutes > 0, minutes });
  }
  const todayMinutes = days[6].minutes;
  const bySubject: Record<string, number> = {};
  for (const row of rows) bySubject[row.subject_slug] = (bySubject[row.subject_slug] ?? 0) + row.minutes;
  return { days, todayMinutes, bySubject };
}
