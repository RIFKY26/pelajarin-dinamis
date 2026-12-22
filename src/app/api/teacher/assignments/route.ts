import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { createAssignment } from "@/lib/db/classes";
import { createAssignmentSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

// Kepemilikan kelas dijaga RLS (assignments_insert: is_class_owner); kelas orang lain -> 403.
export async function POST(request: Request) {
  return handle(async () => {
    const { supabase } = await requireRole("teacher");
    const input = createAssignmentSchema.parse(await readJson(request));
    return ok(await createAssignment(supabase, input), 201);
  });
}
