import { handle, ok, readJson, requireRole } from "@/lib/auth/server";
import { completeOnboarding, getProfileBundle } from "@/lib/db/users";
import { onboardingSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return handle(async () => {
    const { supabase, user } = await requireRole("student");
    const payload = onboardingSchema.parse(await readJson(request));
    await completeOnboarding(supabase, payload);
    return ok(await getProfileBundle(supabase, user.id));
  });
}
