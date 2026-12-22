import { handle, ok, requireRole } from "@/lib/auth/server";
import { getTeacherOverview } from "@/lib/db/teacher";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("teacher");
    return ok(await getTeacherOverview(supabase, user.id, user.name));
  });
}
