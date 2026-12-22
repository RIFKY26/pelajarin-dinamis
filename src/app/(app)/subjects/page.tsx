"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Clock,
  Compass,
  Flame,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useApp } from "@/lib/app-context";
import { DIFFICULTY_META, getSubjectLevel } from "@/lib/gamification";

const CATEGORIES = [
  { value: "semua", label: "Semua" },
  { value: "sains", label: "Sains & Logika" },
  { value: "bahasa", label: "Bahasa" },
  { value: "sosial", label: "Sosial" },
];

export default function SubjectsPage() {
  const { subjectXp, joinedSubjects, xp, streak, subjects: SUBJECTS } = useApp();
  const [category, setCategory] = useState("semua");
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () =>
      SUBJECTS.filter((subject) => {
        const matchesCategory = category === "semua" || subject.category === category;
        const matchesQuery =
          !query.trim() ||
          subject.name.toLowerCase().includes(query.toLowerCase()) ||
          subject.tagline.toLowerCase().includes(query.toLowerCase());
        return matchesCategory && matchesQuery;
      }),
    [category, query, SUBJECTS]
  );

  const averageProgress = SUBJECTS.length ? Math.round(SUBJECTS.reduce((sum, subject) => sum + subject.progress, 0) / SUBJECTS.length) : 0;

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[30px] border border-line bg-surface p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
              <Compass className="h-3.5 w-3.5" /> Peta belajar
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              Enam dunia, satu ritme.
            </h2>
            <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-muted">
              Progres tiap mapel dihitung terpisah, termasuk level dan rekomendasi tantangannya. Pilih yang paling
              kamu butuhkan hari ini.
            </p>
          </div>
          <div className="grid grid-cols-3 gap-2 lg:w-[360px]">
            {[
              { icon: BookOpen, label: "Mapel aktif", value: `${joinedSubjects.length}`, tone: "#6d5dfc" },
              { icon: Zap, label: "Total XP", value: xp.toLocaleString("id-ID"), tone: "#b07800" },
              { icon: Flame, label: "Streak", value: `${streak} hari`, tone: "#d9542f" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/60 p-3">
                <stat.icon className="h-4 w-4" style={{ color: stat.tone }} />
                <p className="mt-2 text-lg font-extrabold leading-none text-ink">{stat.value}</p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-5 grid gap-2 rounded-2xl border border-mint/25 bg-mint/[0.07] p-3 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex items-start gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-mint/20 text-[#1d7a58] dark:text-mint">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <p className="text-[11px] font-extrabold text-ink">Rekomendasi adaptif hari ini</p>
              <p className="text-[10.5px] font-semibold leading-relaxed text-muted">
                Akurasi IPA turun di 3 soal terakhir. Ulangi konsep Gaya & Gerak sebelum naik level, lalu coba
                latihan Easy 5 soal.
              </p>
            </div>
          </div>
          <Link href="/subjects/ipa" className="btn-primary px-4 py-2.5 text-xs">
            Buka IPA <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="no-scrollbar flex items-center gap-1 overflow-x-auto rounded-2xl border border-line bg-surface p-1">
          {CATEGORIES.map((item) => (
            <button
              key={item.value}
              onClick={() => setCategory(item.value)}
              className={`shrink-0 rounded-xl px-3 py-2 text-[11px] font-extrabold transition ${
                category === item.value ? "bg-ink text-surface" : "text-muted hover:bg-surface-2 hover:text-ink"
              }`}
              aria-pressed={category === item.value}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="relative sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari mapel atau topik..."
            className="w-full rounded-2xl border border-line bg-surface py-2.5 pl-9 pr-3 text-xs font-semibold text-ink outline-none transition placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/10"
            aria-label="Cari mata pelajaran"
          />
        </div>
      </div>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((subject, index) => {
          const subjectLevel = getSubjectLevel(subjectXp[subject.slug] ?? subject.xp);
          const difficulty = DIFFICULTY_META[subject.currentDifficulty];
          const isFeatured = index === 0 && category === "semua" && !query;
          return (
            <Link
              key={subject.slug}
              href={`/subjects/${subject.slug}`}
              className={`panel group relative overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-lg ${
                isFeatured ? "sm:col-span-2" : ""
              }`}
            >
              <div
                className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-2xl transition group-hover:scale-110"
                style={{ background: `color-mix(in srgb, ${subject.color} 18%, transparent)` }}
              />
              <div className="relative flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-12 w-12 items-center justify-center rounded-2xl"
                    style={{
                      background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                      color: subject.color,
                    }}
                  >
                    <SubjectIcon name={subject.icon} className="h-6 w-6" />
                  </span>
                  <div>
                    <p className="font-display text-lg font-extrabold leading-tight text-ink">{subject.name}</p>
                    <p className="text-[10px] font-semibold text-muted">{subject.tagline}</p>
                  </div>
                </div>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface-2 text-muted transition group-hover:bg-brand group-hover:text-white">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>

              <p className="relative mt-3 line-clamp-2 text-[11.5px] font-medium leading-relaxed text-muted">
                {subject.description}
              </p>

              {isFeatured && (
                <div className="relative mt-3 flex flex-wrap items-center gap-2">
                  <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                    <TrendingUp className="h-3 w-3" /> Paling sering kamu buka
                  </span>
                  <span className="chip bg-surface-2 text-muted">
                    <Clock className="h-3 w-3" /> {subject.weeklyMinutes} menit minggu ini
                  </span>
                </div>
              )}

              <div className="relative mt-4">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span className="text-muted">Progres mapel</span>
                  <span className="text-ink">{subject.progress}%</span>
                </div>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${subject.progress}%`, background: subject.color }}
                  />
                </div>
              </div>

              <div className="relative mt-3 flex flex-wrap items-center gap-1.5">
                <span
                  className="rounded-lg px-2 py-1 text-[9px] font-extrabold"
                  style={{ background: difficulty.soft, color: difficulty.color }}
                >
                  {subject.currentDifficulty}
                </span>
                <span className="rounded-lg bg-surface-2 px-2 py-1 text-[9px] font-extrabold text-muted">
                  Level {subjectLevel.level} · {subjectLevel.rank}
                </span>
                <span className="ml-auto flex items-center gap-1 text-[10px] font-extrabold" style={{ color: subject.color }}>
                  {subject.progress >= 60 ? "Lanjutkan" : "Mulai"} <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Link>
          );
        })}
      </section>

      {filtered.length === 0 && (
        <div className="panel flex flex-col items-center justify-center px-6 py-14 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface-2 text-muted">
            <Search className="h-5 w-5" />
          </span>
          <p className="mt-3 text-sm font-extrabold text-ink">Belum ada yang cocok</p>
          <p className="mt-1 text-xs font-medium text-muted">Coba kata kunci lain atau pilih kategori “Semua”.</p>
          <button
            onClick={() => {
              setQuery("");
              setCategory("semua");
            }}
            className="btn-ghost mt-4 px-4 py-2 text-xs"
          >
            Reset filter
          </button>
        </div>
      )}

      <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-surface-2 text-brand">
            <Target className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-ink">Progres keseluruhan {averageProgress}%</p>
            <p className="text-[10px] font-semibold text-muted">
              Rata-rata dari 6 mapel. Level ditampilkan per mapel agar lebih adil.
            </p>
          </div>
        </div>
        <Link href="/progress" className="btn-ghost px-4 py-2.5 text-xs">
          Buka progres <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}
