"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { LockKeyhole } from "lucide-react";
import { useAuth, type Role } from "@/lib/auth-context";
import { LogoMark } from "./logo";

export function RoleGuard({ role, children }: { role: Role; children: ReactNode }) {
  const { user, mounted } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!mounted) return;
    if (!user) {
      router.replace(`/login?role=${role}`);
      return;
    }
    if (user.role !== role) {
      router.replace(user.role === "teacher" ? "/teacher" : user.role === "parent" ? "/parent" : "/dashboard");
    }
  }, [mounted, user, role, router]);

  if (!mounted || !user || user.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-app px-4">
        <div className="panel flex max-w-sm flex-col items-center px-6 py-8 text-center">
          <LogoMark className="h-11 w-11" />
          <div className="mt-4 h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
          <p className="mt-3 text-sm font-extrabold text-ink">Memeriksa akses…</p>
          <p className="mt-1 flex items-center gap-1.5 text-[10px] font-semibold text-muted">
            <LockKeyhole className="h-3 w-3" /> Dashboard ini hanya untuk akun{" "}
            {role === "teacher" ? "guru" : "orang tua"}.
          </p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
