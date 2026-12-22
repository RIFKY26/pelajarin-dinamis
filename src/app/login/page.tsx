import { Suspense } from "react";
import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk ke akun siswa, guru, atau orang tua PELAJARIN.",
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-app px-4">
          <div className="panel flex flex-col items-center px-6 py-8">
            <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
            <p className="mt-3 text-sm font-extrabold text-ink">Memuat halaman masuk…</p>
          </div>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
