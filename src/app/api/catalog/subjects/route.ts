import { handle, ok } from "@/lib/auth/server";
import { asIcon } from "@/lib/db/mappers";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Katalog mapel publik (tanpa login): hanya metadata tampilan. */
export async function GET() {
  return handle(async () => {
    const supabase = await createClient();
    const { data, error } = await supabase.from("subjects").select("slug, name, tagline, color, soft, icon").order("sort_order");
    if (error) throw error;
    return ok({
      subjects: (data ?? []).map((s) => ({ slug: s.slug, name: s.name, tagline: s.tagline, color: s.color, soft: s.soft, icon: asIcon(s.icon) })),
    });
  });
}
