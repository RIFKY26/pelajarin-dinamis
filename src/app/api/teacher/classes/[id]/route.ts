import { handle, HttpError, ok, readJson, requireRole } from "@/lib/auth/server";
import { deleteClass, updateClass } from "@/lib/db/classes";
import { updateClassSchema, uuidSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const id = uuidSchema.parse((await params).id);
    const { supabase, user } = await requireRole("teacher");
    const patch = updateClassSchema.parse(await readJson(request));
    if (!(await updateClass(supabase, user.id, id, patch))) throw new HttpError(404, "Kelas tidak ditemukan.", "not_found");
    return ok({ ok: true });
  });
}

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const id = uuidSchema.parse((await params).id);
    const { supabase, user } = await requireRole("teacher");
    if (!(await deleteClass(supabase, user.id, id))) throw new HttpError(404, "Kelas tidak ditemukan.", "not_found");
    return ok({ ok: true });
  });
}
