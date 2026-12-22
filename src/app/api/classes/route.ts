import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { joinClass, listStudentClasses } from "@/lib/db/classes";
import { joinClassSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    return ok({ classes: await listStudentClasses(supabase, user.id) });
  });
}

export async function POST(request: Request) {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    const { code } = joinClassSchema.parse(await readJson(request));
    const joined = await joinClass(supabase, code);
    return ok({ joined, classes: await listStudentClasses(supabase, user.id) }, 201);
  });
}
