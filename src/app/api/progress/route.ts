import { handle, ok, requireRole } from "@/lib/auth/server";
import { getProgressSummary } from "@/lib/db/progress";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    return ok(await getProgressSummary(supabase, user.id));
  });
}
