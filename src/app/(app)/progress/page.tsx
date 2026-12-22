"use client";

import Link from "next/link";
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  LockKeyhole,
  Sparkles,
  Star,
  Target,
    Trophy,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useProgressTopics } from "@/lib/use-progress-topics";
import { useApp } from "@/lib/app-context";
import { getGlobalLevel, getSubjectLevel } from "@/lib/gamification";

export default function ProgressPage() {
  const { xp, streak, subjectXp, completedActivities, history, profile, todayMinutes, subjects: SUBJECTS, badges: BADGES, weeklyStreak: WEEKLY_STREAK } = useApp();
  const { weakTopics, strongTopics, loading: topicsLoading, error: topicsError } = useProgressTopics();
  const level = getGlobalLevel(xp);
  const totalMinutes = WEEKLY_STREAK.reduce((sum, day) => sum + day.minutes, 0);
  const activeDays = WEEKLY_STREAK.filter((day) => day.active).length;
  const accuracyAverage = history.length
    ? Math.round(history.reduce((sum, item) => sum + item.accuracy, 0) / history.length)
    : 0;
  const earnedBadges = BADGES.filter(
    (badge) =>
      badge.earned ||
      (badge.id === "streak-7" && streak >= 7) ||
      (badge.id === "ten-lessons" && completedActivities >= 10)
  );

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[30px] bg-ink p-5 text-white sm:p-7">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.12]" />
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-brand/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-zest/15 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <div className="relative h-[104px] w-[104px] shrink-0">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="3" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke="#c8f169"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray={`${(level.progress / 100) * 97.4} 97.4`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <Star className="h-4 w-4 text-zest" fill="currentColor" />
                <span className="font-display text-2xl font-extrabold leading-none">{level.level}</span>
                <span className="text-[8px] font-bold uppercase tracking-wide text-white/50">{level.rank}</span>
              </div>
            </div>
            <div>
              <span className="chip border border-white/15 bg-white/10 text-zest">
                <Sparkles className="h-3.5 w-3.5" /> Progres {profile.name.split(" ")[0]}
              </span>
              <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-3xl">
                Perjalanan belajar yang nyata.
              </h2>
              <p className="mt-1.5 max-w-md text-[12.5px] font-medium leading-relaxed text-white/60">
                {level.isMax
                  ? "Kamu sudah di level tertinggi. XP tetap dikumpulkan untuk konsistensi."
                  : `${level.nextFloor - xp} XP lagi untuk naik ke level ${level.level + 1}. Setiap latihan kecil berarti.`}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-3 text-[10px] font-bold text-white/60">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-zest" fill="currentColor" /> {xp.toLocaleString("id-ID")} XP total</span>
                <span className="flex items-center gap-1"><Flame className="h-3 w-3 text-coral" /> {streak} hari streak</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {todayMinutes} menit hari ini</span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:w-[380px]">
            {[
              { label: "XP global", value: xp.toLocaleString("id-ID"), tone: "#c8f169" },
              { label: "Latihan", value: `${completedActivities}`, tone: "#57c4ff" },
              { label: "Hari aktif", value: `${activeDays}/7`, tone: "#ffc94d" },
              { label: "Akurasi", value: `${accuracyAverage}%`, tone: "#c8f169" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-white/10 bg-white/[0.06] p-3">
                <p className="font-display text-xl font-extrabold leading-none" style={{ color: stat.tone }}>
                  {stat.value}
                </p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-white/45">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <section className="panel p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Aktivitas mingguan</p>
              <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Ritme 7 hari terakhir</h3>
            </div>
            <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
              {activeDays} hari aktif
            </span>
          </div>
          <div className="mt-4 flex h-36 items-end gap-2">
            {WEEKLY_STREAK.map((day) => (
              <div key={day.day} className="flex flex-1 flex-col items-center gap-1.5">
                <span className="text-[9px] font-bold text-muted">{day.minutes || ""}</span>
                <div className="flex h-24 w-full items-end overflow-hidden rounded-xl bg-surface-2">
                  <div
                    className={`w-full rounded-xl transition-all ${
                      day.active ? "bg-gradient-to-t from-brand to-grape" : "bg-line"
                    }`}
                    style={{ height: day.active ? `${Math.max(14, (day.minutes / 30) * 100)}%` : "7%" }}
                  />
                </div>
                <span className="text-[9px] font-bold text-muted">{day.day}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: "Total menit", value: `${totalMinutes}` },
              { label: "Rata-rata", value: `${WEEKLY_STREAK.length ? Math.round(totalMinutes / WEEKLY_STREAK.length) : 0} mnt` },
              { label: "Hari aktif", value: `${activeDays} hari` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surface-2 px-3 py-2">
                <p className="text-sm font-extrabold text-ink">{stat.value}</p>
                <p className="text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="panel p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Level per mapel</p>
              <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Terpisah, lebih adil</h3>
            </div>
            <BarChart3 className="h-4 w-4 text-brand" />
          </div>
          <div className="mt-3 space-y-2.5">
            {SUBJECTS.slice(0, 5).map((subject) => {
              const subjectLevel = getSubjectLevel(subjectXp[subject.slug] ?? subject.xp);
              return (
                <div key={subject.slug}>
                  <div className="flex items-center gap-2">
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-lg"
                      style={{
                        background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                        color: subject.color,
                      }}
                    >
                      <SubjectIcon name={subject.icon} className="h-3 w-3" />
                    </span>
                    <span className="flex-1 truncate text-[10.5px] font-extrabold text-ink">{subject.name}</span>
                    <span className="text-[9px] font-bold text-muted">
                      Lv {subjectLevel.level} · {subject.progress}%
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                    <div
                      className="h-full rounded-full"
                      style={{ width: `${subject.progress}%`, background: subject.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <Link href="/subjects" className="mt-3 flex items-center gap-1 text-[10px] font-extrabold text-brand">
            Lihat semua mapel <ArrowRight className="h-3 w-3" />
          </Link>
        </section>
      </div>

      <section className="panel p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="label">Koleksi badge</p>
            <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">
              {earnedBadges.length} dari {BADGES.length} terbuka
            </h3>
          </div>
          <span className="chip bg-surface-2 text-muted">
            <Award className="h-3 w-3" /> Tanpa kompetisi terbuka
          </span>
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {BADGES.map((badge) => {
            const earned = earnedBadges.some((item) => item.id === badge.id);
            return (
              <div
                key={badge.id}
                className={`flex items-center gap-3 rounded-2xl border p-3 ${
                  earned ? "border-line bg-surface" : "border-line bg-surface-2/40"
                }`}
              >
                <span
                  className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    earned ? "" : "grayscale"
                  }`}
                  style={{
                    background: earned
                      ? `color-mix(in srgb, ${badge.tone === "brand" ? "#6d5dfc" : badge.tone === "coral" ? "#ff7a59" : badge.tone === "mint" ? "#59d9a5" : badge.tone === "sun" ? "#ffc94d" : badge.tone === "grape" ? "#b18cff" : "#57c4ff"} 16%, transparent)`
                      : "var(--surface-2)",
                    color: badge.tone === "brand" ? "#6d5dfc" : badge.tone === "coral" ? "#d9542f" : badge.tone === "mint" ? "#1d7a58" : badge.tone === "sun" ? "#a67c00" : badge.tone === "grape" ? "#7c5bd6" : "#1f7fa8",
                  }}
                >
                  <Sparkles className="h-5 w-5" />
                  {!earned && (
                    <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-surface text-muted ring-1 ring-line">
                      <LockKeyhole className="h-2.5 w-2.5" />
                    </span>
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <p className={`truncate text-[11px] font-extrabold ${earned ? "text-ink" : "text-muted"}`}>
                      {badge.name}
                    </p>
                    {earned && (
                      <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mint/20 text-[#1d7a58] dark:text-mint">
                        <CheckCircle2 className="h-3 w-3" />
                      </span>
                    )}
                  </div>
                  <p className="truncate text-[9px] font-semibold text-muted">{badge.description}</p>
                  {!earned && (
                    <div className="mt-1 h-1 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-brand" style={{ width: `${badge.progress}%` }} />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel p-4 sm:p-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="label">Riwayat terbaru</p>
            <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Jejak yang kamu tinggalkan</h3>
          </div>
          <span className="chip bg-surface-2 text-muted">
            <Clock className="h-3 w-3" /> {history.length} aktivitas
          </span>
        </div>
        <div className="mt-3 divide-y divide-line">
          {history.slice(0, 7).map((item) => (
            <div key={item.id} className="flex items-center gap-3 py-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-2 text-brand">
                <BookOpen className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[11.5px] font-extrabold text-ink">{item.activity}</p>
                <p className="text-[9.5px] font-semibold text-muted">
                  {item.subject} · {item.date}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <span className="chip bg-surface-2 text-[9px] text-muted">{item.accuracy}%</span>
                <span className="chip bg-sun/15 text-[9px] text-[#a67c00] dark:text-sun">
                  <Zap className="h-2.5 w-2.5" fill="currentColor" /> +{item.xp} XP
                </span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5">
          <p className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
            <Trophy className="h-3.5 w-3.5 text-sun" /> XP, level, dan badge tidak memengaruhi nilai akademik.
          </p>
          <Link href="/dashboard" className="text-[10px] font-extrabold text-brand">
            Beranda <ArrowRight className="h-3 w-3" />
          </Link>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: Target, title: "Topik kuat", value: strongTopics.join(", ") || (topicsLoading ? "Memuat…" : topicsError ? "Data belum tersedia" : "Belum ada topik kuat"), tone: "mint" },
          { icon: BookOpen, title: "Perlu diperkuat", value: weakTopics.join(", ") || (topicsLoading ? "Memuat…" : topicsError ? "Data belum tersedia" : "Belum ada topik yang perlu diperkuat"), tone: "coral" },
          { icon: Clock, title: "Waktu favorit", value: profile.habit, tone: "brand" },
        ].map((item) => (
          <div key={item.title} className="panel flex items-start gap-3 p-4">
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                item.tone === "mint"
                  ? "bg-mint/15 text-[#1d7a58] dark:text-mint"
                  : item.tone === "coral"
                    ? "bg-coral/15 text-coral"
                    : "bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape"
              }`}
            >
              <item.icon className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">{item.title}</p>
              <p className="mt-0.5 text-[11px] font-extrabold leading-tight text-ink">{item.value}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
