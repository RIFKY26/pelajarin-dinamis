"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Flame,
  GraduationCap,
  HeartHandshake,
  Info,
  KeyRound,
  Link2,
  MessageCircle,
  Minus,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
  UserPlus,
  X,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/api-client";
import type { ParentOverview, ParentSubject } from "@/lib/types";

function LinkForm({ onLinked, onCancel }: { onLinked: () => Promise<void>; onCancel?: () => void }) {
  const { notify } = useApp();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const normalized = code.trim().toUpperCase();
    if (normalized.length < 6) {
      setError(normalized ? "Kode terlalu pendek. Periksa kembali kode dari anak." : "Masukkan kode tautan dari akun anak.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await api("/api/parent/link-student", { body: { code: normalized } });
      await onLinked();
      setCode("");
      notify("Anak berhasil ditautkan. Datanya langsung tersedia di dashboard ini.", "success");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Penautan gagal. Coba lagi.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <form onSubmit={(event) => void submit(event)} className="space-y-3">
      <label htmlFor="link-code" className="label">Kode tautan dari akun anak</label>
      <input
        id="link-code"
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setError("");
        }}
        placeholder="Contoh: RAKA-2X7K"
        className="w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-extrabold uppercase text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
      />
      {error && <p role="alert" className="text-[11px] font-bold text-coral">{error}</p>}
      <div className="flex gap-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost flex-1 px-4 py-2.5 text-xs">Batal</button>
        )}
        <button type="submit" disabled={busy} className="btn-primary flex-1 px-4 py-2.5 text-xs disabled:opacity-60">
          {busy ? "Memproses…" : "Tautkan"}
        </button>
      </div>
    </form>
  );
}

function statusTone(status: ParentSubject["status"]) {
  if (status === "Aman") return "bg-mint/15 text-[#1d7a58] dark:text-mint";
  if (status === "Perlu perhatian") return "bg-coral/15 text-coral";
  return "bg-surface-2 text-muted";
}

