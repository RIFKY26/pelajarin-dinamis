"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  Lightbulb,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  TrendingUp,
  Trophy,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import { SubjectIcon } from "@/components/subject-icon";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/api-client";
import type { AnswerFeedback, PracticeSubmitResult, PublicQuestion } from "@/lib/types";
import { ANSWER_XP, DIFFICULTY_META, type Difficulty } from "@/lib/gamification";

type Phase = "intro" | "quiz" | "result";
type AnswerRecord = {
  difficulty: Difficulty;
  correct: boolean;
  selected: number;
  correctIndex: number;
  explanation: string;
  question: PublicQuestion;
};

export default function PracticePage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug ?? "";
  const { xp, streak, notify, settings, subjects, refresh } = useApp();
  const subject = subjects.find((item) => item.slug === slug);

  const [questions, setQuestions] = useState<PublicQuestion[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<AnswerFeedback | null>(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [answers, setAnswers] = useState<AnswerRecord[]>([]);
  const [result, setResult] = useState<PracticeSubmitResult | null>(null);
  const [showReview, setShowReview] = useState(false);

  const loadQuestions = () => {
    setQuestions(null);
    setLoadError(null);
    api<{ questions: PublicQuestion[] }>(`/api/practice/${encodeURIComponent(slug)}`)
      .then((data) => setQuestions(data.questions))
      .catch((caught: unknown) => setLoadError(caught instanceof Error ? caught.message : "Soal belum bisa dimuat."));
  };

  useEffect(loadQuestions, [slug]);

  const revealed = feedback !== null;

  if (!subject || loadError || (questions && questions.length === 0)) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-display text-xl font-extrabold text-ink">Latihan belum tersedia</p>
        <p className="mt-1 text-xs font-medium text-muted">{loadError ?? "Mapel ini belum punya bank soal."}</p>
        <div className="mt-4 flex gap-2">
          {loadError && (
            <button onClick={loadQuestions} className="btn-ghost px-4 py-2.5 text-xs">
              Coba lagi
            </button>
          )}
          <Link href="/subjects" className="btn-primary px-4 py-2.5 text-xs">
            Pilih mapel lain
          </Link>
        </div>
      </div>
    );
  }

  if (!questions) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="status">
        <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
        <p className="mt-3 text-sm font-extrabold text-ink">Menyiapkan soal…</p>
      </div>
    );
  }

  const current = questions[index];
  const total = questions.length;
  const difficulty = subject.currentDifficulty;
  const maxXp = 5 + questions.reduce((sum, question) => sum + ANSWER_XP.Latihan[question.difficulty], 0);

  const counts = questions.reduce(
    (acc, question) => {
      acc[question.difficulty] += 1;
      return acc;
    },
    { Easy: 0, Medium: 0, Hard: 0 } as Record<Difficulty, number>
  );

  const start = () => {
    setPhase("quiz");
    setIndex(0);
    setSelected(null);
    setFeedback(null);
    setAnswers([]);
    setResult(null);
    setShowReview(false);
  };

  // Umpan balik instan per soal berasal dari server; kunci jawaban tidak pernah ada di klien sebelum dijawab.
  const choose = async (optionIndex: number) => {
    if (revealed || checking) return;
    setSelected(optionIndex);
    setChecking(true);
    try {
      const check = await api<AnswerFeedback>(`/api/practice/${encodeURIComponent(slug)}/check`, {
        body: { questionId: current.id, selected: optionIndex },
      });
      setFeedback(check);
      setAnswers((currentAnswers) => [
        ...currentAnswers,
        {
          difficulty: current.difficulty,
          correct: check.correct,
          selected: optionIndex,
          correctIndex: check.correctIndex,
          explanation: check.explanation,
          question: current,
        },
      ]);
    } catch (caught) {
      setSelected(null);
      notify(caught instanceof Error ? caught.message : "Jawaban belum terkirim. Coba lagi.", "warning");
    } finally {
      setChecking(false);
    }
  };

  const next = async () => {
    if (index < total - 1) {
      setIndex((value) => value + 1);
      setSelected(null);
      setFeedback(null);
      return;
    }
    if (submitting) return;
    setSubmitting(true);
    try {
      // Hanya pilihan jawaban yang dikirim. Skor, XP, level, dan streak dihitung server dalam satu transaksi.
      const response = await api<PracticeSubmitResult>(`/api/practice/${encodeURIComponent(slug)}/submit`, {
        body: {
          activityType: "Latihan",
          minutes: 8,
          answers: answers.map((answer) => ({ questionId: answer.question.id, selected: answer.selected })),
        },
      });
      setResult(response);
      setPhase("result");
      await refresh();
      const badgeNote = response.newBadges.length ? ` Badge baru: ${response.newBadges.map((b) => b.name).join(", ")}.` : "";
      notify(
        response.levelAfter > response.levelBefore
          ? `Level naik ke ${response.levelAfter}! +${response.xp.total} XP.${badgeNote}`
          : `Latihan selesai. +${response.xp.total} XP masuk ke ${subject.name}.${badgeNote}`,
        "success"
      );
    } catch (caught) {
      notify(caught instanceof Error ? caught.message : "Hasil belum tersimpan. Coba kirim lagi.", "warning");
    } finally {
      setSubmitting(false);
    }
  };

  if (phase === "intro") {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <Link href={`/subjects/${slug}`} className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-muted hover:text-ink">
          <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke {subject.name}
        </Link>

        <section className="panel relative overflow-hidden p-6 sm:p-8">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl"
            style={{ background: `color-mix(in srgb, ${subject.color} 22%, transparent)` }}
          />
          <div className="relative">
            <div className="flex flex-wrap items-center gap-2">
              <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                <Play className="h-3 w-3" fill="currentColor" /> Latihan · {total} soal
              </span>
              <span
                className="chip"
                style={{ background: DIFFICULTY_META[difficulty].soft, color: DIFFICULTY_META[difficulty].color }}
              >
                <Target className="h-3 w-3" /> {difficulty}
              </span>
              <span className="chip bg-surface-2 text-muted">
                <Clock className="h-3 w-3" /> ±8 menit
              </span>
            </div>

            <div className="mt-5 flex items-start gap-4">
              <span
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px]"
                style={{
                  background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                  color: subject.color,
                }}
              >
                <SubjectIcon name={subject.icon} className="h-8 w-8" />
              </span>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">{subject.name}</p>
                <h2 className="font-display mt-1 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
                  Latihan Fungsi & Persamaan
                </h2>
                <p className="mt-1 max-w-lg text-[13px] font-medium leading-relaxed text-muted">
                  Soal tersusun dari yang paling ringan ke paling menantang. Ada umpan balik dan penjelasan di setiap
                  jawaban.
                </p>
              </div>
            </div>

            <div className="mt-6 grid gap-2 sm:grid-cols-3">
              {(["Easy", "Medium", "Hard"] as const).map((item) => {
                const meta = DIFFICULTY_META[item];
                return (
                  <div key={item} className="rounded-2xl border border-line bg-surface-2/50 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-ink">{item}</span>
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[9px] font-extrabold"
                        style={{ background: meta.soft, color: meta.color }}
                      >
                        {counts[item]} soal
                      </span>
                    </div>
                    <p className="mt-1 text-[9px] font-semibold leading-tight text-muted">{meta.guide}</p>
                    <p className="mt-1.5 text-[9px] font-bold text-muted">
                      +{ANSWER_XP.Latihan[item]} XP per jawaban benar
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <button onClick={start} className="btn-primary px-6 py-3.5 text-sm">
                <Play className="h-4 w-4" fill="currentColor" /> Mulai latihan
              </button>
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
                <Zap className="h-3.5 w-3.5 text-sun" fill="currentColor" /> s.d. +{maxXp} XP
              </span>
              <span className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
                <Flame className="h-3.5 w-3.5 text-coral" /> streak {streak} hari
              </span>
            </div>
          </div>
        </section>

        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Target, title: "Satu soal satu waktu", copy: "Tidak ada timer yang menekan. Fokus ke pemahaman." },
            { icon: Lightbulb, title: "Umpan balik instan", copy: "Benar atau salah, kamu langsung dapat penjelasan singkat." },
            { icon: TrendingUp, title: "Tantangan menyesuaikan", copy: "5 soal terakhir menentukan naik, tetap, atau turun." },
          ].map((item) => (
            <div key={item.title} className="panel p-4">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-brand">
                <item.icon className="h-4 w-4" />
              </span>
              <p className="mt-2.5 text-xs font-extrabold text-ink">{item.title}</p>
              <p className="mt-1 text-[10.5px] font-medium leading-relaxed text-muted">{item.copy}</p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (phase === "result" && result) {
    const { evaluation, score } = result;
    const breakdown = {
      accuracy: result.accuracy,
      correctCount: result.correctCount,
      completion: result.xp.completion,
      answerXp: result.xp.answer,
      total: result.xp.total,
      perDifficulty: result.xp.perDifficulty,
    };
    const levelUp = result.levelAfter > result.levelBefore;
    const subjectLevelUp = result.subjectLevelAfter > result.subjectLevelBefore;
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <section className="panel relative overflow-hidden p-6 text-center sm:p-8">
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {Array.from({ length: 18 }).map((_, i) => (
              <span
                key={i}
                className="confetti-piece"
                style={{
                  left: `${6 + (i * 5.2) % 90}%`,
                  top: `${-10 + (i % 4) * 12}%`,
                  background: ["#6d5dfc", "#c8f169", "#ff7a59", "#57c4ff", "#ffc94d", "#ff77a8"][i % 6],
                  animationDelay: `${(i % 6) * 0.08}s`,
                }}
              />
            ))}
          </div>

          <div className="relative">
            <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
              <CheckCircle2 className="h-3.5 w-3.5" /> Latihan selesai
            </span>
            <h2 className="font-display mt-3 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
              {breakdown.accuracy >= 80
                ? "Keren, kamu makin paham!"
                : breakdown.accuracy >= 50
                  ? "Bagus, terus latih polanya."
                  : "Tidak apa-apa, fondasi dulu."}
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[13px] font-medium leading-relaxed text-muted">
              {evaluation.reason} XP dan progres sudah disimpan. Nilai akademik dihitung terpisah, ya.
            </p>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Akurasi</p>
                <p className="font-display mt-1 text-2xl font-extrabold text-ink">{breakdown.accuracy}%</p>
                <p className="text-[9px] font-semibold text-muted">{breakdown.correctCount} dari {answers.length} benar</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">XP didapat</p>
                <p className="font-display mt-1 text-2xl font-extrabold text-brand">+{breakdown.total}</p>
                <p className="text-[9px] font-semibold text-muted">{breakdown.completion} penyelesaian + {breakdown.answerXp} jawaban</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Nilai aktivitas</p>
                <p className="font-display mt-1 text-2xl font-extrabold text-ink">{score}</p>
                <p className="text-[9px] font-semibold text-muted">berbobot kesulitan, maks 100</p>
              </div>
              <div className="rounded-2xl border border-line bg-surface-2/50 p-3">
                <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Level global</p>
                <p className="font-display mt-1 text-2xl font-extrabold text-ink">
                  {result.levelAfter}
                  {levelUp && <span className="ml-1 text-xs font-extrabold text-[#1d7a58] dark:text-mint">naik!</span>}
                </p>
                <p className="text-[9px] font-semibold text-muted">
                  {subjectLevelUp
                    ? `Level ${subject.name} naik ke ${result.subjectLevelAfter}`
                    : `dari level ${result.levelBefore}`}
                </p>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-3 lg:grid-cols-[1.2fr_1fr]">
          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Rincian XP</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Dihitung sesuai aturan</h3>
              </div>
              <Zap className="h-5 w-5 text-sun" fill="currentColor" />
            </div>
            <div className="mt-3 divide-y divide-line">
              <div className="flex items-center justify-between py-2 text-[11px] font-bold">
                <span className="text-muted">Penyelesaian latihan</span>
                <span className="text-ink">+{breakdown.completion} XP</span>
              </div>
              {(["Easy", "Medium", "Hard"] as const).map((item) => {
                const bucket = breakdown.perDifficulty[item];
                if (!bucket.total) return null;
                return (
                  <div key={item} className="flex items-center justify-between py-2 text-[11px] font-bold">
                    <span className="flex items-center gap-2 text-muted">
                      <span
                        className="rounded-md px-1.5 py-0.5 text-[9px] font-extrabold"
                        style={{ background: DIFFICULTY_META[item].soft, color: DIFFICULTY_META[item].color }}
                      >
                        {item}
                      </span>
                      {bucket.correct}/{bucket.total} benar
                    </span>
                    <span className="text-ink">+{bucket.xp} XP</span>
                  </div>
                );
              })}
              <div className="flex items-center justify-between py-2.5">
                <span className="text-xs font-extrabold text-ink">Total</span>
                <span className="font-display text-lg font-extrabold text-brand">+{breakdown.total} XP</span>
              </div>
            </div>
            <p className="mt-2 text-[10px] font-semibold leading-relaxed text-muted">
              XP jawaban hanya diberikan untuk jawaban benar. XP tidak memengaruhi nilai akademik.
            </p>
          </section>

          <section className="panel p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Kesulitan berikutnya</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">
                  {evaluation.action === "naik" ? "Naik tingkat" : evaluation.action === "turun" ? "Turun dulu" : "Tetap di sini"}
                </h3>
              </div>
              <span
                className="flex h-10 w-10 items-center justify-center rounded-2xl"
                style={{
                  background: DIFFICULTY_META[evaluation.next].soft,
                  color: DIFFICULTY_META[evaluation.next].color,
                }}
              >
                <TrendingUp className="h-5 w-5" />
              </span>
            </div>
            <p className="mt-2 text-[11.5px] font-semibold leading-relaxed text-muted">{evaluation.reason}</p>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
              <Target className="h-4 w-4 text-brand" />
              <p className="text-[10px] font-bold text-muted">
                Soal berikutnya akan berlabel{" "}
                <span
                  className="rounded-md px-1.5 py-0.5 font-extrabold"
                  style={{ background: DIFFICULTY_META[evaluation.next].soft, color: DIFFICULTY_META[evaluation.next].color }}
                >
                  {evaluation.next}
                </span>
              </p>
            </div>
            <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
              <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sun" />
              <p className="text-[10px] font-semibold leading-relaxed text-muted">
                {breakdown.accuracy >= 80
                  ? "Coba topik berikutnya atau mode eksplorasi untuk materi yang lebih lengkap."
                  : "Ulangi materi singkat lalu coba 3 soal remedial. Tidak perlu buru-buru."}
              </p>
            </div>
          </section>
        </div>

        <section className="panel p-5">
          <button
            onClick={() => setShowReview((value) => !value)}
            className="flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={showReview}
          >
            <div>
              <p className="label">Tinjau jawaban</p>
              <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">
                {showReview ? "Sembunyikan pembahasan" : "Lihat pembahasan tiap soal"}
              </h3>
            </div>
            {showReview ? <ChevronUp className="h-4 w-4 text-muted" /> : <ChevronDown className="h-4 w-4 text-muted" />}
          </button>
          {showReview && (
            <div className="mt-3 space-y-2">
              {answers.map((answer, answerIndex) => (
                <div key={answer.question.id} className="rounded-2xl border border-line bg-surface-2/40 p-3">
                  <div className="flex items-start gap-2">
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${
                        answer.correct ? "bg-mint/20 text-[#1d7a58] dark:text-mint" : "bg-coral/15 text-coral"
                      }`}
                    >
                      {answer.correct ? <Check className="h-3 w-3" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11.5px] font-bold leading-snug text-ink">
                        {answerIndex + 1}. {answer.question.prompt}
                      </p>
                      <p className="mt-1 text-[10px] font-semibold text-muted">
                        Jawabanmu: {answer.question.options[answer.selected]} · Kunci:{" "}
                        {answer.question.options[answer.correctIndex]}
                      </p>
                      <p className="mt-1 text-[10.5px] font-medium leading-relaxed text-muted">
                        {answer.explanation}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="flex flex-wrap items-center gap-2">
          <button onClick={start} className="btn-primary px-5 py-3 text-sm">
            <RotateCcw className="h-4 w-4" /> Ulangi latihan
          </button>
          <Link href={`/subjects/${slug}`} className="btn-ghost px-5 py-3 text-sm">
            <BookOpen className="h-4 w-4" /> Kembali ke mapel
          </Link>
          <Link href="/dashboard" className="btn-ghost px-5 py-3 text-sm">
            Beranda <ArrowRight className="h-4 w-4" />
          </Link>
          <span className="ml-auto text-[10px] font-semibold text-muted">
            Percobaan ulang tidak memberi XP ganda untuk soal yang sama.
          </span>
        </div>
      </div>
    );
  }

  const meta = DIFFICULTY_META[current.difficulty];
  const isCorrect = feedback?.correct ?? false;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between gap-3">
        <Link
          href={`/subjects/${slug}`}
          className="inline-flex items-center gap-1.5 rounded-xl px-1 py-1 text-[11px] font-extrabold text-muted hover:text-ink"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Keluar
        </Link>
        <div className="flex items-center gap-2">
          <span className="chip bg-surface-2 text-muted">
            <Target className="h-3 w-3" /> {settings.homeMode === "fokus" ? "Mode fokus" : "Latihan"}
          </span>
          <span className="chip bg-surface-2 text-muted">
            <Zap className="h-3 w-3 text-sun" fill="currentColor" /> {xp.toLocaleString("id-ID")} XP
          </span>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-3">
        <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-sky transition-all duration-500"
            style={{ width: `${((index + (revealed ? 1 : 0)) / total) * 100}%` }}
          />
        </div>
        <span className="text-[11px] font-extrabold text-muted">
          {index + 1}/{total}
        </span>
      </div>

      <section className="panel mt-3 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-2/40 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2">
            <span
              className="flex h-8 w-8 items-center justify-center rounded-xl"
              style={{
                background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                color: subject.color,
              }}
            >
              <SubjectIcon name={subject.icon} className="h-4 w-4" />
            </span>
            <div className="leading-tight">
              <p className="text-[10px] font-extrabold text-ink">{subject.name}</p>
              <p className="text-[9px] font-semibold text-muted">{current.topic}</p>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <span
              className="rounded-lg px-2 py-1 text-[9px] font-extrabold"
              style={{ background: meta.soft, color: meta.color }}
            >
              {current.difficulty}
            </span>
            <span className="rounded-lg bg-surface px-2 py-1 text-[9px] font-extrabold text-muted ring-1 ring-line">
              {current.type === "tf" ? "Benar/Salah" : "Pilihan ganda"}
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-muted">
            Soal {index + 1} dari {total}
          </p>
          <h2 className="font-display mt-1.5 text-xl font-extrabold leading-snug text-ink sm:text-2xl">
            {current.prompt}
          </h2>

          <div className="mt-5 grid gap-2">
            {current.options.map((option, optionIndex) => {
              const isPicked = selected === optionIndex;
              const isAnswer = revealed && optionIndex === feedback?.correctIndex;
              let stateClass = "border-line bg-surface hover:border-brand/50 hover:bg-brand-soft/30 dark:hover:bg-brand/10";
              if (revealed) {
                if (isAnswer) {
                  stateClass = "border-mint bg-mint/10";
                } else if (isPicked) {
                  stateClass = "border-coral bg-coral/10";
                } else {
                  stateClass = "border-line bg-surface opacity-60";
                }
              }
              return (
                <button
                  key={option}
                  onClick={() => void choose(optionIndex)}
                  disabled={revealed || checking}
                  className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left transition ${stateClass}`}
                >
                  <span
                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-extrabold ${
                      revealed && isAnswer
                        ? "bg-mint text-white"
                        : revealed && isPicked
                          ? "bg-coral text-white"
                          : "bg-surface-2 text-muted"
                    }`}
                  >
                    {revealed && isAnswer ? (
                      <Check className="h-4 w-4" strokeWidth={3} />
                    ) : revealed && isPicked ? (
                      <X className="h-4 w-4" strokeWidth={3} />
                    ) : (
                      String.fromCharCode(65 + optionIndex)
                    )}
                  </span>
                  <span className="text-[13px] font-bold text-ink">{option}</span>
                </button>
              );
            })}
          </div>

          {revealed && (
            <div
              className={`animate-rise mt-4 rounded-2xl border p-4 ${
                isCorrect
                  ? "border-mint/40 bg-mint/[0.07]"
                  : "border-coral/30 bg-coral/[0.06]"
              }`}
            >
              <div className="flex items-center gap-2">
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                    isCorrect ? "bg-mint/20 text-[#1d7a58] dark:text-mint" : "bg-coral/15 text-coral"
                  }`}
                >
                  {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                </span>
                <div>
                  <p className={`text-sm font-extrabold ${isCorrect ? "text-[#1d7a58] dark:text-mint" : "text-coral"}`}>
                    {isCorrect ? "Tepat!" : "Belum tepat"}
                  </p>
                  <p className="text-[10px] font-bold text-muted">
                    {isCorrect
                      ? `+${ANSWER_XP.Latihan[current.difficulty]} XP dari soal ini`
                      : "Jawaban salah tidak mengurangi XP yang sudah ada"}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 text-[12px] font-medium leading-relaxed text-ink/80">{feedback?.explanation}</p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-line bg-surface-2/40 px-4 py-3 sm:px-5">
          <div className="flex items-center gap-1">
            {questions.map((question, dotIndex) => {
              const record = answers[dotIndex];
              return (
                <span
                  key={question.id}
                  className={`h-2 rounded-full transition-all ${
                    record
                      ? record.correct
                        ? "w-5 bg-mint"
                        : "w-5 bg-coral"
                      : dotIndex === index
                        ? "w-5 bg-brand"
                        : "w-2 bg-line"
                  }`}
                />
              );
            })}
          </div>
          {revealed ? (
            <button onClick={() => void next()} disabled={submitting} className="btn-primary px-5 py-3 text-sm disabled:opacity-60">
              {submitting ? "Menyimpan…" : index < total - 1 ? "Soal berikutnya" : "Lihat hasil"}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <span className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
              <Lightbulb className="h-3.5 w-3.5 text-sun" /> {checking ? "Memeriksa jawaban…" : "Pilih satu jawaban"}
            </span>
          )}
        </div>
      </section>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface px-4 py-2.5">
        <p className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
          <Trophy className="h-3.5 w-3.5 text-sun" /> Kesulitan dievaluasi dari 5 soal terakhir.
        </p>
        <p className="flex items-center gap-1.5 text-[10px] font-bold text-muted">
          <Sparkles className="h-3.5 w-3.5 text-brand" /> Umpan balik langsung, tanpa menunggu.
        </p>
      </div>
    </div>
  );
}
