import { handle, ok, requireRole } from "@/lib/auth/server";
import { regenerateClassCode } from "@/lib/db/classes";
import { uuidSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/** Generate ulang kode kelas (KU-3). Siswa yang sudah bergabung tetap di kelas. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  return handle(async () => {
    const id = uuidSchema.parse((await params).id);
    const { supabase } = await requireRole("teacher");
    return ok({ code: await regenerateClassCode(supabase, id) });
  });
}
