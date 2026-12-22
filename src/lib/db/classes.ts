import type { SupabaseClient } from "@supabase/supabase-js";
import type { StudentClass } from "@/lib/types";

type ClassRow = {
  id: string;
  subject_slug: string;
  name: string;
  grade_label: string;
  code: string;
  teacher_id: string;
  subjects: { name: string; color: string } | null;
};

export async function listStudentClasses(supabase: SupabaseClient, userId: string): Promise<StudentClass[]> {
  const { data: enrollments, error } = await supabase
    .from("class_enrollments")
    .select("class_id")
    .eq("student_id", userId);
  if (error) throw error;
  const classIds = (enrollments ?? []).map((row) => row.class_id as string);
  if (!classIds.length) return [];

  const [classes, counts] = await Promise.all([
    supabase.from("classes").select("id, subject_slug, name, grade_label, code, teacher_id, subjects(name, color)").in("id", classIds),
    supabase.rpc("class_member_counts", { p_class_ids: classIds }),
  ]);
  if (classes.error) throw classes.error;
  if (counts.error) throw counts.error;

  const rows = (classes.data ?? []) as unknown as ClassRow[];
  const teachers = await supabase.from("profiles").select("id, full_name").in("id", [...new Set(rows.map((r) => r.teacher_id))]);
  if (teachers.error) throw teachers.error;
  const teacherName = new Map((teachers.data ?? []).map((t) => [t.id as string, t.full_name as string]));
  const memberCount = new Map<string, number>(
    ((counts.data ?? []) as Array<{ class_id: string; members: number }>).map((c) => [c.class_id, Number(c.members)])
  );

  return rows.map((row) => ({
    id: row.id,
    subjectSlug: row.subject_slug,
    subject: row.subjects?.name ?? row.subject_slug,
    grade: row.grade_label,
    teacher: teacherName.get(row.teacher_id) ?? "Guru mapel",
    code: row.code,
    members: memberCount.get(row.id) ?? 1,
    color: row.subjects?.color ?? "#6d5dfc",
  }));
}

export async function joinClass(supabase: SupabaseClient, code: string) {
  const { data, error } = await supabase.rpc("join_class", { p_code: code });
  if (error) throw error;
  return data as { classId: string; subjectSlug: string; name: string; teacher: string };
}

export async function leaveClass(supabase: SupabaseClient, userId: string, classId: string) {
  const { data, error } = await supabase
    .from("class_enrollments")
    .delete()
    .eq("class_id", classId)
    .eq("student_id", userId)
    .select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}

/* ---------- Guru ---------- */

export async function createClass(
  supabase: SupabaseClient,
  input: { name: string; subject: string; grade: string; weights: { latihan: number; kuis: number; ujian: number } }
) {
  const { data, error } = await supabase.rpc("create_class", {
    p_name: input.name,
    p_subject: input.subject,
    p_grade_label: input.grade,
    p_weight_latihan: input.weights.latihan,
    p_weight_kuis: input.weights.kuis,
    p_weight_ujian: input.weights.ujian,
  });
  if (error) throw error;
  return data as { id: string; code: string; name: string };
}

export async function updateClass(
  supabase: SupabaseClient,
  teacherId: string,
  classId: string,
  patch: { name?: string; grade?: string; weights?: { latihan: number; kuis: number; ujian: number } }
) {
  const update: Record<string, unknown> = {};
  if (patch.name !== undefined) update.name = patch.name;
  if (patch.grade !== undefined) update.grade_label = patch.grade;
  if (patch.weights) {
    update.weight_latihan = patch.weights.latihan;
    update.weight_kuis = patch.weights.kuis;
    update.weight_ujian = patch.weights.ujian;
  }
  const { data, error } = await supabase.from("classes").update(update).eq("id", classId).eq("teacher_id", teacherId).select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}

export async function deleteClass(supabase: SupabaseClient, teacherId: string, classId: string) {
  const { data, error } = await supabase.from("classes").delete().eq("id", classId).eq("teacher_id", teacherId).select("id");
  if (error) throw error;
  return (data ?? []).length > 0;
}

export async function regenerateClassCode(supabase: SupabaseClient, classId: string): Promise<string> {
  const { data, error } = await supabase.rpc("regenerate_class_code", { p_class_id: classId });
  if (error) throw error;
  return data as string;
}

export async function createAssignment(
  supabase: SupabaseClient,
  input: { classId: string; title: string; type: string; due?: string }
) {
  const { data, error } = await supabase
    .from("assignments")
    .insert({ class_id: input.classId, title: input.title, activity_type: input.type, due_label: input.due || "Belum dijadwalkan" })
    .select("id")
    .single();
  if (error) throw error;
  return data as { id: string };
}
