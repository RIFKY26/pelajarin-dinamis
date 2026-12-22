"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import {
  ArrowLeft,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Layers,
  Lightbulb,
  LockKeyhole,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  X,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { api } from "@/lib/api-client";
import { useApp } from "@/lib/app-context";
import { DIFFICULTY_META, getSubjectLevel } from "@/lib/gamification";

const MATERIAL_POINTS: Record<string, string[]> = {
  matematika: [
    "Persamaan linear bisa diselesaikan dengan menjaga keseimbangan kedua ruas.",
    "Gradien mengukur kemiringan garis: (y₂ − y₁) / (x₂ − x₁).",
    "Fungsi komposisi dikerjakan dari dalam ke luar: (g ∘ f)(x) = g(f(x)).",
  ],
  ipa: [
    "Gravitasi makin lemah saat jarak dua benda bertambah: berbanding terbalik dengan kuadrat jarak.",
    "Hukum Newton II menghubungkan gaya, massa, dan percepatan: F = m × a.",
    "Fotosintesis mengubah CO₂ dan air menjadi glukosa serta oksigen dengan bantuan cahaya.",
  ],
  "bahasa-inggris": [
    "Simple present memakai -s/-es untuk subjek orang ketiga tunggal.",
    "Second conditional memakai past tense di klausa if dan would + verb pada klausa utama.",
    "Passive voice dibentuk dengan be + past participle, fokus pada objek yang menerima aksi.",
  ],
  "bahasa-indonesia": [
    "Teks eksposisi dibangun dari tesis, argumen, lalu penegasan ulang.",
    "Majas simile membandingkan dua hal dengan kata seperti atau bagai.",
    "Konjungsi kausalitas menandai hubungan sebab-akibat, seperti karena dan sehingga.",
  ],
  ips: [
    "Interaksi asosiatif mengarah pada kerja sama, seperti gotong royong.",
    "Letak astronomis Indonesia memengaruhi iklim tropis dan pembagian zona waktu.",
    "Letak strategis di jalur pelayaran menjadi kunci kemajuan kerajaan maritim seperti Sriwijaya.",
  ],
  informatika: [
    "Satu byte terdiri dari 8 bit dan menjadi dasar pengukuran data.",
    "Percabangan if-else memilih blok perintah berdasarkan kondisi tertentu.",
    "Binary search membagi ruang pencarian menjadi dua setiap langkah, kompleksitasnya O(log n).",
  ],
};

