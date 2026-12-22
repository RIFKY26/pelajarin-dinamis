import type { SupabaseClient } from "@supabase/supabase-js";
import type { AnswerFeedback, PracticeSubmitResult } from "@/lib/types";

export async function checkAnswer(supabase: SupabaseClient, questionId: string, selected: number): Promise<AnswerFeedback> {
  const { data, error } = await supabase.rpc("check_answer", { p_question_id: questionId, p_selected: selected });
  if (error) throw error;
  return data as AnswerFeedback;
}

/**
 * Satu transaksi atomik di database. Klien TIDAK mengirim skor/XP/level/streak:
 * hanya pilihan jawaban. Semuanya dihitung dari kunci jawaban di server.
 */
export async function submitPractice(
  supabase: SupabaseClient,
  input: { subject: string; activityType: "Latihan" | "Kuis" | "Ujian"; minutes: number; answers: Array<{ questionId: string; selected: number }> }
): Promise<PracticeSubmitResult> {
  const { data, error } = await supabase.rpc("submit_practice_attempt", {
    p_subject: input.subject,
    p_activity_type: input.activityType,
    p_answers: input.answers.map((a) => ({ question_id: a.questionId, selected: a.selected })),
    p_minutes: input.minutes,
  });
  if (error) throw error;
  return data as PracticeSubmitResult;
}
