import { handle, HttpError, ok, requireRole } from "@/lib/auth/server";
import { leaveClass } from "@/lib/db/classes";
import { uuidSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const id = uuidSchema.parse((await params).id);
    const { supabase, user } = await requireRole("student");
    if (!(await leaveClass(supabase, user.id, id))) throw new HttpError(404, "Kamu tidak terdaftar di kelas ini.", "not_found");
    return ok({ ok: true });
  });
}
