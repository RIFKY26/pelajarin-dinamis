"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardList,
  Clock,
  FileText,
  Flame,
  GraduationCap,
  KeyRound,
  Plus,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  UsersRound,
  X,
  Zap,
} from "lucide-react";
import { useApp } from "@/lib/app-context";
import { api } from "@/lib/api-client";
import type { TeacherAssignment, TeacherOverview, TeacherStudent } from "@/lib/types";

type Assignment = TeacherAssignment;

const ASSIGNMENT_TYPES = ["Latihan", "Kuis", "Ujian"] as const;

export default function TeacherPage() {
  const [overview, setOverview] = useState<TeacherOverview | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setOverview(await api<TeacherOverview>("/api/teacher/overview"));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Data kelas belum bisa dimuat.");
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (error) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="alert">
        <p className="text-sm font-extrabold text-ink">Data kelas belum bisa dimuat</p>
        <p className="mt-1 max-w-sm text-xs font-medium text-muted">{error}</p>
        <button onClick={() => void load()} className="btn-primary mt-4 px-4 py-2.5 text-xs">
          Coba lagi
        </button>
      </div>
    );
  }
  if (!overview) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center" role="status">
        <div className="h-7 w-7 animate-spin rounded-full border-[3px] border-brand/20 border-t-brand" />
        <p className="mt-3 text-sm font-extrabold text-ink">Memuat data kelas…</p>
      </div>
    );
  }
  if (!overview.classes.length) {
    return (
      <div className="panel flex flex-col items-center justify-center px-6 py-16 text-center">
        <p className="font-display text-xl font-extrabold text-ink">Belum ada kelas</p>
        <p className="mt-1 max-w-sm text-xs font-medium text-muted">
          Kelas milik {overview.teacherName} akan muncul di sini setelah dibuat atau di-seed.
        </p>
      </div>
    );
  }
  return <TeacherView overview={overview} reload={load} />;
}

