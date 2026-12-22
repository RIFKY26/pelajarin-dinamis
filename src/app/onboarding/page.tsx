"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import {
  ArrowLeft,
  ArrowRight,
  Bus,
  Check,
  ChevronLeft,
  Clock,
  Flame,
  Home,
  Moon,
  School,
  ShieldCheck,
  Sparkles,
  Sunrise,
  Target,
  Zap,
} from "lucide-react";
import { Logo, LogoMark } from "@/components/logo";
import { SubjectIcon } from "@/components/subject-icon";
import { useApp, type TextSize, type Theme } from "@/lib/app-context";
import { api } from "@/lib/api-client";
import type { IconName } from "@/lib/types";

const LEVELS = ["SMP", "SMA"] as const;
const GRADES: Record<"SMP" | "SMA", string[]> = {
  SMP: ["7", "8", "9"],
  SMA: ["10", "11", "12"],
};

const GOALS = ["Persiapan ujian", "Memperkuat dasar", "Naik level tiap hari", "Ikut kelas guru"];

const HABITS: Array<{ label: string; icon: typeof Sunrise }> = [
  { label: "Pagi sebelum sekolah", icon: Sunrise },
  { label: "Siang di sekolah", icon: School },
  { label: "Sore di rumah", icon: Home },
  { label: "Malam di rumah", icon: Moon },
  { label: "Sambil di perjalanan", icon: Bus },
];

const THEMES: Array<{ value: Theme; title: string; copy: string }> = [
  { value: "light", title: "Terang", copy: "Bersih dan cerah" },
  { value: "dark", title: "Gelap", copy: "Nyaman untuk malam" },
  { value: "auto", title: "Otomatis", copy: "Ikut waktu akses" },
];

const STEP_TITLES = ["Kenalan dulu", "Pilih fokusmu", "Atur tampilan", "Ritme belajar"];

