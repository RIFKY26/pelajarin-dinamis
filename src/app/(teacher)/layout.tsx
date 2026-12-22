import { AppShell } from "@/components/app-shell";
import { RoleGuard } from "@/components/role-guard";
import { requirePageRole } from "@/lib/auth/page-guard";

// Bergantung pada sesi pengguna: tidak boleh di-prerender.
export const dynamic = "force-dynamic";

export default async function TeacherLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("teacher");
  return (
    <RoleGuard role="teacher">
      <AppShell>{children}</AppShell>
    </RoleGuard>
  );
}
