import type { SupabaseClient } from "@supabase/supabase-js";
import { activityTypeToComponent, finalGrade, round1, type ComponentKey } from "@/lib/grading";
import type { ActivityType, TeacherAssignment, TeacherClass, TeacherOverview, TeacherStudent, TopicStat } from "@/lib/types";
import { colorFor, formatLastActive, initialsOf, mean, shiftDate, todayWib } from "./mappers";

const chunk = <T,>(list: T[], size = 150) => {
  const out: T[][] = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
};

/**
 * Seluruh query memakai client milik guru, sehingga RLS yang menjamin hanya kelas & siswa miliknya
 * yang terbaca. Filter .eq("teacher_id") di bawah hanyalah lapisan kedua.
 */
export async function getTeacherOverview(supabase: SupabaseClient, teacherId: string, teacherName: string): Promise<TeacherOverview> {
  const classesRes = await supabase
    .from("classes")
    .select("id, name, grade_label, code, subject_slug, weight_latihan, weight_kuis, weight_ujian, subjects(name, color)")
    .eq("teacher_id", teacherId)
    .order("created_at");
  if (classesRes.error) throw classesRes.error;
  const classRows = (classesRes.data ?? []) as unknown as Array<{
    id: string; name: string; grade_label: string; code: string; subject_slug: string;
    weight_latihan: number; weight_kuis: number; weight_ujian: number; subjects: { name: string; color: string } | null;
  }>;
  const classIds = classRows.map((c) => c.id);

  if (!classIds.length) {
    return { teacherName, classes: [], students: [], topics: [], totalAttempts: 0, assignments: [] };
  }

  const enrollRes = await supabase.from("class_enrollments").select("class_id, student_id").in("class_id", classIds);
  if (enrollRes.error) throw enrollRes.error;
  const enrollments = enrollRes.data ?? [];
  const studentIds = [...new Set(enrollments.map((e) => e.student_id as string))];

  const empty = { data: [] as never[], error: null };
  const [profilesRes, statsRes, progressRes, attemptsRes, assignmentsRes] = await Promise.all([
    studentIds.length ? supabase.from("profiles").select("id, full_name").in("id", studentIds) : empty,
    studentIds.length ? supabase.from("student_stats").select("user_id, streak, last_active_date").in("user_id", studentIds) : empty,
    studentIds.length ? supabase.from("user_progress").select("user_id, subject_slug, progress_percent, weak_topics, last_activity_at").in("user_id", studentIds) : empty,
    studentIds.length
      ? supabase.from("practice_attempts").select("id, student_id, subject_slug, activity_type, score, counts_for_grade, created_at").in("student_id", studentIds)
      : empty,
    supabase.from("assignments").select("id, class_id, title, activity_type, due_label, created_at").in("class_id", classIds).order("created_at", { ascending: false }),
  ]);
  for (const r of [profilesRes, statsRes, progressRes, attemptsRes, assignmentsRes]) if (r.error) throw r.error;

  const name = new Map((profilesRes.data ?? []).map((p) => [p.id as string, p.full_name as string]));
  const stats = new Map((statsRes.data ?? []).map((s) => [s.user_id as string, s]));
  const progress = new Map((progressRes.data ?? []).map((p) => [`${p.user_id}:${p.subject_slug}`, p]));
  const attempts = attemptsRes.data ?? [];
  const today = todayWib();
  const weekAgo = shiftDate(today, -6);

  const students: TeacherStudent[] = [];
  const classes: TeacherClass[] = [];
  const subjectOfClass = new Map(classRows.map((c) => [c.id, c.subject_slug]));

  for (const cls of classRows) {
    const members = enrollments.filter((e) => e.class_id === cls.id).map((e) => e.student_id as string);
    const weights = { latihan: cls.weight_latihan, kuis: cls.weight_kuis, ujian: cls.weight_ujian };
    const classStudents: TeacherStudent[] = members.map((studentId) => {
      const own = attempts.filter(
        (a) => a.student_id === studentId && a.subject_slug === cls.subject_slug && a.counts_for_grade
      );
      const components: Record<ComponentKey, number | null> = { latihan: null, kuis: null, ujian: null };
      for (const key of ["latihan", "kuis", "ujian"] as const) {
        const avg = mean(own.filter((a) => activityTypeToComponent(a.activity_type as string) === key).map((a) => Number(a.score)));
        components[key] = avg === null ? null : Math.round(avg);
      }
      const grade = finalGrade(components, weights);
      const pr = progress.get(`${studentId}:${cls.subject_slug}`);
      const st = stats.get(studentId);
      const lastIso = (pr?.last_activity_at as string | null) ?? (st?.last_active_date ? `${st.last_active_date}T12:00:00Z` : null);
      const streakActive = st?.last_active_date && (st.last_active_date as string) >= shiftDate(today, -1) ? (st.streak as number) : 0;
      return {
        id: `${studentId}:${cls.id}`,
        name: name.get(studentId) ?? "Siswa",
        initials: initialsOf(name.get(studentId) ?? "S"),
        color: colorFor(studentId),
        classId: cls.id,
        className: cls.name,
        progress: (pr?.progress_percent as number) ?? 0,
        score: grade.score,
        provisional: grade.provisional,
        streak: streakActive,
        lastActive: formatLastActive(lastIso),
        weakTopic: ((pr?.weak_topics as string[]) ?? [])[0] ?? "—",
        components,
      };
    });
    students.push(...classStudents);

    const scores = classStudents.map((s) => s.score).filter((s): s is number => s !== null);
    const activeCount = members.filter((id) => {
      const d = stats.get(id)?.last_active_date as string | undefined;
      return d !== undefined && d >= weekAgo;
    }).length;
    classes.push({
      id: cls.id,
      name: cls.name,
      subject: cls.subjects?.name ?? cls.subject_slug,
      subjectSlug: cls.subject_slug,
      grade: cls.grade_label,
      code: cls.code,
      students: members.length,
      active: activeCount,
      avgProgress: Math.round(mean(classStudents.map((s) => s.progress)) ?? 0),
      avgScore: scores.length ? round1(mean(scores)!) : null,
      streak: Math.round(mean(classStudents.map((s) => s.streak)) ?? 0),
      color: cls.subjects?.color ?? "#6d5dfc",
      weights,
    });
  }

  // Analitik topik: persentase salah per topik dari jawaban siswa di kelas guru ini.
  const relevantAttempts = attempts.filter((a) =>
    enrollments.some((e) => e.student_id === a.student_id && subjectOfClass.get(e.class_id as string) === a.subject_slug)
  );
  const topicMap = new Map<string, { wrong: number; total: number }>();
  for (const ids of chunk(relevantAttempts.map((a) => a.id as string))) {
    const { data, error } = await supabase.from("practice_answers").select("topic, is_correct").in("attempt_id", ids);
    if (error) throw error;
    for (const row of data ?? []) {
      const entry = topicMap.get(row.topic as string) ?? { wrong: 0, total: 0 };
      entry.total += 1;
      if (!row.is_correct) entry.wrong += 1;
      topicMap.set(row.topic as string, entry);
    }
  }
  const topics: TopicStat[] = [...topicMap.entries()]
    .map(([topic, v]) => ({ name: topic, errorRate: Math.round((v.wrong / v.total) * 100), attempts: v.total }))
    .sort((a, b) => b.errorRate - a.errorRate || b.attempts - a.attempts)
    .slice(0, 5);

  const assignments: TeacherAssignment[] = (assignmentsRes.data ?? []).map((item) => {
    const cls = classRows.find((c) => c.id === item.class_id)!;
    const members = enrollments.filter((e) => e.class_id === cls.id).map((e) => e.student_id as string);
    const submitted = members.filter((id) =>
      attempts.some((a) => a.student_id === id && a.subject_slug === cls.subject_slug && a.activity_type === item.activity_type)
    ).length;
    const type = item.activity_type as ActivityType;
    return {
      id: item.id as string,
      classId: cls.id,
      title: item.title as string,
      type,
      due: item.due_label as string,
      submitted,
      total: members.length,
      color: type === "Ujian" ? "#59d9a5" : type === "Kuis" ? "#ff7a59" : "#6d5dfc",
    };
  });

  return { teacherName, classes, students, topics, totalAttempts: relevantAttempts.length, assignments };
}
