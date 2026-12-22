import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { completeLesson } from "@/lib/db/subjects";
import { lessonCompleteSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    await params;
    const { supabase } = await requireRole("student");
    const { lessonId } = lessonCompleteSchema.parse(await readJson(request));
    return ok(await completeLesson(supabase, lessonId));
  });
}