export default function SubjectDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { subjectXp, notify, joinedSubjects, subjects, refresh, streak } = useApp();
  const subject = subjects.find((item) => item.slug === slug);
  const [saving, setSaving] = useState(false);
  const [selectedLesson, setSelectedLesson] = useState<{ id: string; unit: string; title: string; kind: string } | null>(null);
  
  if (!subject) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-display text-xl font-extrabold text-ink">Mapel tidak ditemukan</p>
        <p className="mt-1 text-xs font-medium text-muted">Coba kembali ke daftar mata pelajaran.</p>
        <Link href="/subjects" className="btn-primary mt-4 px-4 py-2.5 text-xs">
          Kembali ke mapel
        </Link>
      </div>
    );
  }

  const level = getSubjectLevel(subjectXp[subject.slug] ?? subject.xp);
  const difficulty = DIFFICULTY_META[subject.currentDifficulty];
  const isJoined = joinedSubjects.includes(subject.name);
  const points = MATERIAL_POINTS[subject.slug] ?? [];

  const openLesson = (id: string, unitTitle: string, title: string, kind: string) => {
    setSelectedLesson({ id, unit: unitTitle, title, kind });
  };

  const markDone = async () => {
    if (!selectedLesson || saving) return;
    setSaving(true);
    try {
      await api(`/api/subjects/${subject.slug}/progress`, { body: { lessonId: selectedLesson.id } });
      await refresh();
      notify("Materi ditandai selesai. Progres path diperbarui.", "success");
      setSelectedLesson(null);
    } catch (caught) {
      notify(caught instanceof Error ? caught.message : "Gagal menyimpan progres.", "warning");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <Link href="/subjects" className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-muted hover:text-ink">
        <ArrowLeft className="h-3.5 w-3.5" /> Semua mapel
      </Link>

      <section className="panel relative overflow-hidden p-5 sm:p-6">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full blur-3xl"
          style={{ background: `color-mix(in srgb, ${subject.color} 22%, transparent)` }}
        />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-start gap-4">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px]"
              style={{
                background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                color: subject.color,
              }}
            >
              <SubjectIcon name={subject.icon} className="h-8 w-8" strokeWidth={2.1} />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className="chip"
                  style={{ background: difficulty.soft, color: difficulty.color }}
                >
                  <Target className="h-3 w-3" /> {subject.currentDifficulty}
                </span>
                <span className="chip bg-surface-2 text-muted">
                  <Layers className="h-3 w-3" /> Level {level.level} · {level.rank}
                </span>
                {isJoined ? (
                  <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
                    <CheckCircle2 className="h-3 w-3" /> Kelas tertaut
                  </span>
                ) : (
                  <Link href="/classes" className="chip bg-surface-2 text-muted hover:text-ink">
                    + Tautkan kelas
                  </Link>
                )}
              </div>
              <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                {subject.name}
              </h2>
              <p className="mt-1 max-w-xl text-[13px] font-medium leading-relaxed text-muted">
                {subject.description}
              </p>
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[10px] font-bold text-muted">
                <span className="flex items-center gap-1"><Zap className="h-3 w-3 text-sun" fill="currentColor" /> {subject.xp} XP mapel</span>
                <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> {subject.weeklyMinutes} menit minggu ini</span>
                <span className="flex items-center gap-1"><Flame className="h-3 w-3 text-coral" /> {streak} hari konsisten</span>
              </div>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <div className="relative h-[88px] w-[88px]">
              <svg viewBox="0 0 36 36" className="h-full w-full -rotate-90">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="var(--surface-2)" strokeWidth="3.5" />
                <circle
                  cx="18"
                  cy="18"
                  r="15.5"
                  fill="none"
                  stroke={subject.color}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeDasharray={`${(subject.progress / 100) * 97.4} 97.4`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-display text-xl font-extrabold text-ink">{subject.progress}%</span>
                <span className="text-[8px] font-bold uppercase tracking-wide text-muted">selesai</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Link href={`/practice/${subject.slug}`} className="btn-primary px-5 py-3 text-xs">
                <Play className="h-3.5 w-3.5" fill="currentColor" /> Mulai latihan
              </Link>
              <button
                onClick={() => notify("Mode remedial disiapkan: 3 soal dari topik yang sering salah.", "info")}
                className="btn-ghost px-4 py-2.5 text-xs"
              >
                <Brain className="h-3.5 w-3.5" /> Mode remedial
              </button>
            </div>
          </div>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.5fr_1fr]">
        <section className="panel p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Learning path</p>
              <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Petualangan {subject.name}</h3>
            </div>
            <span className="chip bg-surface-2 text-muted">
              <TrendingUp className="h-3 w-3" /> {subject.units.length} unit
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {subject.units.map((unit, unitIndex) => {
              const unitLocked = unit.status === "locked";
              return (
                <div key={unit.id} className={`rounded-2xl border p-3.5 ${unitLocked ? "border-line bg-surface-2/40 opacity-70" : "border-line bg-surface"}`}>
                  <div className="flex items-start gap-3">
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold ${
                        unitIndex === 0
                          ? "text-white"
                          : unitLocked
                            ? "bg-surface-2 text-muted"
                            : "bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape"
                      }`}
                      style={unitIndex === 0 ? { background: subject.color } : undefined}
                    >
                      {unitLocked ? <LockKeyhole className="h-4 w-4" /> : unitIndex + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-extrabold text-ink">{unit.title}</p>
                        {unitIndex === 0 && (
                          <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">Sedang berjalan</span>
                        )}
                        {unitLocked && <span className="chip bg-surface-2 text-muted">Terkunci</span>}
                      </div>
                      <p className="mt-0.5 text-[10px] font-semibold text-muted">{unit.subtitle}</p>

                      <div className="mt-2.5 space-y-1.5">
                        {unit.lessons.map((lesson, lessonIndex) => {
                          const done = lesson.status === "done";
                          const locked = unitLocked || (lesson.status === "locked" && !done && lessonIndex > 1);
                          const isCurrent = !done && !locked && (lesson.status === "current" || lessonIndex === 1);
                          return (
                            <div
                              key={lesson.id}
                              className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 transition ${
                                isCurrent
                                  ? "border-brand/30 bg-brand-soft/50 dark:bg-brand/10"
                                  : "border-transparent bg-surface-2/50"
                              }`}
                            >
                              <span
                                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                  done
                                    ? "bg-mint/15 text-[#1d7a58] dark:text-mint"
                                    : locked
                                      ? "bg-surface text-muted"
                                      : "bg-surface text-brand"
                                }`}
                              >
                                {done ? (
                                  <Check className="h-3.5 w-3.5" strokeWidth={3} />
                                ) : locked ? (
                                  <LockKeyhole className="h-3 w-3" />
                                ) : lesson.kind === "Materi" ? (
                                  <BookOpen className="h-3.5 w-3.5" />
                                ) : lesson.kind === "Kuis" ? (
                                  <Target className="h-3.5 w-3.5" />
                                ) : (
                                  <Play className="h-3.5 w-3.5" />
                                )}
                              </span>
                              <div className="min-w-0 flex-1">
                                <p className={`truncate text-[11px] font-extrabold ${locked ? "text-muted" : "text-ink"}`}>
                                  {lesson.title}
                                </p>
                                <p className="text-[9px] font-semibold text-muted">
                                  {lesson.kind} · {lesson.minutes} menit · +{lesson.xp} XP
                                </p>
                              </div>
                              {locked ? (
                                <span className="text-[9px] font-bold text-muted">Terkunci</span>
                              ) : done ? (
                                <span className="text-[9px] font-extrabold text-[#1d7a58] dark:text-mint">Selesai</span>
                              ) : lesson.kind === "Materi" ? (
                                <button
                                  onClick={() => openLesson(lesson.id, unit.title, lesson.title, lesson.kind)}
                                  className="rounded-lg bg-surface px-2.5 py-1.5 text-[9px] font-extrabold text-brand ring-1 ring-line hover:bg-surface-2"
                                >
                                  Baca
                                </button>
                              ) : (
                                <Link
                                  href={`/practice/${subject.slug}`}
                                  className="rounded-lg bg-brand px-2.5 py-1.5 text-[9px] font-extrabold text-white hover:brightness-110"
                                >
                                  Mulai
                                </Link>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        <aside className="space-y-3">
          <div className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Level mapel</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">
                  {level.level} · {level.rank}
                </h3>
              </div>
              <span
                className="flex h-10 w-10 items-center justify-center rounded-2xl text-white"
                style={{ background: subject.color }}
              >
                <Sparkles className="h-5 w-5" />
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
              <div
                className="h-full rounded-full"
                style={{ width: `${level.progress}%`, background: subject.color }}
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[10px] font-bold text-muted">
              <span>{(subjectXp[subject.slug] ?? subject.xp).toLocaleString("id-ID")} XP</span>
              <span>{level.isMax ? "Level maks" : `${level.nextFloor.toLocaleString("id-ID")} XP`}</span>
            </div>
            <p className="mt-2 text-[10px] font-semibold leading-relaxed text-muted">
              Butuh {Math.max(0, level.nextFloor - (subjectXp[subject.slug] ?? subject.xp))} XP lagi untuk naik level mapel.
            </p>
          </div>

          <div className="panel p-4 sm:p-5">
            <p className="label">Kesulitan adaptif</p>
            <div className="mt-2 space-y-1.5">
              {(["Easy", "Medium", "Hard"] as const).map((item) => {
                const meta = DIFFICULTY_META[item];
                const active = item === subject.currentDifficulty;
                return (
                  <div
                    key={item}
                    className={`flex items-center gap-2.5 rounded-xl border px-2.5 py-2 ${
                      active ? "border-brand/30 bg-brand-soft/50 dark:bg-brand/10" : "border-line bg-surface"
                    }`}
                  >
                    <span
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-[9px] font-extrabold"
                      style={{ background: meta.soft, color: meta.color }}
                    >
                      {item[0]}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={`text-[11px] font-extrabold ${active ? "text-ink" : "text-muted"}`}>{item}</p>
                      <p className="text-[9px] font-semibold text-muted">{meta.guide}</p>
                    </div>
                    {active && <span className="chip bg-brand text-white">Sekarang</span>}
                  </div>
                );
              })}
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun" />
              <p className="text-[10px] font-semibold leading-relaxed text-muted">
                Dievaluasi dari minimal 5 soal terakhir. Akurasi ≥80% menaikkan, &lt;50% menurunkan.
              </p>
            </div>
          </div>

          <div className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="label">Rekomendasi</p>
              <Sparkles className="h-4 w-4 text-brand" />
            </div>
            <p className="mt-2 text-xs font-extrabold text-ink">Perkuat topik yang lemah</p>
            <p className="mt-1 text-[10px] font-semibold leading-relaxed text-muted">
              {subject.weakTopics.length
                ? `${subject.weakTopics[0]} perlu diperkuat. Coba 3 soal remedial sebelum ujian.`
                : "Ulangi topik dengan akurasi terendah sebelum lanjut unit berikutnya."}
            </p>
            <Link
              href={`/practice/${subject.slug}`}
              className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5 text-[10px] font-extrabold text-ink transition hover:bg-brand-soft dark:hover:bg-brand/15"
            >
              Mulai remedial <ChevronRight className="h-3 w-3" />
            </Link>
          </div>
        </aside>
      </div>

      {selectedLesson && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="animate-pop max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-t-[28px] bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label">{selectedLesson.unit}</p>
                <h3 className="font-display mt-1 text-xl font-extrabold text-ink">{selectedLesson.title}</h3>
              </div>
              <button
                onClick={() => setSelectedLesson(null)}
                className="rounded-xl p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                aria-label="Tutup materi"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-surface-2/50 p-4">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-muted">Ringkasan cepat</p>
              <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-ink">
                {subject.name} mempelajari pola dan hubungan di sekitar kita. Berikut tiga poin inti untuk unit ini.
              </p>
              <ul className="mt-3 space-y-2">
                {points.map((point, index) => (
                  <li key={point} className="flex items-start gap-2">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-brand/15 text-[9px] font-extrabold text-brand">
                      {index + 1}
                    </span>
                    <span className="text-[11.5px] font-medium leading-relaxed text-ink/80">{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-3 flex items-start gap-2 rounded-xl bg-sun/10 px-3 py-2.5">
              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#a67c00] dark:text-sun" />
              <p className="text-[11px] font-semibold leading-relaxed text-muted">
                Tips: setelah membaca, langsung kerjakan 3 soal. Umpan balik instan lebih membantu daripada
                membaca ulang berkali-kali.
              </p>
            </div>

            <div className="mt-4 flex gap-2">
              <button onClick={() => void markDone()} disabled={saving} className="btn-primary flex-1 px-4 py-3 text-xs disabled:opacity-60">
                <Check className="h-3.5 w-3.5" /> Tandai selesai
              </button>
              <Link href={`/practice/${subject.slug}`} className="btn-ghost flex-1 px-4 py-3 text-xs">
                <Play className="h-3.5 w-3.5" /> Latihan
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
