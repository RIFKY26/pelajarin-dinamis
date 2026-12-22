"use client";

import type { ReactNode } from "react";
import { AlertCircle, RefreshCw } from "lucide-react";
import { useApp } from "@/lib/app-context";
import { LogoMark } from "./logo";

/** Menampilkan loading / error + coba lagi sampai data siswa dari database siap. */
export function StudentDataGate({ children }: { children: ReactNode }) {
  const { isLoading, error, refresh, profile } = useApp();

  if (isLoading) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="status" aria-live="polite">
        <LogoMark className="h-11 w-11" />
        <div className="mt-4 h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
        <p className="mt-3 text-sm font-extrabold text-ink">Memuat data belajarmu…</p>
      </div>
    );
  }

  if (error || !profile.name) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="alert">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
          <AlertCircle className="h-5 w-5" />
        </span>
        <p className="mt-3 text-sm font-extrabold text-ink">Data belum bisa dimuat</p>
        <p className="mt-1 max-w-sm text-xs font-medium text-muted">{error ?? "Data profil belum tersedia."}</p>
        <button onClick={() => void refresh()} className="btn-primary mt-4 px-4 py-2.5 text-xs">
          <RefreshCw className="h-3.5 w-3.5" /> Coba lagi
        </button>
      </div>
    );
  }

  return <>{children}</>;
}
