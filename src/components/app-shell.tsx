"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  ChartNoAxesColumnIncreasing,
  ClipboardList,
  Flame,
  HeartHandshake,
  LayoutDashboard,
  LibraryBig,
  LockKeyhole,
  LogOut,
  Moon,
  School,
  SlidersHorizontal,
  Sparkles,
  Sun,
  UsersRound,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { useAuth } from "@/lib/auth-context";
import { getGlobalLevel } from "@/lib/gamification";
import { Logo, LogoMark } from "./logo";

type NavItem = { href: string; label: string; icon: LucideIcon; exact?: boolean };

type Role = "student" | "teacher" | "parent";

const STUDENT_NAV: NavItem[] = [
  { href: "/dashboard", label: "Beranda", icon: LayoutDashboard, exact: true },
  { href: "/subjects", label: "Mapel", icon: LibraryBig },
  { href: "/progress", label: "Progres", icon: ChartNoAxesColumnIncreasing },
  { href: "/classes", label: "Kelas", icon: UsersRound },
  { href: "/settings", label: "Pengaturan", icon: SlidersHorizontal },
];

const TEACHER_NAV: NavItem[] = [
  { href: "/teacher", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/teacher#kelas", label: "Kelas", icon: School },
  { href: "/teacher#siswa", label: "Siswa", icon: UsersRound },
  { href: "/teacher#analitik", label: "Analitik", icon: BarChart3 },
  { href: "/teacher#tugas", label: "Tugas", icon: ClipboardList },
];

const PARENT_NAV: NavItem[] = [
  { href: "/parent", label: "Dashboard", icon: LayoutDashboard, exact: true },
  { href: "/parent#anak", label: "Anak", icon: HeartHandshake },
  { href: "/parent#mapel", label: "Mapel", icon: LibraryBig },
  { href: "/parent#laporan", label: "Laporan", icon: BarChart3 },
];

const PAGE_META: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: "Beranda", subtitle: "Ruang belajar yang menyesuaikan harimu" },
  subjects: { title: "Mata Pelajaran", subtitle: "Pilih petualangan belajarmu hari ini" },
  progress: { title: "Progres Belajar", subtitle: "Semua usahamu, terlihat di sini" },
  classes: { title: "Kelas Saya", subtitle: "Terhubung dengan guru dan teman sekelas" },
  settings: { title: "Pengaturan", subtitle: "Kendalikan tampilan dan adaptasi" },
  profile: { title: "Profil", subtitle: "Identitas, kode, dan preferensi belajarmu" },
  teacher: { title: "Dashboard Guru", subtitle: "Pantau kelas tanpa menambah beban" },
  parent: { title: "Dashboard Orang Tua", subtitle: "Ringkasan progres anak, tanpa perlu bertanya" },
  practice: { title: "Latihan", subtitle: "Fokus satu soal dalam satu waktu" },
};

function roleFromPath(pathname: string): Role {
  if (pathname.startsWith("/teacher")) return "teacher";
  if (pathname.startsWith("/parent")) return "parent";
  return "student";
}

