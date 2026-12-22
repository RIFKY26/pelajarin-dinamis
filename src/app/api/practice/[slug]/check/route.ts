import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { checkAnswer } from "@/lib/db/practice";
import { checkAnswerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Umpan balik instan per soal (GM-7). Tidak menyimpan apa pun; penilaian resmi hanya di /submit. */
export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    await params;
    const { supabase } = await requireRole("student");
    const { questionId, selected } = checkAnswerSchema.parse(await readJson(request));
    return ok(await checkAnswer(supabase, questionId, selected));
  });
}
