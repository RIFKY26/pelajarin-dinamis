import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { getParentOverview } from "@/lib/db/parent";
import { linkStudent } from "@/lib/db/users";
import { linkStudentSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const { supabase, user } = await requireRole("parent");
    const { code } = linkStudentSchema.parse(await readJson(request));
    const linked = await linkStudent(supabase, code);
    return ok({ linked, ...(await getParentOverview(supabase, user.id, user.name)) }, 201);
  });
}
