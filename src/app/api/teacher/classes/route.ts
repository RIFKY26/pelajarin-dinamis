import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { createClass } from "@/lib/db/classes";
import { getTeacherOverview } from "@/lib/db/teacher";
import { createClassSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("teacher");
    const overview = await getTeacherOverview(supabase, user.id, user.name);
    return ok({ classes: overview.classes });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const { supabase } = await requireRole("teacher");
    const input = createClassSchema.parse(await readJson(request));
    return ok({ class: await createClass(supabase, input) }, 201);
  });
}
