"use client";

import Link from "next/link";
import { useState } from "react";
import {
  Award,
  BookOpen,
  Check,
  ChevronRight,
  Clock,
  Copy,
  Flame,
  GraduationCap,
  LayoutGrid,
  Link2,
  Pencil,
  RefreshCw,
  Save,
  ShieldCheck,
  Sparkles,
  Target,
  Type,
  X,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useApp } from "@/lib/app-context";
import { getGlobalLevel, getSubjectLevel } from "@/lib/gamification";

export default function ProfilePage() {
  const {
    profile,
    xp,
    streak,
    completedActivities,
    joinedSubjects,
    parentCode,
    regenerateParentCode,
    settings,
    dailyGoal,
    subjectXp,
    updateProfile,
    subjects: SUBJECTS,
    badges: BADGES,
    notify,
  } = useApp();
  const level = getGlobalLevel(xp);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [school, setSchool] = useState(profile.school);
  const [goal, setGoal] = useState(profile.goal);

  const initials = profile.name.split(" ").map((part) => part[0]).slice(0, 2).join("");
  const joined = SUBJECTS.filter((subject) => joinedSubjects.includes(subject.name));
  const earned = BADGES.filter((badge) => badge.earned);

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${label} disalin.`, "success");
    } catch {
      notify("Clipboard tidak tersedia.", "warning");
    }
  };

  const save = async () => {
    const result = await updateProfile({
      name: name.trim() || profile.name,
      school: school.trim() || profile.school,
      goal,
    });
    if (!result.ok) {
      notify(result.error, "warning");
      return;
    }
    setEditing(false);
    notify("Profil berhasil diperbarui.", "success");
  };

  return (
    <div className="space-y-4">
      <section className="panel relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-4">
            <span className="relative flex h-20 w-20 shrink-0 items-center justify-center rounded-[26px] bg-gradient-to-br from-brand to-grape text-2xl font-extrabold text-white shadow-lg">
              {initials}
              <span className="absolute -bottom-1 -right-1 flex h-7 w-7 items-center justify-center rounded-full bg-zest text-xs font-extrabold text-[#243300] ring-4 ring-surface">
                {level.level}
              </span>
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-2xl font-extrabold leading-tight text-ink">{profile.name}</h2>
                <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                  {profile.level} Kelas {profile.grade}
                </span>
              </div>
              <p className="mt-1 flex items-center gap-1.5 text-[11px] font-semibold text-muted">
                <GraduationCap className="h-3.5 w-3.5" /> {profile.school}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] font-bold text-muted">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-sun" fill="currentColor" /> {xp.toLocaleString("id-ID")} XP</span>
                <span className="flex items-center gap-1"><Flame className="h-3 w-3 text-coral" /> {streak} hari streak</span>
                <span className="flex items-center gap-1"><Award className="h-3 w-3 text-brand" /> {level.rank}</span>
              </div>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="chip bg-surface-2 text-muted">
              <Target className="h-3 w-3" /> {profile.goal}
            </span>
            <button onClick={() => setEditing(true)} className="btn-ghost px-3 py-2.5 text-xs">
              <Pencil className="h-3.5 w-3.5" /> Edit
            </button>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: "Level global", value: `${level.level} · ${level.rank}` },
            { label: "Latihan selesai", value: `${completedActivities}` },
            { label: "Kelas diikuti", value: `${joined.length}` },
            { label: "Target harian", value: `${dailyGoal} menit` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/50 px-3 py-2.5">
              <p className="text-sm font-extrabold text-ink">{stat.value}</p>
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
        <div className="relative mt-3">
          <div className="flex items-center justify-between text-[9px] font-bold text-muted">
            <span>Progres ke level {level.level + 1}</span>
            <span>{level.isMax ? "Level maks" : `${level.nextFloor - xp} XP lagi`}</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
            <div className="h-full rounded-full bg-gradient-to-r from-brand to-sky" style={{ width: `${level.progress}%` }} />
          </div>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-3">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Preferensi belajar</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Yang kamu pilih saat onboarding</h3>
              </div>
              <Link href="/settings" className="flex items-center gap-1 text-[10px] font-extrabold text-brand hover:underline">
                Ubah <ChevronRight className="h-3 w-3" />
              </Link>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {[
                { icon: Target, label: "Tujuan", value: profile.goal },
                { icon: Clock, label: "Kebiasaan", value: profile.habit },
                { icon: LayoutGrid, label: "Mode beranda", value: settings.homeMode === "fokus" ? "Fokus ringkas" : settings.homeMode === "eksplorasi" ? "Eksplorasi penuh" : "Seimbang" },
                { icon: Type, label: "Ukuran teks", value: settings.textSize === "lg" ? "Besar" : settings.textSize === "sm" ? "Kecil" : "Nyaman" },
                { icon: Sparkles, label: "Tema", value: settings.theme === "auto" ? "Otomatis" : settings.theme === "dark" ? "Gelap" : "Terang" },
                { icon: BookOpen, label: "Mapel minat", value: `${profile.interests.length} mapel` },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3 py-2.5">
                  <item.icon className="h-3.5 w-3.5 text-muted" />
                  <div className="min-w-0">
                    <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{item.label}</p>
                    <p className="truncate text-[11px] font-extrabold text-ink">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {profile.interests.map((interest) => (
                <span key={interest} className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                  <Check className="h-3 w-3" /> {interest}
                </span>
              ))}
            </div>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Kelas saya</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Terhubung dengan guru</h3>
              </div>
              <Link href="/classes" className="text-[10px] font-extrabold text-brand hover:underline">
                Kelola
              </Link>
            </div>
            <div className="mt-3 space-y-2">
              {joined.map((subject) => {
                const subjectLevel = getSubjectLevel(subjectXp[subject.slug] ?? subject.xp);
                return (
                  <Link
                    key={subject.slug}
                    href={`/subjects/${subject.slug}`}
                    className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 transition hover:border-brand/40"
                  >
                    <span
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{
                        background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                        color: subject.color,
                      }}
                    >
                      <SubjectIcon name={subject.icon} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-extrabold text-ink">{subject.name}</p>
                      <p className="text-[9.5px] font-semibold text-muted">Level {subjectLevel.level} · {subject.progress}% selesai</p>
                    </div>
                    <ChevronRight className="h-3.5 w-3.5 text-muted" />
                  </Link>
                );
              })}
              {joined.length === 0 && (
                <p className="rounded-xl bg-surface-2 px-3 py-4 text-center text-[10px] font-semibold text-muted">
                  Belum ada kelas. Kamu tetap bisa belajar mandiri.
                </p>
              )}
            </div>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Pencapaian</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Badge terbaru</h3>
              </div>
              <Link href="/progress" className="text-[10px] font-extrabold text-brand hover:underline">
                Lihat semua
              </Link>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {earned.slice(0, 4).map((badge) => (
                <div key={badge.id} className="flex items-center gap-2.5 rounded-xl border border-line bg-surface-2/40 px-3 py-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sun/15 text-[#a67c00] dark:text-sun">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-extrabold text-ink">{badge.name}</p>
                    <p className="truncate text-[9px] font-semibold text-muted">{badge.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-3">
          <section className="panel relative overflow-hidden p-4 sm:p-5">
            <div className="pointer-events-none absolute -right-8 -top-10 h-32 w-32 rounded-full bg-mint/15 blur-2xl" />
            <div className="relative flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-mint/15 text-[#1d7a58] dark:text-mint">
                <Link2 className="h-4 w-4" />
              </span>
              <div>
                <p className="label">Kode tautan</p>
                <h3 className="font-display text-base font-extrabold leading-tight text-ink">Untuk orang tua</h3>
              </div>
            </div>
            <p className="mt-2 text-[10.5px] font-semibold leading-relaxed text-muted">
              Satu kode per anak. Jika kamu membuat kode baru, kode lama tidak berlaku lagi.
            </p>
            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-dashed border-brand/30 bg-brand-soft/40 px-4 py-3 dark:bg-brand/10">
              <span className="flex-1 font-display text-lg font-extrabold tracking-wider text-ink">{parentCode}</span>
              <button
                onClick={() => copy(parentCode, "Kode tautan")}
                className="rounded-lg bg-surface p-1.5 text-muted ring-1 ring-line hover:text-ink"
                aria-label="Salin kode tautan"
              >
                <Copy className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <p className="text-[9px] font-semibold text-muted">Berlaku tanpa kedaluwarsa.</p>
              <button
                onClick={() => void regenerateParentCode()}
                className="flex items-center gap-1 text-[9px] font-extrabold text-brand hover:underline"
              >
                <RefreshCw className="h-2.5 w-2.5" /> Buat baru
              </button>
            </div>
            <p className="mt-3 rounded-xl bg-surface-2 px-3 py-2 text-[9.5px] font-semibold leading-relaxed text-muted">
              Bagikan kode ini ke orang tua. Mereka menautkannya lewat halaman masuk dengan peran orang tua.
            </p>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <p className="text-[11px] font-extrabold text-ink">Kontrol & privasi</p>
            </div>
            <p className="mt-1.5 text-[10px] font-semibold leading-relaxed text-muted">
              Kamu pemegang kendali adaptasi. Guru dan orang tua tidak melihat preferensi tampilanmu.
            </p>
            <div className="mt-2 space-y-1.5">
              {[
                "Adaptasi bisa dimatikan per jenis",
                "Pilihan manual menimpa otomatis",
                "Lebih dari satu kelas dari mapel berbeda",
              ].map((item) => (
                <p key={item} className="flex items-start gap-1.5 text-[9.5px] font-semibold text-muted">
                  <Check className="mt-0.5 h-3 w-3 shrink-0 text-[#1d7a58] dark:text-mint" strokeWidth={3} /> {item}
                </p>
              ))}
            </div>
            <Link href="/settings" className="btn-ghost mt-3 w-full px-3 py-2 text-[10px]">
              Buka pengaturan adaptasi
            </Link>
          </section>

          <section className="panel p-4">
            <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Akun demo</p>
            <p className="mt-1 text-[10px] font-semibold leading-relaxed text-muted">
              Data profil disimpan di perangkat ini. Pada MVP, akun memakai autentikasi berbasis peran.
            </p>
          </section>
        </aside>
      </div>

      {editing && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="animate-pop w-full max-w-md rounded-t-[28px] bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="label">Edit profil</p>
                <h3 className="font-display mt-1 text-xl font-extrabold text-ink">Perbarui identitasmu</h3>
              </div>
              <button
                onClick={() => setEditing(false)}
                className="rounded-xl p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                aria-label="Tutup form edit"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="edit-name" className="label">Nama panggilan</label>
                <input
                  id="edit-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <div>
                <label htmlFor="edit-school" className="label">Sekolah</label>
                <input
                  id="edit-school"
                  value={school}
                  onChange={(event) => setSchool(event.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <div>
                <p className="label">Tujuan belajar</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {["Persiapan ujian", "Memperkuat dasar", "Naik level tiap hari", "Ikut kelas guru"].map((option) => (
                    <button
                      key={option}
                      onClick={() => setGoal(option)}
                      className={`rounded-full border-2 px-3 py-1.5 text-[10px] font-extrabold transition ${
                        goal === option
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-surface text-muted hover:text-ink"
                      }`}
                      aria-pressed={goal === option}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  setName(profile.name);
                  setSchool(profile.school);
                  setGoal(profile.goal);
                  setEditing(false);
                }}
                className="btn-ghost flex-1 px-4 py-2.5 text-xs"
              >
                Batal
              </button>
              <button onClick={() => void save()} className="btn-primary flex-1 px-4 py-2.5 text-xs">
                <Save className="h-3.5 w-3.5" /> Simpan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
