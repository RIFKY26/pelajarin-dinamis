import { handle, ok, requireRole } from "@/lib/auth/server";
import { getParentOverview } from "@/lib/db/parent";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("parent");
    return ok(await getParentOverview(supabase, user.id, user.name));
  });
}
