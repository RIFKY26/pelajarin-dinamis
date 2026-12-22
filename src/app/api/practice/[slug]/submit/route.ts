import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { submitPractice } from "@/lib/db/practice";
import { submitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  return handle(async () => {
    const { slug } = await params;
    const { supabase } = await requireRole("student");
    // Body hanya memuat pilihan jawaban. Field skor/xp/level/streak (bila dikirim) dibuang oleh Zod.
    const input = submitSchema.parse(await readJson(request));
    return ok(await submitPractice(supabase, { subject: slug, ...input }));
  });
}
