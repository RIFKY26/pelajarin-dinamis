import { handle, HttpError, ok, requireRole } from "@/lib/auth/server";
import { getPracticeQuestions } from "@/lib/db/subjects";

export const dynamic = "force-dynamic";

/** Soal dikirim TANPA kunci jawaban dan pembahasan. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await params;
    const { supabase } = await requireRole("student");
    const questions = await getPracticeQuestions(supabase, slug);
    if (!questions.length) throw new HttpError(404, "Mapel ini belum punya bank soal.", "no_questions");
    return ok({ questions });
  });
}
