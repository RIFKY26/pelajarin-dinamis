import type { SupabaseClient } from "@supabase/supabase-js";
import type { Lesson, LessonKind, LessonStatus, PublicQuestion, Subject, Unit } from "@/lib/types";
import { asDifficulty, asIcon } from "./mappers";
import { getWeeklyStreak } from "./gamification";

type UnitRow = { id: string; subject_slug: string; title: string; subtitle: string; sort_order: number };
type LessonRow = { id: string; unit_id: string; title: string; kind: string; xp: number; minutes: number; sort_order: number };

function buildUnits(
  units: UnitRow[],
  lessons: LessonRow[],
  completed: Set<string>,
  attemptsByType: { Latihan: number; Kuis: number }
): Unit[] {
  let currentAssigned = false;
  return units.map((unit, unitIndex) => {
    const unitLessons = lessons.filter((lesson) => lesson.unit_id === unit.id);
    // Latihan/kuis dianggap selesai bila siswa sudah punya cukup pengerjaan di mapel ini.
    const isDone = (lesson: LessonRow) =>
      completed.has(lesson.id) ||
      (lesson.kind === "Latihan" && attemptsByType.Latihan > unitIndex) ||
      (lesson.kind === "Kuis" && attemptsByType.Kuis > unitIndex);
    const allDone = unitLessons.length > 0 && unitLessons.every(isDone);
    let unitStatus: LessonStatus;
    if (allDone) unitStatus = "done";
    else if (!currentAssigned) {
      unitStatus = "current";
      currentAssigned = true;
    } else unitStatus = "locked";

    let currentLessonAssigned = false;
    const mapped: Lesson[] = unitLessons.map((lesson) => {
      let status: LessonStatus;
      if (isDone(lesson)) status = "done";
      else if (unitStatus === "current" && !currentLessonAssigned) {
        status = "current";
        currentLessonAssigned = true;
      } else status = "locked";
      return {
        id: lesson.id,
        title: lesson.title,
        kind: lesson.kind as LessonKind,
        status,
        xp: lesson.xp,
        minutes: lesson.minutes,
      };
    });
    return { id: unit.id, title: unit.title, subtitle: unit.subtitle, status: unitStatus, lessons: mapped };
  });
}

/** Katalog mapel + progres milik pengguna (xp, progres, kesulitan, menit mingguan, learning path). */
export async function listSubjects(supabase: SupabaseClient, userId: string, onlySlug?: string): Promise<Subject[]> {
  let subjectQuery = supabase.from("subjects").select("*").order("sort_order");
  if (onlySlug) subjectQuery = subjectQuery.eq("slug", onlySlug);
  const [subjects, units, lessons, progress, completions, attempts, weekly] = await Promise.all([
    subjectQuery,
    supabase.from("units").select("*").order("sort_order"),
    supabase.from("lessons").select("*").order("sort_order"),
    supabase.from("user_progress").select("*").eq("user_id", userId),
    supabase.from("lesson_completions").select("lesson_id").eq("user_id", userId),
    supabase.from("practice_attempts").select("subject_slug, activity_type").eq("student_id", userId),
    getWeeklyStreak(supabase, userId),
  ]);
  for (const result of [subjects, units, lessons, progress, completions, attempts]) {
    if (result.error) throw result.error;
  }
  const completed = new Set((completions.data ?? []).map((row) => row.lesson_id as string));

  return (subjects.data ?? []).map((subject) => {
    const own = (progress.data ?? []).find((row) => row.subject_slug === subject.slug);
    const subjectAttempts = (attempts.data ?? []).filter((row) => row.subject_slug === subject.slug);
    const subjectUnits = (units.data ?? []).filter((row: UnitRow) => row.subject_slug === subject.slug);
    const unitIds = new Set(subjectUnits.map((row: UnitRow) => row.id));
    return {
      slug: subject.slug,
      name: subject.name,
      tagline: subject.tagline,
      description: subject.description,
      color: subject.color,
      soft: subject.soft,
      icon: asIcon(subject.icon),
      category: subject.category,
      xp: own?.xp ?? 0,
      progress: own?.progress_percent ?? 0,
      currentDifficulty: asDifficulty(own?.current_difficulty),
      weeklyMinutes: weekly.bySubject[subject.slug] ?? 0,
      weakTopics: (own?.weak_topics as string[] | undefined) ?? [],
      units: buildUnits(
        subjectUnits,
        (lessons.data ?? []).filter((row: LessonRow) => unitIds.has(row.unit_id)),
        completed,
        {
          Latihan: subjectAttempts.filter((row) => row.activity_type === "Latihan").length,
          Kuis: subjectAttempts.filter((row) => row.activity_type === "Kuis").length,
        }
      ),
    };
  });
}

/** Soal TANPA kunci jawaban/pembahasan (lewat view questions_public). 5 soal pertama = set latihan resmi. */
export async function getPracticeQuestions(supabase: SupabaseClient, slug: string): Promise<PublicQuestion[]> {
  const { data, error } = await supabase
    .from("questions_public")
    .select("id, subject_slug, topic, difficulty, qtype, prompt, options, sort_order")
    .eq("subject_slug", slug)
    .order("sort_order")
    .order("id")
    .limit(5);
  if (error) throw error;
  return (data ?? []).map((row) => ({
    id: row.id,
    subject: row.subject_slug,
    topic: row.topic,
    difficulty: asDifficulty(row.difficulty),
    type: row.qtype === "tf" ? "tf" : "mc",
    prompt: row.prompt,
    options: row.options as string[],
  }));
}

export async function completeLesson(supabase: SupabaseClient, lessonId: string) {
  const { data, error } = await supabase.rpc("complete_lesson", { p_lesson_id: lessonId });
  if (error) throw error;
  return data as { lessonId: string; alreadyCompleted: boolean; xpAwarded: number; xpTotal: number; progress: number };
}
