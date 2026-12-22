import { AppShell } from "@/components/app-shell";
import { StudentDataGate } from "@/components/data-gate";
import { requirePageRole } from "@/lib/auth/page-guard";

// Bergantung pada sesi pengguna: tidak boleh di-prerender.
export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requirePageRole("student");
  return (
    <AppShell>
      <StudentDataGate>{children}</StudentDataGate>
    </AppShell>
  );
}
