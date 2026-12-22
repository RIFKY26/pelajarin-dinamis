import { handle, ok, requireUser } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return handle(async () => {
    const { user } = await requireUser();
    return ok({ user });
  });
}
