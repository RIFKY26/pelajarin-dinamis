import { handle, ok, requireRole } from "@/lib/auth/server";
import { getStudentState } from "@/lib/db/progress";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    return ok(await getStudentState(supabase, user.id));
  });
}
