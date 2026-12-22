"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Flame,
  Layers,
  LayoutGrid,
  LockKeyhole,
  Moon,
  Play,
  Sparkles,
  Star,
  Sun,
  Target,
  Trophy,
  Wand2,
  X,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useProgressTopics } from "@/lib/use-progress-topics";
import { useApp, type HomeMode } from "@/lib/app-context";
import { getGlobalLevel, getSubjectLevel, DIFFICULTY_META } from "@/lib/gamification";

const MODES: Array<{ value: HomeMode; label: string; icon: typeof Target; hint: string }> = [
  { value: "seimbang", label: "Seimbang", icon: LayoutGrid, hint: "Semua dalam porsi pas" },
  { value: "fokus", label: "Fokus", icon: Target, hint: "Sedikit, besar, tanpa distraksi" },
  { value: "eksplorasi", label: "Eksplorasi", icon: Compass, hint: "Lebih banyak konteks & data" },
];

export default function DashboardPage() {
  const {
    profile,
    history,
    xp,
    streak,
    todayMinutes,
    dailyGoal,
    subjectXp,
    subjects: SUBJECTS,
    badges: BADGES,
    leaderboard: LEADERBOARD,
    weeklyStreak: WEEKLY_STREAK,
    settings,
    setHomeMode,
    toggleAdaptation,
    isNight,
    resolvedTheme,
  } = useApp();
  const { weakTopics, strongTopics, loading: topicsLoading, error: topicsError } = useProgressTopics();
  const level = getGlobalLevel(xp);
  const [mounted, setMounted] = useState(false);
  const [noticeOpen, setNoticeOpen] = useState(true);

  useEffect(() => setMounted(true), []);

  const greeting = useMemo(() => {
    if (!mounted) return `Halo, ${profile.name.split(" ")[0]}`;
    const hour = new Date().getHours();
    if (hour < 11) return `Selamat pagi, ${profile.name.split(" ")[0]}`;
    if (hour < 15) return `Selamat siang, ${profile.name.split(" ")[0]}`;
    if (hour < 18) return `Selamat sore, ${profile.name.split(" ")[0]}`;
    return `Selamat malam, ${profile.name.split(" ")[0]}`;
  }, [mounted, profile.name]);

  const focus = settings.homeMode === "fokus";
  const explore = settings.homeMode === "eksplorasi";
  const todayProgress = Math.min(100, Math.round((todayMinutes / dailyGoal) * 100));
  // Mapel yang paling sering dibuka minggu ini jadi kartu "lanjutkan".
  const featured = [...SUBJECTS].sort((a, b) => b.weeklyMinutes - a.weeklyMinutes)[0];
  const featuredLevel = getSubjectLevel(featured ? subjectXp[featured.slug] ?? featured.xp : 0);
  const featuredUnit = featured?.units.find((unit) => unit.status === "current") ?? featured?.units[0];
  const featuredDone = featured?.units.reduce((sum, unit) => sum + unit.lessons.filter((l) => l.status === "done").length, 0) ?? 0;

  const hasActivity = SUBJECTS.some((subject) => subject.weeklyMinutes > 0);
  const totalMinutes = WEEKLY_STREAK.reduce((sum, day) => sum + day.minutes, 0);
  const averageMinutes = WEEKLY_STREAK.length ? Math.round(totalMinutes / WEEKLY_STREAK.length) : 0;
  const activeDays = WEEKLY_STREAK.filter((day) => day.active).length;
  const emptyDays = WEEKLY_STREAK.filter((day) => !day.active).map((day) => day.day);
  const todayHistory = history.filter((item) => item.date.startsWith("Hari ini,"));
  const accuracy = todayHistory.length ? Math.round(todayHistory.reduce((sum, item) => sum + item.accuracy, 0) / todayHistory.length) : 0;
  const quests = [
    { title: "Selesaikan 1 latihan", value: Math.min(todayHistory.length, 1), max: 1, color: "#6d5dfc" },
    { title: "Jaga streak 7 hari", value: Math.min(streak, 7), max: 7, color: "#ff7a59" },
    { title: "Capai akurasi 80%", value: Math.min(accuracy, 80), max: 80, color: "#2fa77c" },
  ];
  const reason = !settings.adaptations.context
    ? "Adaptasi konteks sedang dimatikan. Tampilan mengikuti pilihan manualmu."
    : !hasActivity
      ? "Pilih mata pelajaran untuk memulai perjalanan belajarmu."
      : "Aktivitas pekan ini menempatkan " + featured?.name + " di depan.";
  if (!featured) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-display text-xl font-extrabold text-ink">Belum ada mata pelajaran</p>
        <p className="mt-1 text-xs font-medium text-muted">Mata pelajaran akan muncul setelah katalog tersedia.</p>
        <button onClick={() => window.location.reload()} className="btn-primary mt-4 px-4 py-2.5 text-xs">
          Muat ulang
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">
            {mounted ? greeting : `Halo, ${profile.name.split(" ")[0]}`}
          </p>
          <h2 className="font-display mt-1 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
            Mau lanjut dari mana hari ini?
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip border border-line bg-surface text-ink">
            <Flame className="h-3.5 w-3.5 text-coral" fill="currentColor" /> {streak} hari
          </span>
          <span className="chip border border-line bg-surface text-ink">
            <Star className="h-3.5 w-3.5 text-sun" fill="currentColor" /> Level {level.level} · {level.rank}
          </span>
        </div>
      </div>

      <section className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
        <div className="relative overflow-hidden rounded-[30px] bg-gradient-to-br from-brand via-[#7a63ff] to-[#8b6cff] p-5 text-white sm:p-6">
          <div className="pointer-events-none absolute -right-10 -top-16 h-52 w-52 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -bottom-20 right-20 h-44 w-44 rounded-full bg-zest/20 blur-2xl" />
          <div className="relative flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0">
              <span className="chip bg-white/15 text-white">
                <Sparkles className="h-3.5 w-3.5 text-zest" /> {hasActivity ? "Lanjutkan belajar" : "Mulai belajar"}
              </span>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/15">
                  <SubjectIcon name={featured.icon} className="h-6 w-6" />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-bold uppercase tracking-[0.14em] text-white/60">
                    {featured.name} · {featured.currentDifficulty}
                  </p>
                  <h3 className="font-display truncate text-xl font-extrabold leading-tight sm:text-2xl">
                    {featuredUnit?.title ?? featured.name}
                  </h3>
                </div>
              </div>
              <p className="mt-3 max-w-md text-[13px] font-medium leading-relaxed text-white/70">
                {hasActivity ? "Lanjutkan belajar " + featured.name + " sesuai progresmu." : "Mulai belajar dari mata pelajaran ini atau pilih materi lain."}
              </p>
            </div>
          </div>

          <div className="relative mt-5 flex flex-wrap items-center gap-2">
            <Link href={`/practice/${featured.slug}`} className="btn-lime px-5 py-3 text-sm">
              <Play className="h-4 w-4" fill="currentColor" /> Mulai latihan
            </Link>
            <Link
              href={`/subjects/${featured.slug}`}
              className="btn inline-flex border border-white/20 bg-white/10 px-4 py-3 text-sm text-white hover:bg-white/15"
            >
              <BookOpen className="h-4 w-4" /> Buka materi
            </Link>

          </div>

          <div className="relative mt-5">
            <div className="flex items-center justify-between text-[10px] font-bold text-white/60">
              <span>{featuredUnit ? `Unit ${featured.units.indexOf(featuredUnit) + 1} · ${featuredUnit.title}` : featured.name}</span>
              <span>{featured.progress}%</span>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/20">
              <div className="h-full rounded-full bg-zest" style={{ width: `${featured.progress}%` }} />
            </div>
            <div className="mt-2 flex items-center gap-3 text-[10px] font-semibold text-white/55">
              <span className="flex items-center gap-1"><CheckCircle2 className="h-3 w-3" /> {featuredDone} materi selesai</span>
              <span className="flex items-center gap-1"><Layers className="h-3 w-3" /> Level mapel {featuredLevel.level}</span>
            </div>
          </div>
        </div>

        <div className="panel relative overflow-hidden p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Target harian</p>
              <p className="mt-0.5 text-xs font-semibold text-muted">{dailyGoal} menit · fleksibel</p>
            </div>
            <Link href="/settings" className="rounded-xl p-1.5 text-muted transition hover:bg-surface-2 hover:text-ink" aria-label="Ubah target harian">
              <Wand2 className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-4 flex items-center gap-4">
            <div className="relative h-[92px] w-[92px] shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--surface-2)" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="url(#goalGradient)"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${(todayProgress / 100) * 97.4} 97.4`}
                />
                <defs>
                  <linearGradient id="goalGradient" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#6d5dfc" />
                    <stop offset="100%" stopColor="#57c4ff" />
                  </linearGradient>
                </defs>
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center leading-none">
                <span className="font-display text-xl font-extrabold text-ink">{todayMinutes}</span>
                <span className="text-[9px] font-bold uppercase tracking-wide text-muted">menit</span>
              </div>
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-extrabold text-ink">
                {todayProgress >= 100 ? "Target tercapai!" : `${Math.max(0, dailyGoal - todayMinutes)} menit lagi`}
              </p>
              <p className="mt-1 text-[11px] font-medium leading-relaxed text-muted">
                {todayProgress >= 100
                  ? "Mantap. Sesi tambahan tetap dihitung untuk XP, tanpa tekanan."
                  : "Sesi pendek 5 menit juga dihitung. Jangan lupa jeda."}
              </p>
              <div className="mt-3 flex items-center gap-1.5">
                {WEEKLY_STREAK.map((day) => (
                  <span
                    key={day.day}
                    className={`flex h-6 flex-1 items-center justify-center rounded-md text-[9px] font-extrabold ${
                      day.active ? "bg-coral/15 text-coral" : "bg-surface-2 text-muted"
                    }`}
                    title={`${day.day}: ${day.minutes} menit`}
                  >
                    {day.day[0]}
                  </span>
                ))}
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2">
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
              <Clock className="h-3 w-3" /> Rata-rata {averageMinutes} menit/hari
            </span>
            <Link href="/progress" className="text-[10px] font-extrabold text-brand hover:underline">
              Detail
            </Link>
          </div>
        </div>
      </section>

      {noticeOpen && (
        <div className="flex flex-col gap-3 rounded-2xl border border-brand/20 bg-brand-soft/60 px-4 py-3 sm:flex-row sm:items-center dark:border-brand/25 dark:bg-brand/10">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
            {isNight ? <Moon className="h-4 w-4" /> : <Wand2 className="h-4 w-4" />}
          </span>
          <p className="flex-1 text-[11.5px] font-semibold leading-relaxed text-ink/80 dark:text-ink">
            <span className="font-extrabold text-brand-deep dark:text-grape">Kenapa tampilan ini berubah? </span>
            {reason}
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/settings"
              className="rounded-xl border border-brand/25 bg-surface px-3 py-1.5 text-[10px] font-extrabold text-brand-deep transition hover:bg-surface-2 dark:text-grape"
            >
              Kelola
            </Link>
            {isNight && settings.adaptations.context && (
              <button
                onClick={() => toggleAdaptation("context")}
                className="rounded-xl px-2.5 py-1.5 text-[10px] font-extrabold text-muted hover:text-ink"
              >
                Matikan
              </button>
            )}
            <button
              onClick={() => setNoticeOpen(false)}
              className="rounded-lg p-1 text-muted hover:text-ink"
              aria-label="Tutup penjelasan adaptasi"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      <section className="panel flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:px-4">
        <div className="flex items-center gap-2 px-1">
          <Layers className="h-4 w-4 text-brand" />
          <div>
            <p className="text-xs font-extrabold text-ink">Atur kerapatan beranda</p>
            <p className="text-[10px] font-semibold text-muted">Pilihan manual selalu menimpa adaptasi otomatis.</p>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-1 rounded-2xl bg-surface-2 p-1">
          {MODES.map((mode) => (
            <button
              key={mode.value}
              onClick={() => setHomeMode(mode.value)}
              className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-[11px] font-extrabold transition ${
                settings.homeMode === mode.value
                  ? "bg-surface text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
              aria-pressed={settings.homeMode === mode.value}
              title={mode.hint}
            >
              <mode.icon className="h-3.5 w-3.5" />
              {mode.label}
            </button>
          ))}
        </div>
      </section>

      {focus ? (
        <FocusHome
          onExplore={() => setHomeMode("seimbang")}
          streak={streak}
          xp={xp}
          slug={featured.slug}
          subjectName={featured.name}
          practicedToday={todayHistory.some((item) => item.subject === featured.name)}
        />
      ) : (
        <section className="grid gap-3 lg:grid-cols-[1.55fr_1fr]">
          <div className="space-y-3">
            <div className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="label">Mapel kamu</p>
                  <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Pilih petualangan berikutnya</h3>
                </div>
                <Link href="/subjects" className="flex items-center gap-1 text-[11px] font-extrabold text-brand hover:underline">
                  Semua <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {SUBJECTS.slice(0, explore ? 6 : 4).map((subject) => {
                  const subjectLevel = getSubjectLevel(subjectXp[subject.slug] ?? subject.xp);
                  const difficulty = DIFFICULTY_META[subject.currentDifficulty];
                  return (
                    <Link
                      key={subject.slug}
                      href={`/subjects/${subject.slug}`}
                      className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-3 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-md"
                    >
                      <div className="flex items-start gap-2.5">
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl"
                          style={{
                            background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                            color: subject.color,
                          }}
                        >
                          <SubjectIcon name={subject.icon} className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-xs font-extrabold text-ink">{subject.name}</p>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted transition group-hover:text-brand" />
                          </div>
                          <p className="truncate text-[10px] font-semibold text-muted">{subject.tagline}</p>
                          <div className="mt-2 flex items-center gap-1.5">
                            <span
                              className="rounded-md px-1.5 py-0.5 text-[9px] font-extrabold"
                              style={{ background: difficulty.soft, color: difficulty.color }}
                            >
                              {subject.currentDifficulty}
                            </span>
                            <span className="text-[9px] font-bold text-muted">Lv {subjectLevel.level}</span>
                            <span className="ml-auto text-[9px] font-bold text-muted">{subject.progress}%</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${subject.progress}%`, background: subject.color }}
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
              {!explore && SUBJECTS.length > 4 && (
                <Link
                  href="/subjects"
                  className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5 text-[11px] font-extrabold text-muted transition hover:text-ink"
                >
                  Lihat {SUBJECTS.length - 4} mapel lain
                  <span className="flex items-center gap-2">
                    <span className="flex -space-x-1">
                      {SUBJECTS.slice(4).map((subject) => (
                        <span
                          key={subject.slug}
                          className="flex h-5 w-5 items-center justify-center rounded-full ring-2 ring-surface-2"
                          style={{ background: subject.soft, color: subject.color }}
                        >
                          <SubjectIcon name={subject.icon} className="h-2.5 w-2.5" />
                        </span>
                      ))}
                    </span>
                    <ChevronRight className="h-3 w-3" />
                  </span>
                </Link>
              )}
            </div>

            <div className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="label">Misi harian</p>
                  <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Kecil-kecil, tetap jalan</h3>
                </div>
                <span className="chip bg-surface-2 text-muted">
                  <Target className="h-3 w-3" /> {quests.filter((quest) => quest.value >= quest.max).length}/{quests.length}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {quests.map((quest) => {
                  const done = quest.value >= quest.max;
                  return (
                    <div key={quest.title} className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5">
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                          done ? "bg-mint/15 text-[#1d7a58] dark:text-mint" : "bg-surface-2 text-muted"
                        }`}
                      >
                        {done ? <CheckCircle2 className="h-4 w-4" /> : <Target className="h-4 w-4" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`truncate text-[11.5px] font-extrabold ${done ? "text-muted line-through" : "text-ink"}`}>
                            {quest.title}
                          </p>
                          <span className="shrink-0 text-[9px] font-extrabold text-muted">{quest.title === "Capai akurasi 80%" ? "%" : ""}</span>
                        </div>
                        <div className="mt-1 flex items-center gap-2">
                          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, (quest.value / quest.max) * 100)}%`,
                                background: quest.color,
                              }}
                            />
                          </div>
                          <span className="text-[9px] font-bold text-muted">
                            {quest.value}/{quest.max}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {explore && (
              <div className="panel p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="label">Peta penguasaan</p>
                    <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Topik yang perlu diperkuat</h3>
                  </div>
                  <BarChart3 className="h-4 w-4 text-brand" />
                </div>
                <div className="mt-3 space-y-2.5">
                  {topicsLoading ? <p className="text-xs text-muted">Memuat topik…</p> :
                    topicsError ? <p className="text-xs text-muted">Data topik belum tersedia.</p> :
                    !weakTopics.length && !strongTopics.length ? <p className="text-xs text-muted">Mulai latihan pertama untuk melihat peta penguasaan.</p> :
                    [...weakTopics, ...strongTopics.filter((topic) => !weakTopics.includes(topic))].map((topic) => (
                      <div key={topic} className="flex items-center justify-between text-[10px] font-bold">
                        <span className="text-ink">{topic}</span>
                        <span className="text-muted">{weakTopics.includes(topic) ? "Perlu diperkuat" : "Kuat"}</span>
                      </div>
                    ))}
                </div>
                <Link href="/progress" className="mt-3 flex items-center gap-1 text-[10px] font-extrabold text-brand">
                  Buka analitik lengkap <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <div className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="label">Liga mingguan</p>
                  <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Papan peringkat</h3>
                </div>
                <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
                  <CheckCircle2 className="h-3 w-3" /> Opt-in
                </span>
              </div>
              <div className="mt-3 space-y-1">
                {LEADERBOARD.slice(0, explore ? 6 : 4).map((entry) => (
                  <div
                    key={entry.name}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 ${
                      entry.me ? "bg-brand-soft dark:bg-brand/15" : ""
                    }`}
                  >
                    <span
                      className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold ${
                        entry.rank === 1
                          ? "bg-sun/25 text-[#8a6200] dark:text-sun"
                          : entry.rank === 2
                            ? "bg-surface-2 text-ink"
                            : entry.me
                              ? "bg-brand text-white"
                              : "bg-surface-2 text-muted"
                      }`}
                    >
                      {entry.rank}
                    </span>
                    <span className={`flex-1 truncate text-[11px] font-extrabold ${entry.me ? "text-brand-deep dark:text-grape" : "text-ink"}`}>
                      {entry.name} {entry.me && <span className="text-[9px] font-bold text-muted">(kamu)</span>}
                    </span>
                    <span className="text-[10px] font-bold text-muted">{entry.xp.toLocaleString("id-ID")}</span>
                    <span
                      className={`text-[9px] font-extrabold ${
                        entry.trend > 0 ? "text-[#1d7a58] dark:text-mint" : entry.trend < 0 ? "text-coral" : "text-muted"
                      }`}
                    >
                      {entry.trend > 0 ? `+${entry.trend}` : entry.trend < 0 ? entry.trend : "–"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2">
                <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun" />
                <p className="text-[10px] font-semibold leading-relaxed text-muted">
                  Liga bersifat opt-in dan bisa dimatikan. Tidak ada notifikasi menekan.
                </p>
              </div>
            </div>

            <div className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="label">Streak pekan ini</p>
                <span className="chip bg-coral/15 text-coral">
                  <Flame className="h-3 w-3" fill="currentColor" /> {streak}
                </span>
              </div>
              <div className="mt-3 flex items-end gap-1.5">
                {WEEKLY_STREAK.map((day) => (
                  <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                    <div className="flex h-20 w-full items-end overflow-hidden rounded-lg bg-surface-2">
                      <div
                        className={`w-full rounded-lg ${day.active ? "bg-gradient-to-t from-brand to-grape" : "bg-line"}`}
                        style={{ height: day.active ? `${Math.max(18, (day.minutes / 30) * 100)}%` : "8%" }}
                      />
                    </div>
                    <span className="text-[9px] font-bold text-muted">{day.day[0]}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[10px] font-semibold leading-relaxed text-muted">
                {activeDays} dari {WEEKLY_STREAK.length} hari aktif. {emptyDays.length ? "Hari tanpa aktivitas: " + emptyDays.join(", ") + "." : "Semua hari aktif."}
              </p>
            </div>

            <div className="panel p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <p className="label">Badge berikutnya</p>
                <Link href="/progress" className="text-[10px] font-extrabold text-brand hover:underline">
                  Lihat semua
                </Link>
              </div>
              {(() => {
                const next = BADGES.find((badge) => !badge.earned) ?? BADGES[0];
                if (!next) return null;
                return (
                  <div className="mt-3 flex items-center gap-3">
                    <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-sun/15 text-[#a67c00] dark:text-sun">
                      <Sparkles className="h-5 w-5" />
                      <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line">
                        <LockKeyhole className="h-2.5 w-2.5" />
                      </span>
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-ink">{next.name}</p>
                      <p className="text-[10px] font-semibold text-muted">{next.description}</p>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-surface-2">
                        <div className="h-full rounded-full bg-sun" style={{ width: `${next.progress}%` }} />
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold text-muted">{next.progress}%</span>
                  </div>
                );
              })()}
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Sun, label: "Tema", value: resolvedTheme === "dark" ? "Gelap otomatis" : "Terang", href: "/settings" },
          { icon: Layers, label: "Tata letak", value: focus ? "Fokus ringkas" : explore ? "Eksplorasi penuh" : "Seimbang", href: "/settings" },
          { icon: FrameIcon, label: "Perangkat", value: "Responsif", href: "/settings" },
        ].map((item) => (
          <Link
            key={item.label}
            href={item.href}
            className="panel flex items-center gap-3 px-4 py-3 transition hover:border-brand/40"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-brand">
              <item.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">{item.label}</p>
              <p className="truncate text-[11px] font-extrabold text-ink">{item.value}</p>
            </div>
            <ChevronRight className="h-3.5 w-3.5 text-muted" />
          </Link>
        ))}
      </div>
    </div>
  );
}

function FocusHome({ onExplore, streak, xp, slug, subjectName, practicedToday }: { onExplore: () => void; streak: number; xp: number; slug: string; subjectName: string; practicedToday: boolean }) {
  return (
    <section className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
      <div className="relative overflow-hidden rounded-[30px] border border-line bg-surface p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-zest/20 blur-2xl" />
        <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
          <Target className="h-3.5 w-3.5" /> Mode fokus ringkas
        </span>
        <h3 className="font-display mt-3 text-2xl font-extrabold leading-tight text-ink sm:text-3xl">
          Satu hal kecil sekarang.
        </h3>
        <p className="mt-1.5 max-w-md text-[13px] font-medium leading-relaxed text-muted">
          Elemen kompetitif disembunyikan. Kamu hanya melihat micro-learning dan satu latihan pendek. Cocok untuk
          sesi singkat atau saat di perjalanan.
        </p>

        <div className="mt-5 space-y-2">
          <div className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-brand"><BookOpen className="h-4 w-4" /></span>
            <div className="min-w-0 flex-1"><p className="text-xs font-extrabold text-ink">Materi {subjectName}</p>
              <p className="text-[10px] font-semibold text-muted">{practicedToday ? "Sudah berlatih hari ini" : "Belum berlatih hari ini"}</p></div>
            <Link href={"/subjects/" + slug} className="text-[10px] font-extrabold text-brand">Buka</Link>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Link href={"/practice/" + slug} className="btn-primary px-5 py-3 text-sm">
            <Play className="h-4 w-4" fill="currentColor" /> Mulai latihan
          </Link>
          <button onClick={onExplore} className="btn-ghost px-4 py-3 text-sm">
            Kembali seimbang
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <div className="panel p-5">
          <p className="label">Tetap termotivasi, tanpa tekanan</p>
          <div className="mt-3 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/15 text-coral">
              <Flame className="h-5 w-5" fill="currentColor" />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold text-ink">Streak {streak} hari</p>
              <p className="text-[10px] font-semibold text-muted">Boleh jeda. Ada pemulihan streak.</p>
            </div>
          </div>
          <div className="mt-3 rounded-2xl bg-surface-2 px-3 py-2.5">
            <p className="text-[10px] font-semibold leading-relaxed text-muted">
              Mode fokus menyembunyikan liga dan misi kompetitif dari tampilan, tetapi tetap bisa diakses lewat
              navigasi. Tidak ada fitur yang hilang permanen.
            </p>
          </div>
        </div>
        <div className="panel p-5">
          <div className="flex items-center justify-between">
            <p className="label">Total XP</p>
            <Zap className="h-4 w-4 text-sun" fill="currentColor" />
          </div>
          <p className="font-display mt-1 text-3xl font-extrabold text-ink">{xp.toLocaleString("id-ID")}</p>
          <p className="text-[10px] font-semibold text-muted">XP tetap dihitung walau tampilan ringkas.</p>
          <Link href="/progress" className="mt-3 flex items-center gap-1 text-[10px] font-extrabold text-brand">
            Lihat progres <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function FrameIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <rect x="3" y="4" width="18" height="13" rx="2" />
      <path d="M8 21h8M12 17v4" strokeLinecap="round" />
    </svg>
  );
}
