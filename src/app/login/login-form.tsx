"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  GraduationCap,
  HeartHandshake,
  KeyRound,
  LockKeyhole,
  Mail,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { useAuth } from "@/lib/auth-context";
import { DEMO_ACCOUNTS } from "@/lib/demo-accounts";
import type { Role } from "@/lib/types";
import { Logo } from "@/components/logo";

const ROLE_OPTIONS: Array<{
  role: Role;
  label: string;
  hint: string;
  icon: typeof GraduationCap;
}> = [
  { role: "student", label: "Siswa", hint: "Belajar, XP & progres", icon: BookOpen },
  { role: "teacher", label: "Guru", hint: "Kelola kelas, nilai & tugas", icon: GraduationCap },
  { role: "parent", label: "Orang tua", hint: "Pantau progres anak", icon: HeartHandshake },
];

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { resolvedTheme, setTheme } = useApp();
  const { user, login, register, logout } = useAuth();

  const requested = searchParams.get("role");
  const initialRole: Role = requested === "parent" ? "parent" : requested === "teacher" ? "teacher" : "student";
  const [role, setRole] = useState<Role>(initialRole);
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState(DEMO_ACCOUNTS[initialRole].email);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const account = DEMO_ACCOUNTS[role];

  const chooseRole = (next: Role) => {
    setRole(next);
    setEmail(DEMO_ACCOUNTS[next].email);
    setPassword("");
    setError("");
  };

  const homeFor = (target: Role) => (target === "teacher" ? "/teacher" : target === "parent" ? "/parent" : "/dashboard");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError("");
    if (mode === "register" && name.trim().length < 2) {
      setError("Nama minimal 2 karakter.");
      return;
    }
    setSubmitting(true);
    const result =
      mode === "register"
        ? await register({ role, name: name.trim(), email, password })
        : await login(role, email, password);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace(mode === "register" && role === "student" ? "/onboarding" : homeFor(result.user.role));
  };

  return (
    <div className="relative min-h-screen bg-app">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-hero opacity-80" />

      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 py-5 sm:px-6 lg:px-8">
        <header className="flex items-center justify-between">
          <Link href="/" aria-label="Kembali ke beranda">
            <Logo />
          </Link>
          <div className="flex items-center gap-2">
            <Link href="/" className="btn-ghost hidden px-3 py-2 text-xs sm:inline-flex">
              <ArrowLeft className="h-3.5 w-3.5" /> Beranda
            </Link>
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-ink"
              aria-label={resolvedTheme === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
            >
              {resolvedTheme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
            </button>
          </div>
        </header>

        <main className="grid flex-1 items-center gap-5 py-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
          <section className="relative hidden overflow-hidden rounded-[32px] bg-gradient-to-br from-brand via-[#7a63ff] to-[#4a3ad4] p-8 text-white lg:block">
            <div className="pointer-events-none absolute -right-12 -top-16 h-56 w-56 rounded-full bg-white/10" />
            <div className="pointer-events-none absolute -bottom-20 left-10 h-48 w-48 rounded-full bg-zest/20 blur-2xl" />
            <div className="relative">
              <span className="chip bg-white/15 text-white">
                <Sparkles className="h-3.5 w-3.5 text-zest" /> Akses per peran
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight">
                Tiga peran,
                <br />
                tiga ruang yang terpisah.
              </h1>
              <p className="mt-3 max-w-md text-[13px] font-medium leading-relaxed text-white/70">
                Siswa, guru, dan orang tua punya akses berbeda. Guru mengelola kelas dan nilai; orang tua hanya
                melihat ringkasan anak yang ditautkan. Tidak ada data yang tercampur.
              </p>

              <div className="mt-6 space-y-2.5">
                {ROLE_OPTIONS.map((option) => (
                  <div key={option.role} className="flex items-start gap-3 rounded-2xl border border-white/15 bg-white/10 px-4 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/15">
                      <option.icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-extrabold">{option.label}</p>
                      <p className="text-[10.5px] font-semibold text-white/65">{option.hint}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex items-center gap-2 rounded-2xl bg-white/10 px-4 py-3">
                <ShieldCheck className="h-4 w-4 shrink-0 text-zest" />
                <p className="text-[10.5px] font-semibold leading-relaxed text-white/70">
                  Sesi disimpan aman di cookie HTTP-only. Keluar menghapus akses sampai kamu masuk lagi.
                </p>
              </div>
            </div>
          </section>

          <section className="panel mx-auto w-full max-w-md p-5 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label">{mode === "login" ? "Masuk" : "Daftar"}</p>
                <h2 className="font-display mt-1 text-2xl font-extrabold leading-tight text-ink">Pilih peranmu</h2>
                <p className="mt-1 text-[11px] font-semibold leading-relaxed text-muted">
                  Dashboard akan terbuka sesuai akun yang dipilih.
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                <LockKeyhole className="h-4 w-4" />
              </span>
            </div>

            {user && (
              <div className="mt-4 rounded-2xl border border-mint/40 bg-mint/[0.07] px-3 py-2.5">
                <p className="flex items-center gap-1.5 text-[10px] font-extrabold text-[#1d7a58] dark:text-mint">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Sesi aktif: {user.name}
                </p>
                <div className="mt-1.5 flex flex-wrap items-center gap-2">
                  <Link
                    href={homeFor(user.role)}
                    className="text-[10px] font-extrabold text-brand hover:underline"
                  >
                    Lanjut ke dashboard
                  </Link>
                  <span className="text-muted" aria-hidden>·</span>
                  <button
                    onClick={() => void logout()}
                    className="text-[10px] font-extrabold text-muted hover:text-ink"
                  >
                    Keluar dari sesi ini
                  </button>
                </div>
              </div>
            )}

            <div className="mt-4 grid grid-cols-3 gap-2">
              {ROLE_OPTIONS.map((option) => {
                const active = role === option.role;
                return (
                  <button
                    key={option.role}
                    type="button"
                    onClick={() => chooseRole(option.role)}
                    className={`relative rounded-2xl border-2 px-3 py-3 text-left transition ${
                      active
                        ? "border-brand bg-brand-soft/60 dark:bg-brand/10"
                        : "border-line bg-surface hover:border-brand/30"
                    }`}
                    aria-pressed={active}
                  >
                    <option.icon className={`h-4 w-4 ${active ? "text-brand" : "text-muted"}`} />
                    <p className="mt-1.5 text-[11px] font-extrabold text-ink">{option.label}</p>
                    <p className="text-[8.5px] font-semibold leading-snug text-muted">{option.hint}</p>
                    {active && (
                      <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-brand text-white">
                        <Check className="h-2.5 w-2.5" strokeWidth={3} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <form onSubmit={(event) => void submit(event)} className="mt-4 space-y-3">
              {mode === "register" && (
                <div>
                  <label htmlFor="login-name" className="label">Nama lengkap</label>
                  <input
                    id="login-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => {
                      setName(event.target.value);
                      setError("");
                    }}
                    placeholder="Nama kamu"
                    className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  />
                </div>
              )}
              <div>
                <label htmlFor="login-email" className="label">Email</label>
                <div className="relative mt-1.5">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    value={email}
                    onChange={(event) => {
                      setEmail(event.target.value);
                      setError("");
                    }}
                    placeholder={account.email}
                    className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-3 text-sm font-bold text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="label">Password</label>
                <div className="relative mt-1.5">
                  <KeyRound className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "login" ? "current-password" : "new-password"}
                    value={password}
                    onChange={(event) => {
                      setPassword(event.target.value);
                      setError("");
                    }}
                    placeholder={mode === "login" ? "Password akun" : "Minimal 8 karakter"}
                    className="w-full rounded-xl border border-line bg-surface py-2.5 pl-9 pr-10 text-sm font-bold text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                    aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                  >
                    {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="animate-pop flex items-start gap-2 rounded-xl border border-coral/30 bg-coral/[0.06] px-3 py-2">
                  <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-coral" />
                  <p className="text-[10px] font-bold leading-relaxed text-coral">{error}</p>
                </div>
              )}

              <button type="submit" disabled={submitting} className="btn-primary w-full px-4 py-3 text-xs disabled:opacity-60">
                {submitting ? "Memproses…" : mode === "login" ? `Masuk sebagai ${account.label}` : `Daftar sebagai ${account.label}`}
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "login" ? "register" : "login");
                  setError("");
                }}
                className="w-full text-center text-[10px] font-extrabold text-brand hover:underline"
              >
                {mode === "login" ? "Belum punya akun? Daftar" : "Sudah punya akun? Masuk"}
              </button>
            </form>

            <div className="mt-4 rounded-2xl border border-dashed border-brand/25 bg-brand-soft/40 px-3 py-2.5 dark:bg-brand/10">
              <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-muted">
                <KeyRound className="h-3 w-3 text-brand" /> Akun demo {account.label}
              </p>
              <p className="mt-1 text-[10.5px] font-bold text-ink">
                {account.email} · password = SEED_DEMO_PASSWORD
              </p>
              <p className="mt-0.5 text-[9px] font-semibold text-muted">{account.detail}</p>
              <button
                type="button"
                onClick={() => {
                  setEmail(account.email);
                  setMode("login");
                  setError("");
                }}
                className="mt-1.5 text-[9.5px] font-extrabold text-brand hover:underline"
              >
                Isi email akun demo
              </button>
            </div>

            <p className="mt-4 text-center text-[9px] font-semibold leading-relaxed text-muted">
              Autentikasi memakai Supabase Auth. Password demo diatur lewat SEED_DEMO_PASSWORD saat menjalankan seed.
            </p>

          </section>
        </main>
      </div>
    </div>
  );
}
