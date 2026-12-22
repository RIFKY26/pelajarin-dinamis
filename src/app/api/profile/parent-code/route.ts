import { handle, ok, requireRole } from "@/lib/auth/server";
import { regenerateParentCode } from "@/lib/db/users";

export const dynamic = "force-dynamic";

export async function POST() {
  return handle(async () => {
    const { supabase } = await requireRole("student");
    return ok({ parentCode: await regenerateParentCode(supabase) });
  });
}
