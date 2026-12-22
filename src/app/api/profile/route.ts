import { handle, ok, readJson, requireUser } from "@/lib/auth/server";
import { getProfileBundle, updateProfile } from "@/lib/db/users";
import { profilePatchSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { supabase, user } = await requireUser();
    return ok({ user, ...(await getProfileBundle(supabase, user.id)) });
  });
}

export async function PATCH(request: Request) {
  return handle(async () => {
    const { supabase, user } = await requireUser();
    // "role" tidak ada di skema Zod dan tidak ada di grant kolom DB: tidak mungkin diubah dari sini.
    const patch = profilePatchSchema.parse(await readJson(request));
    await updateProfile(supabase, user.id, patch);
    return ok({ user: { ...user, name: patch.name ?? user.name }, ...(await getProfileBundle(supabase, user.id)) });
  });
}
