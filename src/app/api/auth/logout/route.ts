import { handle, ok } from "@/lib/auth/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST() {
  return handle(async () => {
    const supabase = await createClient();
    await supabase.auth.signOut();
    return ok({ ok: true });
  });
}
