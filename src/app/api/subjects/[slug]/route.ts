import { handle, HttpError, ok, requireRole } from "@/lib/auth/server";
import { listSubjects } from "@/lib/db/subjects";

export const dynamic = "force-dynamic";

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await params;
    const { supabase, user } = await requireRole("student");
    const [subject] = await listSubjects(supabase, user.id, slug);
    if (!subject) throw new HttpError(404, "Mapel tidak ditemukan.", "not_found");
    return ok({ subject });
  });
}