function isNavActive(pathname: string, item: NavItem) {
  if (item.href.includes("#")) return false;
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { profile, xp, streak, settings, resolvedTheme, setTheme, toast, clearToast, resetSettings } =
    useApp();
  const { user, logout } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const role = roleFromPath(pathname);
  const nav = role === "teacher" ? TEACHER_NAV : role === "parent" ? PARENT_NAV : STUDENT_NAV;
  const level = getGlobalLevel(xp);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const meta = pathname.startsWith("/subjects/")
    ? { title: "Learning Path", subtitle: "Lanjutkan langkahmu, satu level demi satu level" }
    : pathname.startsWith("/practice/")
      ? PAGE_META.practice
      : PAGE_META[pathname.split("/")[1] || "dashboard"] ?? PAGE_META.dashboard;

  const roleLabel =
    role === "teacher" ? "Guru" : role === "parent" ? "Orang tua" : `${profile.level} Kelas ${profile.grade}`;
  const displayName =
    role === "student" ? profile.name : user?.name ?? (role === "teacher" ? "Guru" : "Orang Tua");
  const initials = displayName.split(" ").map((p) => p[0]).slice(0, 2).join("");

  const toggleTheme = () => setTheme(resolvedTheme === "dark" ? "light" : "dark");

  const handleLogout = async () => {
    await logout();
    router.replace(`/login?role=${role}`);
  };

  return (
    <div className="min-h-screen bg-app">
      <div className="pointer-events-none fixed inset-0 -z-10 bg-hero opacity-70" />

      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col border-r border-line bg-sidebar px-4 py-5 lg:flex">
        <Logo />
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-soft text-sm font-extrabold text-brand-deep dark:bg-brand/15 dark:text-grape">
            {initials}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-sm font-extrabold text-ink">{displayName}</p>
            <p className="truncate text-[11px] font-semibold text-muted">{roleLabel}</p>
          </div>
          {role === "student" && (
            <span className="ml-auto flex items-center gap-1 rounded-full bg-[#fff0e8] px-2 py-1 text-[11px] font-extrabold text-[#d9542f] dark:bg-coral/15 dark:text-coral">
              <Flame className="h-3 w-3" fill="currentColor" /> {streak}
            </span>
          )}
        </div>

        <nav className="mt-5 flex flex-1 flex-col gap-1" aria-label="Navigasi utama">
          <p className="label px-4 pb-1">Menu</p>
          {nav.map((item) => {
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-pill ${active ? "nav-pill-active" : ""}`}
                aria-current={active ? "page" : undefined}
              >
                <item.icon className="h-[19px] w-[19px]" strokeWidth={2.3} />
                {item.label}
                {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-white/80" />}
              </Link>
            );
          })}

        </nav>

        {role === "student" ? (
          <div className="rounded-3xl border border-line bg-gradient-to-br from-brand to-[#8b6cff] p-4 text-white">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-white/70">
                Level {level.level}
              </span>
              <Sparkles className="h-4 w-4 text-zest" />
            </div>
            <p className="font-display mt-1 text-lg font-extrabold leading-tight">{level.rank}</p>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-zest transition-all duration-700"
                style={{ width: `${level.progress}%` }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-white/80">
              <span>{xp.toLocaleString("id-ID")} XP</span>
              <span>{level.isMax ? "Maks" : `${level.nextFloor.toLocaleString("id-ID")} XP`}</span>
            </div>
            <Link
              href="/profile"
              className="mt-3 flex items-center justify-between rounded-xl bg-white/12 px-3 py-2 text-xs font-bold text-white transition hover:bg-white/20"
            >
              Lihat profil
              <span aria-hidden>→</span>
            </Link>
          </div>
        ) : (
          <div className="rounded-3xl border border-line bg-surface-2 p-4">
            <div className="flex items-center gap-1.5">
              <LockKeyhole className="h-3 w-3 text-brand" />
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-muted">
                Sesi {role === "teacher" ? "guru" : "orang tua"}
              </p>
            </div>
            <p className="mt-1 text-sm font-extrabold text-ink">{displayName}</p>
            <p className="mt-0.5 truncate text-[10px] font-semibold text-muted">{user?.email}</p>
            <button
              onClick={() => void handleLogout()}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-surface px-3 py-2 text-[10px] font-extrabold text-coral ring-1 ring-line transition hover:bg-coral/10"
            >
              <LogOut className="h-3 w-3" /> Keluar
            </button>
            <button
              onClick={() => {
                resetSettings();
              }}
              className="mt-2 w-full text-[9px] font-bold text-muted hover:text-ink"
            >
              Reset pengaturan tampilan
            </button>
          </div>
        )}
      </aside>

      <div className="lg:pl-[280px]">
        <header
          className={`sticky top-0 z-30 border-b transition-colors ${
            scrolled
              ? "border-line bg-app/85 backdrop-blur-xl"
              : "border-transparent bg-app/50 backdrop-blur-sm"
          }`}
        >
          <div className="mx-auto flex w-full max-w-[1240px] items-center gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="lg:hidden">
              <Link
                href={role === "student" ? "/dashboard" : role === "teacher" ? "/teacher" : "/parent"}
                className="flex items-center gap-2"
              >
                <LogoMark className="h-9 w-9" />
                <span className="font-display text-base font-extrabold tracking-tight">PELAJARIN</span>
              </Link>
            </div>

            <div className="hidden min-w-0 lg:block">
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
                {displayName} · {roleLabel}
              </p>
              <h1 className="font-display text-xl font-extrabold leading-tight text-ink">{meta.title}</h1>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <span className="chip hidden bg-surface-2 text-muted md:inline-flex">
                <Sparkles className="h-3.5 w-3.5 text-brand" />
                {resolvedTheme === "dark" ? "Mode malam adaptif" : "Tampilan adaptif aktif"}
              </span>
              <Link
                href="/progress"
                className="chip hidden border border-line bg-surface text-ink hover:bg-surface-2 sm:inline-flex"
              >
                <Zap className="h-3.5 w-3.5 text-sun" fill="currentColor" />
                {xp.toLocaleString("id-ID")} XP
              </Link>
              <button
                onClick={toggleTheme}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-ink"
                aria-label={resolvedTheme === "dark" ? "Aktifkan tema terang" : "Aktifkan tema gelap"}
                title={resolvedTheme === "dark" ? "Tema terang" : "Tema gelap"}
              >
                {resolvedTheme === "dark" ? <Sun className="h-[18px] w-[18px]" /> : <Moon className="h-[18px] w-[18px]" />}
              </button>
              <button
                className="relative flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface text-muted transition hover:bg-surface-2 hover:text-ink"
                aria-label="Notifikasi"
                title="Notifikasi"
              >
                <Bell className="h-[18px] w-[18px]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-coral ring-2 ring-surface" />
              </button>
              <button
                onClick={() => void handleLogout()}
                className="flex h-10 w-10 items-center justify-center rounded-2xl border border-line bg-surface text-coral transition hover:bg-coral/10"
                aria-label="Keluar dari sesi"
                title="Keluar"
              >
                <LogOut className="h-[18px] w-[18px]" />
              </button>
              <Link
                href={role === "student" ? "/profile" : role === "teacher" ? "/teacher" : "/parent"}
                className="flex h-10 items-center gap-2 rounded-2xl bg-ink px-2 pr-3 text-surface transition hover:opacity-90"
                aria-label="Buka profil"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-white/15 text-[10px] font-extrabold">
                  {initials}
                </span>
                <span className="hidden text-xs font-extrabold sm:block">{displayName.split(" ")[0]}</span>
              </Link>
            </div>
          </div>
        </header>

        <div className="mx-auto w-full max-w-[1240px] px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-14 lg:pt-6">
          <div className="mb-4 lg:hidden">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted">
              {displayName} · {roleLabel}
            </p>
            <h1 className="font-display text-2xl font-extrabold leading-tight text-ink">{meta.title}</h1>
            <p className="mt-0.5 text-xs font-medium text-muted">{meta.subtitle}</p>
          </div>
          {children}
        </div>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/92 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur-xl lg:hidden"
        aria-label="Navigasi bawah"
      >
        <div className="mx-auto flex max-w-lg items-stretch justify-between gap-1">
          {nav.slice(0, 5).map((item) => {
            const active = isNavActive(pathname, item);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-1 flex-col items-center gap-1 rounded-2xl px-1 py-2 text-[10px] font-bold transition ${
                  active ? "bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape" : "text-muted"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <item.icon className="h-5 w-5" strokeWidth={active ? 2.6 : 2.1} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {toast && (
        <div className="fixed bottom-24 left-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 lg:bottom-8 lg:left-auto lg:right-8 lg:translate-x-0">
          <div
            className={`animate-pop flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-xl ${
              toast.tone === "success"
                ? "border-mint/40 bg-[#ecfdf6] text-[#145c44] dark:bg-[#10281f] dark:text-[#b8f5dc]"
                : toast.tone === "warning"
                  ? "border-sun/50 bg-[#fff8e6] text-[#7a5200] dark:bg-[#2b2412] dark:text-[#ffe3a3]"
                  : "border-line bg-surface text-ink"
            }`}
            role="status"
            aria-live="polite"
          >
            <span className="mt-0.5">
              <Sparkles className="h-4 w-4" />
            </span>
            <p className="flex-1 text-sm font-bold leading-snug">{toast.message}</p>
            <button onClick={clearToast} aria-label="Tutup notifikasi" className="rounded-lg p-0.5 opacity-60 hover:opacity-100">
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <span className="sr-only" aria-live="polite">
        {settings.homeMode === "fokus" ? "Mode fokus aktif" : ""}
      </span>
    </div>
  );
}