function Trend({ value }: { value: number }) {
  if (value > 0) return <TrendingUp className="h-3 w-3 text-[#1d7a58] dark:text-mint" />;
  if (value < 0) return <TrendingDown className="h-3 w-3 text-coral" />;
  return <Minus className="h-3 w-3 text-muted" />;
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  if (data.length < 2) return <div className="h-8" aria-hidden="true" />;
  const min = Math.min(...data) - 4;
  const max = Math.max(...data) + 4;
  const points = data
    .map((value, index) => {
      const x = (index / (data.length - 1)) * 100;
      const y = 30 - ((value - min) / (max - min)) * 28;
      return `${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox="0 0 100 32" className="h-8 w-full" preserveAspectRatio="none" aria-hidden="true">
      <polyline points={points} fill="none" stroke={color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export default function ParentPage() {
  const [overview, setOverview] = useState<ParentOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setOverview(await api<ParentOverview>("/api/parent/overview"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Data anak belum bisa dimuat.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="alert">
        <p className="text-sm font-extrabold text-ink">Data anak belum bisa dimuat</p>
        <p className="mt-1 max-w-sm text-xs font-medium text-muted">{error}</p>
        <button onClick={() => void load()} className="btn-primary mt-4 px-4 py-2.5 text-xs">Coba lagi</button>
      </div>
    );
  }
  if (!overview) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="status">
        <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
        <p className="mt-3 text-sm font-extrabold text-ink">Memuat ringkasan anak…</p>
      </div>
    );
  }
  if (!overview.children.length) {
    return (
      <div className="panel mx-auto max-w-md p-6">
        <p className="font-display text-xl font-extrabold text-ink">Halo, {overview.parentName}.</p>
        <p className="mt-1 mb-4 text-xs font-medium text-muted">
          Belum ada anak yang tertaut. Minta anak membuka halaman Kelas di akunnya, lalu masukkan kode tautan di sini.
        </p>
        <LinkForm onLinked={load} />
      </div>
    );
  }
  return <ParentView overview={overview} reload={load} />;
}

function ParentView({ overview, reload }: { overview: ParentOverview; reload: () => Promise<void> }) {
  const { notify } = useApp();
  const PARENT_CHILDREN = overview.children;
  const [childId, setChildId] = useState(PARENT_CHILDREN[0].id);
  const [linking, setLinking] = useState(false);

  const child = PARENT_CHILDREN.find((item) => item.id === childId) ?? PARENT_CHILDREN[0];
  const scored = child.subjects.filter((subject) => subject.score !== null);
  const best = scored.reduce<ParentSubject | null>((top, subject) => (!top || (subject.score ?? 0) > (top.score ?? 0) ? subject : top), null);
  const weakest = scored.reduce<ParentSubject | null>((low, subject) => (!low || (subject.score ?? 0) < (low.score ?? 0) ? subject : low), null);
  const totalComponents = child.subjects.reduce(
    (acc, subject) => ({
      latihan: acc.latihan + (subject.components.latihan ?? 0),
      kuis: acc.kuis + (subject.components.kuis ?? 0),
      ujian: acc.ujian + (subject.components.ujian ?? 0),
    }),
    { latihan: 0, kuis: 0, ujian: 0 }
  );
  const componentCount = {
    latihan: child.subjects.filter((subject) => subject.components.latihan !== null).length,
    kuis: child.subjects.filter((subject) => subject.components.kuis !== null).length,
    ujian: child.subjects.filter((subject) => subject.components.ujian !== null).length,
  };

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[30px] border border-line bg-surface p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
        <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full bg-rose/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="chip bg-rose/15 text-[#b02e5a] dark:text-rose">
              <HeartHandshake className="h-3.5 w-3.5" /> Dashboard Orang Tua
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              Halo, {overview.parentName}.
            </h2>
            <p className="mt-1.5 max-w-lg text-[13px] font-medium leading-relaxed text-muted">
              Ringkasan belajar {child.name.split(" ")[0]} tanpa perlu bertanya setiap hari. Fokus pada progres dan
              kebiasaan, bukan sekadar angka.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setLinking(true)} className="btn-ghost px-4 py-3 text-xs">
              <UserPlus className="h-4 w-4" /> Tautkan anak
            </button>
            <button
              onClick={() => notify("Fitur ini belum tersedia.", "info")}
              className="btn-primary px-4 py-3 text-xs"
            >
              <Download className="h-4 w-4" /> Unduh laporan
            </button>
          </div>
        </div>

        <div className="relative mt-5 flex flex-wrap items-center gap-2">
          <span className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Pilih anak</span>
          {PARENT_CHILDREN.map((item) => (
            <button
              key={item.id}
              onClick={() => setChildId(item.id)}
              className={`flex items-center gap-2 rounded-2xl border-2 px-3 py-1.5 text-[11px] font-extrabold transition ${
                childId === item.id
                  ? "border-brand bg-brand text-white"
                  : "border-line bg-surface text-muted hover:text-ink"
              }`}
              aria-pressed={childId === item.id}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-lg text-[8px] ${
                  childId === item.id ? "bg-white/20 text-white" : "bg-surface-2 text-ink"
                }`}
              >
                {item.initials}
              </span>
              {item.name.split(" ")[0]}
            </button>
          ))}
        </div>
      </section>

      <section id="anak" className="panel scroll-mt-24 p-4 sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-[22px] bg-gradient-to-br from-brand to-grape text-xl font-extrabold text-white shadow-md">
              {child.initials}
              <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-surface ring-4 ring-surface">
                <CheckCircle2 className="h-4 w-4 text-[#1d7a58] dark:text-mint" />
              </span>
            </span>
            <div>
              <h3 className="font-display text-xl font-extrabold leading-tight text-ink">{child.name}</h3>
              <p className="flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-muted">
                <GraduationCap className="h-3 w-3" /> {child.grade}
                <span aria-hidden>·</span>
                {child.school}
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">Tertaut</span>
                <span className="flex items-center gap-1 text-[9.5px] font-bold text-muted">
                  <Clock className="h-2.5 w-2.5" /> {child.minutesWeek} menit pekan ini
                </span>
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:w-[330px]">
            {[
              { label: "Rata-rata", value: child.avg === null ? "—" : child.avg.toFixed(1), icon: BarChart3 },
              { label: "Streak", value: `${child.streak} hari`, icon: Flame },
              { label: "Mapel", value: `${child.subjects.length}`, icon: BookOpen },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/60 p-2.5 text-center">
                <stat.icon className="mx-auto h-3.5 w-3.5 text-brand" />
                <p className="mt-1 text-sm font-extrabold text-ink">{stat.value}</p>
                <p className="text-[8px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          <div className="rounded-2xl bg-mint/[0.08] px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Paling kuat</p>
            <p className="text-[11px] font-extrabold text-ink">
              {best ? `${best.name} · ${best.score?.toFixed(1)}` : "Belum ada nilai"}
            </p>
            <p className="text-[9px] font-semibold text-muted">
              {best ? best.strong.join(", ") : "Terus berlatih untuk melihat kekuatan."}
            </p>
          </div>
          <div className="rounded-2xl bg-sun/[0.1] px-3 py-2.5">
            <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Perlu dukungan</p>
            <p className="text-[11px] font-extrabold text-ink">
              {weakest ? `${weakest.name} · ${weakest.score?.toFixed(1)}` : "Belum ada nilai"}
            </p>
            <p className="text-[9px] font-semibold text-muted">{weakest ? weakest.weak.join(", ") : "Belum ada topik lemah."}</p>
          </div>
        </div>
      </section>

      <div className="flex items-start gap-2.5 rounded-2xl border border-brand/20 bg-brand-soft/50 px-4 py-3 dark:border-brand/25 dark:bg-brand/10">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
        <p className="text-[10.5px] font-semibold leading-relaxed text-ink/80 dark:text-ink">
          <span className="font-extrabold text-brand-deep dark:text-grape">Cara membaca nilai: </span>
          Nilai akademik dihitung dari komponen latihan, kuis, dan ujian sesuai bobot guru. XP, level, dan liga adalah
          motivasi terpisah dan tidak memengaruhi nilai. Nilai kosong berarti komponen belum dinilai.
        </p>
      </div>

      <section id="mapel" className="scroll-mt-24">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="label">Mata pelajaran</p>
            <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Progres {child.name.split(" ")[0]} per mapel</h3>
          </div>
          <span className="chip bg-surface-2 text-muted">
            <CalendarDays className="h-3 w-3" /> Semester ini
          </span>
        </div>
        <div className="grid gap-3 lg:grid-cols-3">
          {child.subjects.map((subject) => {
            const trend = subject.trend.length >= 2 ? subject.trend[subject.trend.length - 1] - subject.trend[subject.trend.length - 2] : 0;
            return (
              <div key={subject.name} className="panel flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ background: `color-mix(in srgb, ${subject.color} 14%, transparent)`, color: subject.color }}
                    >
                      <BookOpen className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-xs font-extrabold text-ink">{subject.name}</p>
                      <p className="text-[9px] font-semibold text-muted">{subject.teacher}</p>
                    </div>
                  </div>
                  <span className={`chip ${statusTone(subject.status)}`}>{subject.status}</span>
                </div>

                <div className="mt-3 flex items-end justify-between">
                  <div>
                    <p className="font-display text-3xl font-extrabold leading-none text-ink">
                      {subject.score === null ? "—" : subject.score.toFixed(1)}
                    </p>
                    <p className="mt-0.5 text-[9px] font-bold text-muted">
                      {subject.score === null ? "Belum ada nilai akhir" : "Nilai akhir sementara"}
                    </p>
                  </div>
                  <div className="w-[90px]">
                    <Sparkline data={subject.trend} color={subject.color} />
                    <p className="flex items-center justify-end gap-1 text-[8.5px] font-bold text-muted">
                      <Trend value={trend} /> tren {subject.trend.length} sesi
                    </p>
                  </div>
                </div>

                <div className="mt-3 space-y-1.5">
                  {(
                    [
                      ["Latihan", subject.components.latihan, subject.weights.latihan],
                      ["Kuis", subject.components.kuis, subject.weights.kuis],
                      ["Ujian", subject.components.ujian, subject.weights.ujian],
                    ] as const
                  ).map(([label, value, weight]) => (
                    <div key={label} className="flex items-center gap-2">
                      <span className="w-10 text-[8.5px] font-bold text-muted">{label}</span>
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                        <div
                          className="h-full rounded-full"
                          style={{ width: `${value ?? 0}%`, background: value === null ? "var(--line)" : subject.color }}
                        />
                      </div>
                      <span className="w-7 text-right text-[8.5px] font-extrabold text-ink">{value ?? "—"}</span>
                      <span className="w-8 text-right text-[8px] font-bold text-muted">{weight}%</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1">
                  {subject.weak.map((topic) => (
                    <span key={topic} className="rounded-md bg-coral/10 px-1.5 py-0.5 text-[8px] font-extrabold text-coral">
                      {topic}
                    </span>
                  ))}
                  {subject.strong.map((topic) => (
                    <span key={topic} className="rounded-md bg-mint/15 px-1.5 py-0.5 text-[8px] font-extrabold text-[#1d7a58] dark:text-mint">
                      {topic}
                    </span>
                  ))}
                </div>

                <div className="mt-auto flex items-center justify-between border-t border-line pt-2.5">
                  <span className="text-[8.5px] font-semibold text-muted">{subject.lastActivity}</span>
                  <button
                    onClick={() => notify("Fitur ini belum tersedia.", "info")}
                    className="flex items-center gap-0.5 text-[9px] font-extrabold text-brand hover:underline"
                  >
                    Detail <ChevronRight className="h-2.5 w-2.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
        <section id="laporan" className="panel scroll-mt-24 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Laporan ringkas</p>
              <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Minggu ini</h3>
            </div>
            <button
              onClick={() => notify("Fitur ini belum tersedia.", "info")}
              className="flex items-center gap-1 rounded-xl bg-surface-2 px-2.5 py-1.5 text-[9px] font-extrabold text-ink hover:bg-brand-soft dark:hover:bg-brand/15"
            >
              <Download className="h-3 w-3" /> Kirim
            </button>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              { label: "Waktu belajar", value: `${child.minutesWeek} mnt` },
              { label: "Hari aktif", value: `${Math.max(1, Math.round(child.minutesWeek / 28))}/7` },
              { label: "Topik lemah", value: `${child.weakTopics.length}` },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-surface-2/60 px-2 py-2 text-center">
                <p className="text-sm font-extrabold text-ink">{stat.value}</p>
                <p className="text-[8px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
              </div>
            ))}
          </div>

          <div className="mt-3 space-y-1.5">
            <p className="text-[9px] font-extrabold uppercase tracking-wide text-muted">Rata-rata komponen</p>
            {(
              [
                ["Latihan", totalComponents.latihan, componentCount.latihan],
                ["Kuis", totalComponents.kuis, componentCount.kuis],
                ["Ujian", totalComponents.ujian, componentCount.ujian],
              ] as const
            ).map(([label, total, count]) => {
              const value = count ? Math.round(total / count) : 0;
              return (
                <div key={label} className="flex items-center gap-2">
                  <span className="w-12 text-[9px] font-bold text-muted">{label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                    <div className="h-full rounded-full bg-gradient-to-r from-brand to-sky" style={{ width: `${value}%` }} />
                  </div>
                  <span className="w-7 text-right text-[9px] font-extrabold text-ink">{count ? value : "—"}</span>
                </div>
              );
            })}
          </div>

          <div className="mt-3 rounded-xl border border-line bg-surface-2/40 px-3 py-2.5">
            <p className="flex items-start gap-1.5 text-[9.5px] font-semibold leading-relaxed text-muted">
              <Sparkles className="mt-0.5 h-3 w-3 shrink-0 text-sun" />
              Ringkasan ini menyoroti kebiasaan belajar, bukan hanya nilai. Apresiasi konsistensi {child.name.split(" ")[0]} —
              streak {child.streak} hari adalah pencapaian yang baik.
            </p>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <button
              onClick={() => notify("Fitur ini belum tersedia.", "info")}
              className="btn-primary flex-1 px-3 py-2.5 text-[10px]"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Kirim semangat
            </button>
            <button
              onClick={() => notify("Fitur ini belum tersedia.", "info")}
              className="btn-ghost flex-1 px-3 py-2.5 text-[10px]"
            >
              <ArrowRight className="h-3.5 w-3.5" /> Tanya guru
            </button>
          </div>
        </section>

        <aside className="space-y-3">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <Target className="h-4 w-4 text-brand" />
              <p className="text-[11px] font-extrabold text-ink">Saran pendampingan</p>
            </div>
            <div className="mt-2 space-y-2">
              {child.weakTopics.map((topic) => (
                <div key={topic} className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                  <p className="text-[10px] font-extrabold text-ink">{topic}</p>
                  <p className="mt-0.5 text-[9px] font-semibold leading-relaxed text-muted">
                    Ajak {child.name.split(" ")[0]} menjelaskan langkahnya dengan suara keras, lalu minta ia mencoba
                    soal serupa. Hindari langsung memberi jawaban.
                  </p>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[9px] font-semibold leading-relaxed text-muted">
              Dampingi tanpa menekan. Sesi 15 menit yang rutin lebih efektif daripada maraton semalam.
            </p>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <p className="text-[11px] font-extrabold text-ink">Akses & privasi</p>
            </div>
            <ul className="mt-2 space-y-1.5">
              {[
                "Kamu hanya melihat anak yang kodenya kamu tautkan.",
                "Preferensi tampilan dan adaptasi anak tidak ditampilkan.",
                "XP dan liga tidak memengaruhi nilai akademik.",
                "Kode tautan bisa dibuat ulang oleh anak kapan saja.",
              ].map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <CheckCircle2 className="mt-0.5 h-3 w-3 shrink-0 text-[#1d7a58] dark:text-mint" />
                  <span className="text-[9px] font-semibold leading-relaxed text-muted">{item}</span>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setLinking(true)}
              className="mt-3 flex items-center gap-1 text-[9.5px] font-extrabold text-brand hover:underline"
            >
              <KeyRound className="h-3 w-3" /> Punya kode anak lain?
            </button>
          </section>

          <section className="panel p-4">
            <p className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wide text-muted">
              <Link2 className="h-2.5 w-2.5" /> Akun tertaut
            </p>
            <div className="mt-2 space-y-1.5">
              {PARENT_CHILDREN.map((item) => (
                <div key={item.id} className="flex items-center gap-2">
                  <span
                    className="flex h-6 w-6 items-center justify-center rounded-lg text-[8px] font-extrabold text-white"
                    style={{ background: item.id === "p1" ? "#6d5dfc" : "#ff77a8" }}
                  >
                    {item.initials}
                  </span>
                  <span className="flex-1 text-[10px] font-bold text-ink">{item.name}</span>
                  <CheckCircle2 className="h-3 w-3 text-[#1d7a58] dark:text-mint" />
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>

      {linking && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="animate-pop w-full max-w-md rounded-t-[28px] bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="label">Tautkan anak</p>
                <h3 className="font-display mt-1 text-xl font-extrabold text-ink">Masukkan kode dari anak</h3>
              </div>
              <button
                type="button"
                onClick={() => setLinking(false)}
                className="rounded-xl p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                aria-label="Tutup form tautkan anak"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mb-3 mt-2 text-[10.5px] font-semibold leading-relaxed text-muted">
              Minta anak membuka Profil atau Kelas, lalu salin kode tautan orang tua. Satu anak hanya bisa tertaut ke satu akun
              orang tua.
            </p>
            <LinkForm
              onLinked={async () => {
                await reload();
                setLinking(false);
              }}
              onCancel={() => setLinking(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