function TeacherView({ overview, reload }: { overview: TeacherOverview; reload: () => Promise<void> }) {
  const { notify } = useApp();
  const TEACHER_CLASSES = overview.classes;
  const TEACHER_STUDENTS = overview.students;
  const TOPIC_ANALYTICS = overview.topics;
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<TeacherStudent | null>(null);
  const [creating, setCreating] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>(overview.assignments);
  const [savingAssignment, setSavingAssignment] = useState(false);

  useEffect(() => setAssignments(overview.assignments), [overview.assignments]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState<(typeof ASSIGNMENT_TYPES)[number]>("Latihan");
  const [due, setDue] = useState("");

  const totalStudents = TEACHER_CLASSES.reduce((sum, item) => sum + item.students, 0);
  const totalActive = TEACHER_CLASSES.reduce((sum, item) => sum + item.active, 0);
  const scored = TEACHER_STUDENTS.filter((student) => student.score !== null);
  const avgScore = scored.length ? scored.reduce((sum, student) => sum + (student.score as number), 0) / scored.length : null;
  const atRisk = TEACHER_STUDENTS.filter((student) => (student.score !== null && student.score < 80) || student.streak === 0);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    const base = normalized
      ? TEACHER_STUDENTS.filter((student) => student.name.toLowerCase().includes(normalized))
      : TEACHER_STUDENTS;
    return [...base].sort((a, b) => (a.score ?? 101) - (b.score ?? 101));
  }, [query, TEACHER_STUDENTS]);

  const copy = async (value: string, label: string) => {
    try {
      await navigator.clipboard.writeText(value);
      notify(`${label} disalin.`, "success");
    } catch {
      notify("Clipboard tidak tersedia.", "warning");
    }
  };

  const createAssignment = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!title.trim()) {
      notify("Judul tugas belum diisi.", "warning");
      return;
    }
    const target = TEACHER_CLASSES[0];
    if (!target) {
      notify("Buat kelas terlebih dahulu.", "warning");
      return;
    }
    setSavingAssignment(true);
    try {
      await api("/api/teacher/assignments", {
        body: { classId: target.id, title: title.trim(), type, due: due.trim() || undefined },
      });
      await reload();
      notify(`Tugas “${title.trim()}” dibuat untuk ${target.name}.`, "success");
      setTitle("");
      setDue("");
      setType("Latihan");
      setCreating(false);
    } catch (caught) {
      notify(caught instanceof Error ? caught.message : "Tugas belum tersimpan.", "warning");
    } finally {
      setSavingAssignment(false);
    }
  };

  return (
    <div className="space-y-4">
      <section className="relative overflow-hidden rounded-[30px] border border-line bg-surface p-5 sm:p-6">
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
        <div className="pointer-events-none absolute -right-14 -top-20 h-56 w-56 rounded-full bg-brand/15 blur-3xl" />
        <div className="relative flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
              <GraduationCap className="h-3.5 w-3.5" /> Dashboard Guru
            </span>
            <h2 className="font-display mt-3 text-2xl font-extrabold leading-tight tracking-tight text-ink sm:text-3xl">
              Halo, {overview.teacherName}.
            </h2>
            <p className="mt-1.5 max-w-lg text-[13px] font-medium leading-relaxed text-muted">
              Ada {atRisk.length} siswa yang perlu perhatian, dan {assignments[0]?.submitted ?? 0} dari{" "}
              {assignments[0]?.total ?? 0} siswa sudah mengumpulkan tugas terdekat. Semua data akademik terpisah dari
              XP gamifikasi.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button onClick={() => setCreating(true)} className="btn-primary px-4 py-3 text-xs">
              <Plus className="h-4 w-4" /> Buat tugas
            </button>
            <button
              onClick={() => notify("Fitur ini belum tersedia.", "info")}
              className="btn-ghost px-4 py-3 text-xs"
            >
              <FileText className="h-4 w-4" /> Unduh rekap
            </button>
          </div>
        </div>

        <div className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { icon: BookOpen, label: "Kelas aktif", value: `${TEACHER_CLASSES.length}` },
            { icon: UsersRound, label: "Total siswa", value: `${totalStudents}` },
            { icon: TrendingUp, label: "Rata-rata nilai", value: avgScore === null ? "—" : avgScore.toFixed(1) },
            { icon: CheckCircle2, label: "Aktif pekan ini", value: `${totalStudents ? Math.round((totalActive / totalStudents) * 100) : 0}%` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-line bg-surface-2/60 p-3">
              <stat.icon className="h-4 w-4 text-brand" />
              <p className="mt-2 text-xl font-extrabold leading-none text-ink">{stat.value}</p>
              <p className="mt-1 text-[9px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      <div className="flex flex-col gap-3 rounded-2xl border border-sun/40 bg-sun/[0.08] px-4 py-3 sm:flex-row sm:items-center">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sun/20 text-[#8a6200] dark:text-sun">
          <AlertTriangle className="h-4 w-4" />
        </span>
        <p className="flex-1 text-[11.5px] font-semibold leading-relaxed text-ink/80 dark:text-ink">
          <span className="font-extrabold text-ink">Perlu perhatian: </span>
          {atRisk.map((student) => student.name.split(" ")[0]).join(", ")} punya nilai di bawah 80 atau belum aktif.
          {TOPIC_ANALYTICS.length ? "Topik paling sering salah: " + TOPIC_ANALYTICS.slice(0, 2).map((topic) => topic.name).join(", ") + "." : "Belum ada data topik dari pengumpulan siswa."}
        </p>
        <a href="#analitik" className="btn-ghost shrink-0 px-3 py-2 text-[10px]">
          Lihat analitik <ChevronRight className="h-3 w-3" />
        </a>
      </div>

      <section id="kelas" className="scroll-mt-24">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <p className="label">Kelas</p>
            <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Ruang yang kamu ampu</h3>
          </div>
          <span className="chip bg-surface-2 text-muted">
            <UsersRound className="h-3 w-3" /> {totalStudents} siswa
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {TEACHER_CLASSES.map((item) => (
            <div key={item.id} className="panel p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-10 w-10 items-center justify-center rounded-xl font-display text-sm font-extrabold"
                    style={{ background: `color-mix(in srgb, ${item.color} 14%, transparent)`, color: item.color }}
                  >
                    {item.grade.replace("SMA ", "")}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-ink">{item.name}</p>
                    <p className="text-[9.5px] font-semibold text-muted">{item.subject} · {item.grade}</p>
                  </div>
                </div>
                <button
                  onClick={() => copy(item.code, "Kode kelas")}
                  className="flex items-center gap-1 rounded-lg bg-surface-2 px-2 py-1.5 text-[9px] font-extrabold text-ink hover:bg-brand-soft dark:hover:bg-brand/15"
                  title="Salin kode kelas"
                >
                  <KeyRound className="h-2.5 w-2.5 text-muted" /> {item.code}
                </button>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-1.5">
                {[
                  { label: "Aktif", value: `${item.active}/${item.students}` },
                  { label: "Progres", value: `${item.avgProgress}%` },
                  { label: "Rata-rata", value: item.avgScore === null ? "—" : `${item.avgScore}` },
                ].map((stat) => (
                  <div key={stat.label} className="rounded-xl bg-surface-2/60 px-2 py-1.5 text-center">
                    <p className="text-[11px] font-extrabold text-ink">{stat.value}</p>
                    <p className="text-[8px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                <div className="h-full rounded-full" style={{ width: `${item.avgProgress}%`, background: item.color }} />
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="flex items-center gap-1 text-[9px] font-bold text-muted">
                  <Flame className="h-2.5 w-2.5 text-coral" /> {item.streak} hari aktif
                </span>
                <button
                  onClick={() => notify("Fitur ini belum tersedia.", "info")}
                  className="flex items-center gap-1 text-[10px] font-extrabold text-brand hover:underline"
                >
                  Kelola <ArrowRight className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="siswa" className="panel scroll-mt-24 p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="label">Siswa</p>
            <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Pantau tanpa menebak</h3>
          </div>
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Cari nama siswa…"
              className="w-full rounded-xl border border-line bg-surface py-2 pl-8 pr-3 text-[11px] font-bold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10 sm:w-56"
              aria-label="Cari siswa"
            />
          </div>
        </div>

        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[680px] border-separate border-spacing-y-1">
            <thead>
              <tr className="text-left text-[9px] font-extrabold uppercase tracking-wide text-muted">
                <th className="px-3 py-1.5">Siswa</th>
                <th className="px-3 py-1.5">Progres</th>
                <th className="px-3 py-1.5">Nilai</th>
                <th className="px-3 py-1.5">Streak</th>
                <th className="px-3 py-1.5">Terakhir aktif</th>
                <th className="px-3 py-1.5">Topik lemah</th>
                <th className="px-3 py-1.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((student) => {
                const risky = (student.score !== null && student.score < 80) || student.streak === 0;
                return (
                  <tr key={student.id} className="bg-surface-2/40 text-[10.5px] font-semibold text-ink">
                    <td className="rounded-l-xl px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className="flex h-7 w-7 items-center justify-center rounded-lg text-[9px] font-extrabold text-white"
                          style={{ background: student.color }}
                        >
                          {student.initials}
                        </span>
                        <div>
                          <p className="font-extrabold text-ink">{student.name}</p>
                          {risky && (
                            <span className="text-[8px] font-extrabold uppercase tracking-wide text-coral">Perlu perhatian</span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="h-1.5 w-14 overflow-hidden rounded-full bg-surface">
                          <div className="h-full rounded-full bg-brand" style={{ width: `${student.progress}%` }} />
                        </div>
                        <span className="text-[9.5px] font-bold text-muted">{student.progress}%</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className={`font-extrabold ${student.score === null ? "text-muted" : student.score >= 85 ? "text-[#1d7a58] dark:text-mint" : student.score >= 75 ? "text-ink" : "text-coral"}`}>
                        {student.score === null ? "—" : student.score.toFixed(1)}{student.provisional ? "*" : ""}
                      </span>
                    </td>
                    <td className="px-3 py-2.5">
                      <span className="flex items-center gap-1 font-bold text-muted">
                        <Flame className="h-3 w-3 text-coral" /> {student.streak}
                      </span>
                    </td>
                    <td className="px-3 py-2.5 text-[9.5px] font-bold text-muted">{student.lastActive}</td>
                    <td className="px-3 py-2.5 text-[9.5px] font-bold text-muted">{student.weakTopic}</td>
                    <td className="rounded-r-xl px-3 py-2.5 text-right">
                      <button
                        onClick={() => setDetail(student)}
                        className="rounded-lg bg-surface px-2.5 py-1.5 text-[9px] font-extrabold text-brand ring-1 ring-line hover:bg-brand-soft dark:hover:bg-brand/15"
                      >
                        Detail
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <p className="py-8 text-center text-[11px] font-semibold text-muted">Tidak ada siswa dengan nama itu.</p>
          )}
        </div>
        <p className="mt-3 flex items-start gap-1.5 text-[9.5px] font-semibold leading-relaxed text-muted">
          <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-brand" />
          Guru hanya melihat data akademik dan aktivitas latihan kelas. Preferensi tema, ukuran teks, dan pengaturan
          adaptasi siswa tidak ditampilkan.
        </p>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.25fr_1fr]">
        <section id="analitik" className="panel scroll-mt-24 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Analitik</p>
              <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Di mana siswa tersangkut</h3>
            </div>
            <span className="chip bg-surface-2 text-muted">
              <BarChart3 className="h-3 w-3" /> {overview.totalAttempts.toLocaleString("id-ID")} percobaan
            </span>
          </div>
          <div className="mt-4 space-y-3">
            {!TOPIC_ANALYTICS.length && <p className="text-xs text-muted">Belum ada analitik topik dari pengumpulan siswa.</p>}
            {TOPIC_ANALYTICS.map((topic) => (
              <div key={topic.name}>
                <div className="flex items-center justify-between text-[10.5px] font-bold">
                  <span className="text-ink">{topic.name}</span>
                  <span className="text-muted">{topic.errorRate}% salah · {topic.attempts} percobaan</span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${topic.errorRate}%`,
                      background: topic.errorRate > 45 ? "#ff7a59" : topic.errorRate > 30 ? "#ffc94d" : "#59d9a5",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            <div className="rounded-2xl bg-surface-2/60 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Progres per kelas</p>
              <div className="mt-2 flex items-end gap-1">
                {TEACHER_CLASSES.map((cls) => (
                  <div key={cls.id} className="flex min-w-0 flex-1 flex-col items-center gap-1">
                    <div className="flex h-12 w-full items-end rounded-md bg-surface">
                      <div className="w-full rounded-md bg-gradient-to-t from-brand to-grape" style={{ height: `${cls.avgProgress}%` }} />
                    </div>
                    <span className="text-[7px] font-bold text-muted">{cls.name}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-surface-2/60 p-3">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Rekomendasi</p>
              <p className="mt-1 text-[11px] font-extrabold leading-snug text-ink">{TOPIC_ANALYTICS[0] ? "Perkuat " + TOPIC_ANALYTICS[0].name : "Belum ada rekomendasi"}</p>
              <p className="mt-1 text-[9px] font-semibold leading-relaxed text-muted">{TOPIC_ANALYTICS[0] ? TOPIC_ANALYTICS[0].errorRate + "% jawaban salah dari " + TOPIC_ANALYTICS[0].attempts + " jawaban pada topik ini." : "Rekomendasi muncul setelah siswa mengumpulkan latihan."}</p>
              {TOPIC_ANALYTICS[0] && <button onClick={() => { setTitle("Latihan " + TOPIC_ANALYTICS[0].name); setCreating(true); }} className="mt-2 text-[9.5px] font-extrabold text-brand hover:underline">Buat tugas</button>}
            </div>
          </div>
        </section>

        <section id="tugas" className="panel scroll-mt-24 p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Tugas</p>
              <h3 className="font-display mt-0.5 text-xl font-extrabold text-ink">Yang menunggu dikumpulkan</h3>
            </div>
            <button
              onClick={() => setCreating(true)}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand text-white transition hover:opacity-90"
              aria-label="Buat tugas baru"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <div className="mt-3 space-y-2">
            {assignments.map((item) => {
              const percent = item.total ? Math.round((item.submitted / item.total) * 100) : 0;
              return (
                <div key={item.id} className="rounded-2xl border border-line bg-surface p-3">
                  <div className="flex items-start gap-2.5">
                    <span
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                      style={{ background: `color-mix(in srgb, ${item.color} 14%, transparent)`, color: item.color }}
                    >
                      {item.type === "Ujian" ? <ClipboardList className="h-4 w-4" /> : item.type === "Kuis" ? <Target className="h-4 w-4" /> : <BookOpen className="h-4 w-4" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[11px] font-extrabold text-ink">{item.title}</p>
                      <p className="flex items-center gap-1.5 text-[9px] font-semibold text-muted">
                        <span className="font-bold" style={{ color: item.color }}>{item.type}</span>
                        <span aria-hidden>·</span>
                        <Clock className="h-2.5 w-2.5" /> {item.due}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                          <div className="h-full rounded-full" style={{ width: `${percent}%`, background: item.color }} />
                        </div>
                        <span className="text-[9px] font-extrabold text-muted">{item.submitted}/{item.total}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-[8.5px] font-bold text-muted">
                      {percent === 100 ? "Semua terkumpul" : percent === 0 ? "Belum ada pengumpulan" : `${percent}% terkumpul`}
                    </span>
                    <button
                      onClick={() => notify("Fitur ini belum tersedia.", "info")}
                      className="flex items-center gap-1 rounded-lg bg-surface-2 px-2 py-1 text-[8.5px] font-extrabold text-ink hover:bg-brand-soft dark:hover:bg-brand/15"
                    >
                      <Send className="h-2.5 w-2.5" /> Ingatkan
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-3 rounded-xl bg-surface-2 px-3 py-2">
            <p className="flex items-start gap-1.5 text-[9px] font-semibold leading-relaxed text-muted">
              <Zap className="mt-0.5 h-3 w-3 shrink-0 text-sun" fill="currentColor" />
              XP dan liga tidak memengaruhi nilai akademik. Nilai dihitung dari komponen latihan, kuis, dan ujian
              sesuai bobot yang kamu atur.
            </p>
          </div>
        </section>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: CalendarDays, label: "Jadwal pekan ini", value: "3 kelas · 2 tugas" },
          { icon: Sparkles, label: "Adaptasi siswa", value: "Tidak terlihat guru" },
          { icon: ShieldCheck, label: "Privasi", value: "Data kelas terbatas" },
        ].map((item) => (
          <div key={item.label} className="panel flex items-center gap-3 px-4 py-3">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-surface-2 text-brand">
              <item.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">{item.label}</p>
              <p className="truncate text-[11px] font-extrabold text-ink">{item.value}</p>
            </div>
          </div>
        ))}
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-6">
          <div className="animate-pop max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-[28px] bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl text-xs font-extrabold text-white"
                  style={{ background: detail.color }}
                >
                  {detail.initials}
                </span>
                <div>
                  <h3 className="font-display text-lg font-extrabold leading-tight text-ink">{detail.name}</h3>
                  <p className="text-[10px] font-semibold text-muted">{detail.className} · {detail.lastActive}</p>
                </div>
              </div>
              <button
                onClick={() => setDetail(null)}
                className="rounded-xl p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                aria-label="Tutup detail siswa"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {[
                { label: "Progres", value: `${detail.progress}%` },
                { label: "Nilai", value: detail.score === null ? "—" : `${detail.score.toFixed(1)}${detail.provisional ? " (sementara)" : ""}` },
                { label: "Streak", value: `${detail.streak} hari` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-surface-2/70 px-2 py-2 text-center">
                  <p className="text-sm font-extrabold text-ink">{stat.value}</p>
                  <p className="text-[8px] font-bold uppercase tracking-wide text-muted">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="mt-4">
              <p className="label">Komponen nilai</p>
              <div className="mt-2 space-y-2">
                {Object.entries(detail.components).map(([key, value]) => (
                  <div key={key}>
                    <div className="flex items-center justify-between text-[10px] font-bold">
                      <span className="capitalize text-ink">{key}</span>
                      <span className="text-muted">{value ?? "Belum ada"}</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full rounded-full bg-gradient-to-r from-brand to-sky" style={{ width: `${value ?? 0}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-sun/40 bg-sun/[0.08] px-3 py-2.5">
              <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Topik perlu perhatian</p>
              <p className="text-[11px] font-extrabold text-ink">{detail.weakTopic}</p>
              <p className="mt-0.5 text-[9px] font-semibold leading-relaxed text-muted">
                {detail.weakTopic !== "—" ? "Pertimbangkan latihan pada topik ini." : "Belum ada topik yang perlu diperkuat."}
              </p>
            </div>

            <div className="mt-4 flex gap-2">
              <button
                onClick={() => {
                  notify("Fitur ini belum tersedia.", "info");
                  setDetail(null);
                }}
                className="btn-ghost flex-1 px-3 py-2.5 text-[11px]"
              >
                <Send className="h-3.5 w-3.5" /> Beri pesan
              </button>
              <button
                onClick={() => {
                  notify("Fitur ini belum tersedia.", "info");
                  setDetail(null);
                }}
                className="btn-primary flex-1 px-3 py-2.5 text-[11px]"
              >
                <ClipboardList className="h-3.5 w-3.5" /> Tugas remedial
              </button>
            </div>
          </div>
        </div>
      )}

      {creating && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 backdrop-blur-sm sm:items-center sm:p-6">
          <form onSubmit={(event) => void createAssignment(event)} className="animate-pop w-full max-w-md rounded-t-[28px] bg-surface p-5 shadow-2xl sm:rounded-[28px] sm:p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="label">Tugas baru</p>
                <h3 className="font-display mt-1 text-xl font-extrabold text-ink">Buat untuk {TEACHER_CLASSES[0]?.name ?? "kelas"}</h3>
              </div>
              <button
                type="button"
                onClick={() => setCreating(false)}
                className="rounded-xl p-1.5 text-muted hover:bg-surface-2 hover:text-ink"
                aria-label="Tutup form tugas"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="assignment-title" className="label">Judul tugas</label>
                <input
                  id="assignment-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="Contoh: Latihan Trigonometri Dasar"
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
              <div>
                <p className="label">Jenis</p>
                <div className="mt-1.5 grid grid-cols-3 gap-1.5">
                  {ASSIGNMENT_TYPES.map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setType(option)}
                      className={`rounded-xl border-2 px-2 py-2 text-[10px] font-extrabold transition ${
                        type === option
                          ? "border-brand bg-brand text-white"
                          : "border-line bg-surface text-muted hover:text-ink"
                      }`}
                      aria-pressed={type === option}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="assignment-due" className="label">Batas pengumpulan</label>
                <input
                  id="assignment-due"
                  value={due}
                  onChange={(event) => setDue(event.target.value)}
                  placeholder="Contoh: Jumat, 23.59"
                  className="mt-1.5 w-full rounded-xl border border-line bg-surface px-3 py-2.5 text-sm font-bold text-ink outline-none focus:border-brand focus:ring-4 focus:ring-brand/10"
                />
              </div>
            </div>
            <div className="mt-4 flex gap-2">
              <button type="button" onClick={() => setCreating(false)} className="btn-ghost flex-1 px-4 py-2.5 text-xs">
                Batal
              </button>
              <button type="submit" disabled={savingAssignment} className="btn-primary flex-1 px-4 py-2.5 text-xs disabled:opacity-60">
                <Plus className="h-3.5 w-3.5" /> {savingAssignment ? "Menyimpan…" : "Buat tugas"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
