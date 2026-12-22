import { handle, ok, readJson, requireUser } from "@/lib/auth/server";
import { getProfileBundle, updateSettings } from "@/lib/db/users";
import { settingsSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireUser();
    const { settings, dailyGoal } = await getProfileBundle(supabase, user.id);
    return ok({ settings, dailyGoal });
  });
}

export async function PATCH(request: Request) {
  return handle(async () => {
    const { supabase, user } = await requireUser();
    const patch = settingsSchema.parse(await readJson(request));
    // adaptations dikirim utuh dari klien; gabungkan dengan nilai tersimpan agar patch parsial aman.
    if (patch.adaptations) {
      const current = await getProfileBundle(supabase, user.id);
      patch.adaptations = { ...current.settings.adaptations, ...patch.adaptations };
    }
    await updateSettings(supabase, user.id, patch);
    const { settings, dailyGoal } = await getProfileBundle(supabase, user.id);
    return ok({ settings, dailyGoal });
  });
}
