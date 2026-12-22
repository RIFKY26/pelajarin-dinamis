import type { SupabaseClient } from "@supabase/supabase-js";
import { activityTypeToComponent, finalGrade, gradeStatus, round1, type ComponentKey } from "@/lib/grading";
import type { ParentChild, ParentOverview, ParentSubject } from "@/lib/types";
import { effectiveStreak } from "./gamification";
import { formatHistoryDate, initialsOf, mean, shiftDate, todayWib } from "./mappers";

/** Hanya anak yang tertaut (RLS: is_parent_of). Tidak ada perbandingan dengan siswa lain dan tidak ada preferensi UI anak. */
export async function getParentOverview(supabase: SupabaseClient, parentId: string, parentName: string): Promise<ParentOverview> {
  const linksRes = await supabase.from("parent_student_links").select("student_id, created_at").eq("parent_id", parentId).order("created_at");
  if (linksRes.error) throw linksRes.error;
  const studentIds = (linksRes.data ?? []).map((l) => l.student_id as string);
  if (!studentIds.length) return { parentName, children: [] };

  const today = todayWib();
  const from = shiftDate(today, -6);
  const [profiles, stats, enrollments, progress, attempts, daily] = await Promise.all([
    supabase.from("profiles").select("id, full_name, school, level, grade").in("id", studentIds),
    supabase.from("student_stats").select("user_id, streak, last_active_date").in("user_id", studentIds),
    supabase.from("class_enrollments").select("class_id, student_id").in("student_id", studentIds),
    supabase.from("user_progress").select("*").in("user_id", studentIds),
    supabase.from("practice_attempts").select("student_id, subject_slug, activity_type, score, counts_for_grade, created_at").in("student_id", studentIds).order("created_at"),
    supabase.from("daily_activity").select("user_id, minutes").in("user_id", studentIds).gte("day", from).lte("day", today),
  ]);
  for (const r of [profiles, stats, enrollments, progress, attempts, daily]) if (r.error) throw r.error;

  const classIds = [...new Set((enrollments.data ?? []).map((e) => e.class_id as string))];
  const classesRes = classIds.length
    ? await supabase
        .from("classes")
        .select("id, subject_slug, teacher_id, weight_latihan, weight_kuis, weight_ujian, subjects(name, color)")
        .in("id", classIds)
    : { data: [], error: null };
  if (classesRes.error) throw classesRes.error;
  const classRows = (classesRes.data ?? []) as unknown as Array<{
    id: string; subject_slug: string; teacher_id: string; weight_latihan: number; weight_kuis: number; weight_ujian: number;
    subjects: { name: string; color: string } | null;
  }>;
  const teacherIds = [...new Set(classRows.map((c) => c.teacher_id))];
  const teachers = teacherIds.length ? await supabase.from("profiles").select("id, full_name").in("id", teacherIds) : { data: [], error: null };
  if (teachers.error) throw teachers.error;
  const teacherName = new Map((teachers.data ?? []).map((t) => [t.id as string, t.full_name as string]));

  const children: ParentChild[] = studentIds.map((studentId) => {
    const profile = (profiles.data ?? []).find((p) => p.id === studentId);
    const st = (stats.data ?? []).find((s) => s.user_id === studentId);
    const myClassIds = (enrollments.data ?? []).filter((e) => e.student_id === studentId).map((e) => e.class_id as string);

    const subjects: ParentSubject[] = myClassIds
      .map((cid) => classRows.find((c) => c.id === cid))
      .filter((c): c is NonNullable<typeof c> => Boolean(c))
      .map((cls) => {
        const mine = (attempts.data ?? []).filter((a) => a.student_id === studentId && a.subject_slug === cls.subject_slug);
        const graded = mine.filter((a) => a.counts_for_grade);
        const components: Record<ComponentKey, number | null> = { latihan: null, kuis: null, ujian: null };
        for (const key of ["latihan", "kuis", "ujian"] as const) {
          const avg = mean(graded.filter((a) => activityTypeToComponent(a.activity_type as string) === key).map((a) => Number(a.score)));
          components[key] = avg === null ? null : Math.round(avg);
        }
        const weights = { latihan: cls.weight_latihan, kuis: cls.weight_kuis, ujian: cls.weight_ujian };
        const grade = finalGrade(components, weights);
        const pr = (progress.data ?? []).find((p) => p.user_id === studentId && p.subject_slug === cls.subject_slug);
        const last = mine.length ? (mine[mine.length - 1].created_at as string) : null;
        return {
          name: cls.subjects?.name ?? cls.subject_slug,
          teacher: teacherName.get(cls.teacher_id) ?? "Guru mapel",
          score: grade.score,
          provisional: grade.provisional,
          status: gradeStatus(grade.score),
          progress: (pr?.progress_percent as number) ?? 0,
          lastActivity: last ? formatHistoryDate(last) : "Belum ada aktivitas",
          components,
          weights,
          trend: mine.slice(-6).map((a) => Math.round(Number(a.score))),
          weak: (pr?.weak_topics as string[]) ?? [],
          strong: (pr?.strong_topics as string[]) ?? [],
          color: cls.subjects?.color ?? "#6d5dfc",
        };
      });

    const scored = subjects.map((s) => s.score).filter((s): s is number => s !== null);
    const weakTopics = [...new Set(subjects.flatMap((s) => s.weak))].slice(0, 3);
    const gradeLabel = `${profile?.level === "SMP" ? "SMP" : "SMA"} Kelas ${profile?.grade ?? ""}`.trim();
    return {
      id: studentId,
      name: (profile?.full_name as string) ?? "Anak",
      initials: initialsOf((profile?.full_name as string) ?? "A"),
      grade: gradeLabel,
      school: (profile?.school as string) ?? "",
      avg: scored.length ? round1(mean(scored)!) : null,
      streak: effectiveStreak(st ? { streak: st.streak as number, last_active_date: st.last_active_date as string | null } : null),
      minutesWeek: (daily.data ?? []).filter((d) => d.user_id === studentId).reduce((sum, d) => sum + (d.minutes as number), 0),
      subjects,
      weakTopics,
    };
  });

  return { parentName, children };
}
