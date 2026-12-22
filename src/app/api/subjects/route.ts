import { handle, ok, requireRole } from "@/lib/auth/server";
import { listSubjects } from "@/lib/db/subjects";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    return ok({ subjects: await listSubjects(supabase, user.id) });
  });
}