export default function OnboardingPage() {
  const router = useRouter();
  const { settings, setTheme, setTextSize, completeOnboarding, notify } = useApp();
  const { user, register } = useAuth();
  const [catalog, setCatalog] = useState<Array<{ slug: string; name: string; tagline: string; color: string; soft: string; icon: IconName }>>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [level, setLevel] = useState<"SMP" | "SMA">("SMA");
  const [grade, setGrade] = useState("11");
  const [interests, setInterests] = useState<string[]>(["Matematika", "IPA"]);
  const [goal, setGoal] = useState(GOALS[0]);
  const [habit, setHabit] = useState(HABITS[3].label);
  const [dailyGoal, setDailyGoal] = useState(15);
  const [themeChoice, setThemeChoice] = useState<Theme>(settings.theme);
  const [textChoice, setTextChoice] = useState<TextSize>(settings.textSize);

  useEffect(() => {
    api<{ subjects: typeof catalog }>("/api/catalog/subjects")
      .then((data) => setCatalog(data.subjects))
      .catch(() => setCatalog([]));
  }, []);

  const accountReady = Boolean(user) || (/^\S+@\S+\.\S+$/.test(email.trim()) && password.length >= 8);
  const canContinue = step !== 0 || (name.trim().length >= 2 && accountReady);

  const chooseLevel = (next: "SMP" | "SMA") => {
    setLevel(next);
    setGrade(GRADES[next][1]);
  };

  const toggleInterest = (subject: string) => {
    setInterests((current) =>
      current.includes(subject) ? current.filter((item) => item !== subject) : [...current, subject]
    );
  };

  const chooseTheme = (theme: Theme) => {
    setThemeChoice(theme);
    setTheme(theme);
  };

  const chooseText = (size: TextSize) => {
    setTextChoice(size);
    setTextSize(size);
  };

  const finish = async () => {
    if (saving) return;
    setSaving(true);
    setFormError("");
    if (!user) {
      const created = await register({ role: "student", name: name.trim(), email: email.trim(), password });
      if (!created.ok) {
        setSaving(false);
        setFormError(created.error);
        setStep(0);
        return;
      }
    }
    const saved = await completeOnboarding({
      name: name.trim(),
      school: school.trim(),
      level,
      grade,
      goal,
      interests,
      habit,
      theme: themeChoice,
      textSize: textChoice,
      dailyGoal,
    });
    setSaving(false);
    if (!saved.ok) {
      setFormError(saved.error);
      return;
    }
    notify("Selamat datang di PELAJARIN! Beranda kamu sudah disiapkan.", "success");
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-app">
      <div className="mx-auto grid min-h-screen w-full max-w-[1440px] lg:grid-cols-[0.88fr_1.12fr]">
        <aside className="relative hidden flex-col overflow-hidden bg-ink p-10 text-white lg:flex xl:p-12">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.14]" />
          <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-brand/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-zest/15 blur-3xl" />

          <div className="relative flex items-center gap-3">
            <LogoMark className="h-11 w-11" />
            <div>
              <p className="font-display text-lg font-extrabold tracking-tight">PELAJARIN</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-white/50">onboarding</p>
            </div>
          </div>

          <div className="relative mt-14 max-w-sm">
            <span className="chip border border-white/15 bg-white/10 text-zest">
              <Sparkles className="h-3.5 w-3.5" /> 2 menit saja
            </span>
            <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.05] tracking-tight xl:text-[2.9rem]">
              Kenalan sebentar, biar belajar terasa pas.
            </h1>
            <p className="mt-3 text-sm font-medium leading-relaxed text-white/60">
              Jawabanmu dipakai untuk menyesuaikan materi, tantangan, dan tampilan. Tidak ada jawaban yang salah.
            </p>
          </div>

          <div className="relative mt-9 space-y-2">
            {STEP_TITLES.map((title, index) => {
              const done = index < step;
              const active = index === step;
              return (
                <div
                  key={title}
                  className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 transition ${
                    active ? "bg-white/10" : "opacity-60"
                  }`}
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-xl text-[11px] font-extrabold ${
                      done
                        ? "bg-zest text-[#243300]"
                        : active
                          ? "bg-brand text-white"
                          : "bg-white/10 text-white/60"
                    }`}
                  >
                    {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index + 1}
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-white">{title}</p>
                    <p className="text-[10px] font-semibold text-white/45">
                      {index === 0
                        ? "Jenjang, kelas, dan nama"
                        : index === 1
                          ? "Mapel dan tujuan belajar"
                          : index === 2
                            ? "Tema, teks, dan adaptasi"
                            : "Waktu belajar dan target"}
                    </p>
                  </div>
                  {active && <span className="ml-auto h-2 w-2 rounded-full bg-zest" />}
                </div>
              );
            })}
          </div>

          <div className="relative mt-auto">
            <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-4">
              <div className="flex items-center gap-2 text-[11px] font-bold text-white/70">
                <ShieldCheck className="h-3.5 w-3.5 text-zest" /> Adaptasi aktif secara default
              </div>
              <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-white/45">
                Semua bisa kamu lihat alasannya, ubah manual, atau matikan per jenis di halaman Pengaturan.
              </p>
            </div>
            <div className="mt-4 flex items-center gap-2.5">
              <div className="flex -space-x-2">
                {["DN", "RK", "SR"].map((initials, index) => (
                  <span
                    key={initials}
                    className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink text-[9px] font-extrabold text-white"
                    style={{ background: ["#ff77a8", "#6d5dfc", "#59d9a5"][index] }}
                  >
                    {initials}
                  </span>
                ))}
              </div>
              <p className="text-[10px] font-semibold text-white/45">Dipakai siswa SMP & SMA di prototipe ini</p>
            </div>
          </div>
        </aside>

        <main className="flex min-h-screen flex-col px-4 py-5 sm:px-8 lg:px-12 lg:py-8">
          <div className="flex items-center justify-between lg:hidden">
            <Logo compact />
            <Link href="/" className="text-xs font-bold text-muted hover:text-ink">
              Keluar
            </Link>
          </div>

          <div className="mt-5 flex items-center justify-between gap-3 lg:mt-0">
            <div className="flex items-center gap-3">
              <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                Langkah {step + 1} dari 4
              </span>
              <span className="hidden text-xs font-semibold text-muted sm:block">{STEP_TITLES[step]}</span>
            </div>
            <Link
              href="/"
              className="hidden items-center gap-1 text-xs font-bold text-muted transition hover:text-ink lg:flex"
            >
              <ChevronLeft className="h-3.5 w-3.5" /> Keluar
            </Link>
          </div>
          <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand to-sky transition-all duration-500"
              style={{ width: `${((step + 1) / 4) * 100}%` }}
            />
          </div>

          <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center py-8">
            <div key={step} className="animate-rise">
              {step === 0 && (
                <div>
                  <p className="label">Mulai dari dirimu</p>
                  <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                    Hai! Panggil kamu siapa?
                  </h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted">
                    Kami akan menyesuaikan sapaan, materi, dan tampilan berdasarkan jenjangmu.
                  </p>

                  <div className="mt-7 space-y-4">
                    <div>
                      <label htmlFor="name" className="label">
                        Nama panggilan
                      </label>
                      <input
                        id="name"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        placeholder="Contoh: Raka"
                        autoComplete="given-name"
                        className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink outline-none transition placeholder:font-medium placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15"
                      />
                      <p className="mt-1.5 text-[11px] font-semibold text-muted">Minimal 2 huruf. Boleh nama panggilan.</p>
                    </div>
                    {!user && (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div>
                          <label htmlFor="email" className="label">Email</label>
                          <input
                            id="email"
                            type="email"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder="kamu@email.com"
                            autoComplete="email"
                            className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink outline-none transition placeholder:font-medium placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15"
                          />
                        </div>
                        <div>
                          <label htmlFor="password" className="label">Password</label>
                          <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(event) => setPassword(event.target.value)}
                            placeholder="Minimal 8 karakter"
                            autoComplete="new-password"
                            className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink outline-none transition placeholder:font-medium placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15"
                          />
                        </div>
                        <p className="text-[11px] font-semibold text-muted sm:col-span-2">
                          Sudah punya akun? <Link href="/login?role=student" className="font-extrabold text-brand hover:underline">Masuk di sini</Link>.
                        </p>
                      </div>
                    )}
                    <div>
                      <label htmlFor="school" className="label">
                        Sekolah <span className="font-semibold normal-case tracking-normal">(opsional)</span>
                      </label>
                      <input
                        id="school"
                        value={school}
                        onChange={(event) => setSchool(event.target.value)}
                        placeholder="Contoh: SMAN 3 Bandung"
                        autoComplete="organization"
                        className="mt-2 w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-sm font-bold text-ink outline-none transition placeholder:font-medium placeholder:text-muted/60 focus:border-brand focus:ring-4 focus:ring-brand/15"
                      />
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="label">Jenjang</p>
                    <div className="mt-2 grid grid-cols-2 gap-2">
                      {LEVELS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => chooseLevel(option)}
                          className={`rounded-2xl border-2 p-4 text-left transition ${
                            level === option
                              ? "border-brand bg-brand-soft/70 dark:bg-brand/15"
                              : "border-line bg-surface hover:border-brand/40"
                          }`}
                          aria-pressed={level === option}
                        >
                          <span className="text-xs font-extrabold text-ink">{option}</span>
                          <span className="mt-0.5 block text-[10px] font-semibold text-muted">
                            {option === "SMP" ? "Kelas 7–9" : "Kelas 10–12"}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="label">Kelas</p>
                    <div className="mt-2 flex gap-2">
                      {GRADES[level].map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setGrade(option)}
                          className={`flex-1 rounded-2xl border-2 py-3 text-sm font-extrabold transition ${
                            grade === option
                              ? "border-brand bg-brand text-white"
                              : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
                          }`}
                          aria-pressed={grade === option}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <p className="label">Fokus belajar</p>
                  <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                    Apa yang mau kamu kuasai?
                  </h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted">
                    Pilih minimal satu mapel. Kamu bisa menambah atau mengganti kapan saja.
                  </p>

                  <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {catalog.map((subject) => {
                      const selected = interests.includes(subject.name);
                      return (
                        <button
                          key={subject.slug}
                          type="button"
                          onClick={() => toggleInterest(subject.name)}
                          className={`relative rounded-2xl border-2 p-3 text-left transition ${
                            selected
                              ? "border-brand bg-surface"
                              : "border-line bg-surface hover:border-brand/40"
                          }`}
                          aria-pressed={selected}
                        >
                          <span
                            className="flex h-9 w-9 items-center justify-center rounded-xl"
                            style={{
                              background: `color-mix(in srgb, ${subject.color} 14%, transparent)`,
                              color: subject.color,
                            }}
                          >
                            <SubjectIcon name={subject.icon} className="h-4 w-4" />
                          </span>
                          <span className="mt-2 block text-xs font-extrabold leading-tight text-ink">{subject.name}</span>
                          <span className="mt-0.5 block text-[9px] font-semibold text-muted">{subject.tagline}</span>
                          <span
                            className={`absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full border-2 transition ${
                              selected ? "border-brand bg-brand text-white" : "border-line bg-surface text-transparent"
                            }`}
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[11px] font-semibold text-muted">{interests.length} mapel dipilih</p>

                  <div className="mt-6">
                    <p className="label">Tujuan belajar</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {GOALS.map((option) => (
                        <button
                          key={option}
                          type="button"
                          onClick={() => setGoal(option)}
                          className={`rounded-full border-2 px-4 py-2 text-xs font-extrabold transition ${
                            goal === option
                              ? "border-brand bg-brand text-white"
                              : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
                          }`}
                          aria-pressed={goal === option}
                        >
                          {option}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <p className="label">Preferensi tampilan</p>
                  <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                    Atur tampilan awalmu.
                  </h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted">
                    Pilih yang paling nyaman. Adaptasi tetap bisa dimatikan nanti.
                  </p>

                  <div className="mt-6 grid grid-cols-3 gap-2">
                    {THEMES.map((theme) => (
                      <button
                        key={theme.value}
                        type="button"
                        onClick={() => chooseTheme(theme.value)}
                        className={`rounded-2xl border-2 p-2.5 text-left transition ${
                          themeChoice === theme.value
                            ? "border-brand bg-surface"
                            : "border-line bg-surface hover:border-brand/40"
                        }`}
                        aria-pressed={themeChoice === theme.value}
                      >
                        <span
                          className={`flex h-16 w-full flex-col gap-1 overflow-hidden rounded-xl border p-2 ${
                            theme.value === "dark"
                              ? "border-[#2a2f47] bg-[#12152a]"
                              : theme.value === "light"
                                ? "border-[#e7e4f3] bg-[#fbfaff]"
                                : "border-[#e7e4f3] bg-gradient-to-br from-[#fbfaff] to-[#12152a]"
                          }`}
                        >
                          <span className={`h-1.5 w-8 rounded-full ${theme.value === "dark" ? "bg-[#3a4161]" : "bg-[#d9d5ea]"}`} />
                          <span className={`h-1.5 w-10 rounded-full ${theme.value === "dark" ? "bg-[#3a4161]" : "bg-[#d9d5ea]"}`} />
                          <span className={`mt-auto h-4 w-full rounded-md ${theme.value === "dark" ? "bg-[#8b6cff]" : "bg-[#6d5dfc]"}`} />
                        </span>
                        <span className="mt-1.5 block text-[11px] font-extrabold text-ink">{theme.title}</span>
                        <span className="block text-[9px] font-semibold leading-tight text-muted">{theme.copy}</span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-6">
                    <p className="label">Ukuran teks</p>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {[
                        { value: "sm" as const, label: "Kecil", size: "text-sm" },
                        { value: "md" as const, label: "Nyaman", size: "text-base" },
                        { value: "lg" as const, label: "Besar", size: "text-lg" },
                      ].map((option) => (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => chooseText(option.value)}
                          className={`rounded-2xl border-2 px-2 py-3 transition ${
                            textChoice === option.value
                              ? "border-brand bg-brand-soft/70 dark:bg-brand/15"
                              : "border-line bg-surface hover:border-brand/40"
                          }`}
                          aria-pressed={textChoice === option.value}
                        >
                          <span className={`font-display block font-extrabold text-ink ${option.size}`}>Aa</span>
                          <span className="mt-1 block text-[10px] font-bold text-muted">{option.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl border border-brand/20 bg-brand-soft/50 p-3.5 dark:border-brand/25 dark:bg-brand/10">
                    <div className="flex items-center gap-2 text-xs font-extrabold text-brand-deep dark:text-grape">
                      <ShieldCheck className="h-4 w-4" /> Adaptasi otomatis aktif
                    </div>
                    <p className="mt-1 text-[11px] font-medium leading-relaxed text-muted">
                      Tema, layout, dan konteks menyesuaikan perangkat serta waktu. Semua bisa dimatikan per jenis di
                      Pengaturan. Pilihan manual selalu menang.
                    </p>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <p className="label">Ritme harian</p>
                  <h2 className="font-display mt-2 text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                    Kapan biasanya belajar?
                  </h2>
                  <p className="mt-2 text-sm font-medium leading-relaxed text-muted">
                    Kami pakai ini untuk mengurutkan beranda dan memilih jenis konten yang pas.
                  </p>

                  <div className="mt-6 grid gap-2 sm:grid-cols-2">
                    {HABITS.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setHabit(item.label)}
                        className={`flex items-center gap-3 rounded-2xl border-2 px-3.5 py-3 text-left transition ${
                          habit === item.label
                            ? "border-brand bg-surface"
                            : "border-line bg-surface hover:border-brand/40"
                        }`}
                        aria-pressed={habit === item.label}
                      >
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                            habit === item.label ? "bg-brand text-white" : "bg-surface-2 text-muted"
                          }`}
                        >
                          <item.icon className="h-4 w-4" />
                        </span>
                        <span className="text-xs font-extrabold text-ink">{item.label}</span>
                        {habit === item.label && (
                          <Check className="ml-auto h-4 w-4 text-brand" strokeWidth={3} />
                        )}
                      </button>
                    ))}
                  </div>

                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <p className="label">Target harian</p>
                      <span className="chip bg-surface-2 text-muted">
                        <Clock className="h-3 w-3" /> {dailyGoal} menit
                      </span>
                    </div>
                    <div className="mt-2 grid grid-cols-4 gap-2">
                      {[5, 10, 15, 20].map((minutes) => (
                        <button
                          key={minutes}
                          type="button"
                          onClick={() => setDailyGoal(minutes)}
                          className={`rounded-2xl border-2 py-3 text-xs font-extrabold transition ${
                            dailyGoal === minutes
                              ? "border-brand bg-brand text-white"
                              : "border-line bg-surface text-muted hover:border-brand/40 hover:text-ink"
                          }`}
                          aria-pressed={dailyGoal === minutes}
                        >
                          {minutes} mnt
                        </button>
                      ))}
                    </div>
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2.5">
                      <Flame className="mt-0.5 h-4 w-4 shrink-0 text-coral" />
                      <p className="text-[11px] font-semibold leading-relaxed text-muted">
                        Streak fleksibel: kalau kelewatan sehari, ada mekanisme pemulihan. Tidak ada tekanan berlebih.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 rounded-2xl border border-line bg-surface p-4">
                    <p className="text-xs font-extrabold text-ink">Ringkasan cepat</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      <span className="chip bg-surface-2 text-muted">{level} {grade}</span>
                      <span className="chip bg-surface-2 text-muted">{goal}</span>
                      <span className="chip bg-surface-2 text-muted">{interests.length} mapel</span>
                      <span className="chip bg-surface-2 text-muted">{dailyGoal} mnt/hari</span>
                      <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                        <Sparkles className="h-3 w-3" /> Adaptif
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-xl items-center justify-between gap-3 border-t border-line pt-4">
            {step > 0 ? (
              <button onClick={() => setStep((value) => value - 1)} className="btn-ghost px-4 py-3 text-sm">
                <ArrowLeft className="h-4 w-4" /> Kembali
              </button>
            ) : (
              <Link href="/" className="btn-ghost px-4 py-3 text-sm">
                <ArrowLeft className="h-4 w-4" /> Nanti saja
              </Link>
            )}
            {step < 3 ? (
              <button
                onClick={() => setStep((value) => value + 1)}
                disabled={!canContinue || (step === 1 && interests.length === 0)}
                className="btn-primary px-6 py-3 text-sm"
              >
                Lanjut <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button onClick={() => void finish()} disabled={saving} className="btn-primary px-6 py-3 text-sm disabled:opacity-60">
                {saving ? "Menyimpan…" : "Selesai & masuk"} <Zap className="h-4 w-4" fill="currentColor" />
              </button>
            )}
          </div>
          {formError && (
            <p role="alert" className="mx-auto mt-3 w-full max-w-xl rounded-xl bg-coral/10 px-3 py-2 text-center text-xs font-bold text-coral">
              {formError}
            </p>
          )}
          <p className="mx-auto mt-3 w-full max-w-xl text-center text-[10px] font-semibold text-muted">
            {name.trim().length >= 2 ? (
              <span className="inline-flex items-center gap-1">
                <Target className="h-3 w-3" /> Profil bisa diubah kapan saja di halaman Profil.
              </span>
            ) : (
              "Data profilmu disimpan aman di akunmu dan bisa diubah kapan saja."
            )}
          </p>
        </main>
      </div>
    </div>
  );
}
