import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  BookOpenCheck,
  BrainCircuit,
  Check,
  ChevronRight,
  Flame,
  GraduationCap,
  HeartHandshake,
  Laptop,
  LayoutDashboard,
  Moon,
  Play,
  Quote,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
  Sun,
  Target,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import { LandingHeader } from "@/components/landing-header";
import { Logo, LogoMark } from "@/components/logo";

const FEATURE_TILES = [
  {
    icon: Sun,
    title: "Tampilan ikut suasana",
    copy: "Pagi terang, malam lembut. Tema, ukuran teks, dan kepadatan informasi menyesuaikan konteks — dan selalu bisa kamu matikan.",
    tone: "#6d5dfc",
  },
  {
    icon: Smartphone,
    title: "Nyaman di layar apa pun",
    copy: "Bottom bar di ponsel, side rail di laptop. Posisi belajarmu tetap sama walau perangkatnya berganti.",
    tone: "#1f7fa8",
  },
  {
    icon: BrainCircuit,
    title: "Kesulitan yang pas",
    copy: "Sistem membaca 5 jawaban terakhir per mapel, lalu menaikkan atau menurunkan tantangan tanpa drama.",
    tone: "#2fa77c",
  },
  {
    icon: Flame,
    title: "Streak yang sehat",
    copy: "Target harian fleksibel, tanpa dark pattern. Belajar karena mau, bukan karena takut kehilangan.",
    tone: "#d9542f",
  },
  {
    icon: GraduationCap,
    title: "Guru tetap pegang kendali",
    copy: "Kelas, kode undangan, pembobotan nilai, topik tersulit, dan penugasan dalam satu dashboard.",
    tone: "#b07800",
  },
  {
    icon: HeartHandshake,
    title: "Orang tua ikut tenang",
    copy: "Kartu ringkas nilai dan progres anak, tanpa perlu menanyakan terus atau membandingkan dengan siswa lain.",
    tone: "#7c5bd6",
  },
];

const STEPS = [
  {
    title: "Kenalan sebentar",
    copy: "Pilih jenjang, mapel, dan tampilan awal. Boleh lewati, semua bisa diubah kapan saja.",
    icon: Wand2,
  },
  {
    title: "Belajar dengan ritme",
    copy: "Ikuti learning path, kerjakan latihan, dan dapatkan XP serta umpan balik instan.",
    icon: Target,
  },
  {
    title: "Tampilan menyesuaikan",
    copy: "Sistem menawarkan adaptasi halus. Kamu yang memutuskan mana yang tetap aktif.",
    icon: Sparkles,
  },
];

const PERSONAS = [
  {
    name: "Dina",
    role: "SMP Kelas 8",
    initials: "DN",
    quote: "Sesi singkat dan tombol besar bikin belajar tetap kebaca walau sedang di angkot.",
    color: "#ff77a8",
  },
  {
    name: "Raka",
    role: "SMA Kelas 11",
    initials: "RK",
    quote: "Belajar malam jadi nyaman karena gelap otomatis, tapi tetap bisa ganti ke terang.",
    color: "#6d5dfc",
  },
  {
    name: "Bu Rina",
    role: "Guru Matematika",
    initials: "BR",
    quote: "Topik dengan tingkat kesalahan tertinggi langsung terlihat, jadi remedialnya tepat sasaran.",
    color: "#2fa77c",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-app">
      <LandingHeader />
      <main>
        <section className="relative overflow-hidden bg-hero">
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" />
          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:px-8 lg:pb-24 lg:pt-20">
            <div className="animate-rise">
              <span className="chip border border-brand/20 bg-brand-soft text-brand-deep dark:border-brand/30 dark:bg-brand/15 dark:text-grape">
                <Sparkles className="h-3.5 w-3.5" />
                Adaptif · Gamifikasi · Gratis
              </span>
              <h1 className="font-display mt-5 text-balance text-[2.55rem] font-extrabold leading-[1.02] tracking-tight text-ink sm:text-6xl lg:text-[4.2rem]">
                Belajar yang{" "}
                <span className="relative inline-block">
                  <span className="relative z-10 bg-gradient-to-r from-brand via-[#8b6cff] to-sky bg-clip-text text-transparent">
                    paham
                  </span>
                  <svg
                    className="absolute -bottom-2 left-0 h-3 w-full text-zest"
                    viewBox="0 0 200 14"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path d="M4 9C40 3 80 3 196 6" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
                  </svg>
                </span>{" "}
                cara kamu belajar.
              </h1>
              <p className="mt-5 max-w-xl text-[15px] font-medium leading-relaxed text-muted sm:text-lg">
                PELAJARIN menyesuaikan materi, tantangan, <em className="not-italic font-bold text-ink">dan tampilannya</em>{" "}
                dengan preferensi, perangkat, progres, serta waktu belajarmu. Untuk siswa SMP & SMA.
              </p>

              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link href="/onboarding" className="btn-primary px-6 py-3.5 text-[15px]">
                  Mulai belajar gratis
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link href="/dashboard" className="btn-ghost px-6 py-3.5 text-[15px]">
                  <Play className="h-4 w-4 text-brand" fill="currentColor" />
                  Coba demo siswa
                </Link>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-2">
                  {[
                    ["DN", "#ff77a8"],
                    ["RK", "#6d5dfc"],
                    ["SR", "#59d9a5"],
                    ["BP", "#ffc94d"],
                  ].map(([initials, color]) => (
                    <span
                      key={initials}
                      className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-app text-[10px] font-extrabold text-white"
                      style={{ background: color }}
                    >
                      {initials}
                    </span>
                  ))}
                </div>
                <p className="text-xs font-semibold leading-snug text-muted">
                  Dirancang bersama siswa, guru, dan orang tua.
                  <br className="hidden sm:block" /> Tanpa iklan, tanpa biaya.
                </p>
              </div>

              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-bold text-muted">
                {["Kontrol adaptasi penuh", "Ramah aksesibilitas", "Bisa dipakai di ponsel"].map((item) => (
                  <span key={item} className="flex items-center gap-1.5">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-mint/20 text-[#1d7a58] dark:text-mint">
                      <Check className="h-3 w-3" strokeWidth={3} />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[480px] lg:max-w-none" aria-hidden="true">
              <div className="absolute -left-10 top-8 h-40 w-40 rounded-full bg-brand/20 blur-3xl" />
              <div className="absolute -right-8 bottom-0 h-44 w-44 rounded-full bg-zest/30 blur-3xl" />

              <div className="animate-float absolute -right-2 -top-5 z-20 hidden w-48 rotate-3 rounded-2xl border border-line bg-surface p-3 shadow-xl sm:block">
                <div className="flex items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-sun/20 text-[#a67c00] dark:text-sun">
                    <Star className="h-4 w-4" fill="currentColor" />
                  </span>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Level global</p>
                    <p className="text-sm font-extrabold leading-none text-ink">13 · Achiever</p>
                  </div>
                </div>
                <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full w-[46%] rounded-full bg-brand" />
                </div>
              </div>

              <div className="animate-float absolute -bottom-4 -left-3 z-20 hidden w-52 rounded-2xl border border-line bg-surface p-3 shadow-xl [animation-delay:1.2s] sm:block">
                <div className="flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Streak minggu ini</p>
                  <Flame className="h-4 w-4 text-coral" fill="currentColor" />
                </div>
                <div className="mt-2 flex gap-1.5">
                  {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                    <span
                      key={day}
                      className={`flex h-6 flex-1 items-center justify-center rounded-md text-[9px] font-extrabold ${
                        day === 6 ? "bg-surface-2 text-muted" : "bg-coral/15 text-coral"
                      }`}
                    >
                      {["S", "S", "R", "K", "J", "S", "M"][day - 1]}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative z-10 mx-auto -rotate-1 rounded-[32px] border border-line bg-surface p-4 shadow-[0_40px_80px_-40px_rgba(30,22,80,0.5)] sm:p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-coral/15 text-coral">
                      <Flame className="h-5 w-5" fill="currentColor" />
                    </span>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Streak</p>
                      <p className="text-sm font-extrabold leading-none text-ink">6 hari berturut</p>
                    </div>
                  </div>
                  <span className="chip bg-surface-2 text-ink">
                    <Zap className="h-3 w-3 text-sun" fill="currentColor" /> 2.280 XP
                  </span>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <div>
                    <p className="text-[11px] font-bold text-muted">Selamat malam, Raka</p>
                    <p className="font-display text-lg font-extrabold leading-tight text-ink">Lanjutkan dari sini</p>
                  </div>
                  <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-surface-2 text-muted">
                    <Moon className="h-4 w-4" />
                  </span>
                </div>

                <div className="mt-3 rounded-2xl bg-gradient-to-br from-brand to-[#8b6cff] p-4 text-white">
                  <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                      <SigmaGlyph />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wide text-white/60">Matematika · Medium</p>
                      <p className="truncate text-sm font-extrabold">Fungsi & Persamaan</p>
                    </div>
                    <ArrowUpRight className="ml-auto h-4 w-4 text-white/70" />
                  </div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/20">
                    <div className="h-full w-[68%] rounded-full bg-zest" />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] font-semibold text-white/70">
                    <span>3 dari 5 pelajaran</span>
                    <span>68%</span>
                  </div>
                </div>

                <div className="mt-3 rounded-2xl border border-line bg-surface-2/60 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-wide text-muted">Latihan cepat · soal 3 dari 5</p>
                  <p className="mt-1 text-[13px] font-bold leading-snug text-ink">
                    Gradien garis yang melalui (2, 3) dan (4, 7) adalah…
                  </p>
                  <div className="mt-2 grid grid-cols-2 gap-1.5">
                    {["1", "2", "3", "4"].map((option) => (
                      <span
                        key={option}
                        className={`rounded-lg border px-2 py-1.5 text-center text-[11px] font-extrabold ${
                          option === "2"
                            ? "border-mint bg-mint/15 text-[#1d7a58] dark:text-mint"
                            : "border-line bg-surface text-muted"
                        }`}
                      >
                        {option}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-2 rounded-2xl bg-surface-2 px-3 py-2">
                  <Target className="h-4 w-4 text-brand" />
                  <div className="flex-1">
                    <div className="flex justify-between text-[9px] font-bold text-muted">
                      <span>Target harian</span>
                      <span>12 / 15 menit</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface">
                      <div className="h-full w-[80%] rounded-full bg-brand" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="animate-pop absolute -bottom-6 -right-2 z-20 flex items-center gap-2 rounded-2xl border border-line bg-surface px-3 py-2 shadow-xl sm:-right-6">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-mint/15 text-[#1d7a58] dark:text-mint">
                  <BadgeCheck className="h-4 w-4" />
                </span>
                <div className="leading-tight">
                  <p className="text-[9px] font-bold uppercase tracking-wide text-muted">Umpan balik</p>
                  <p className="text-[11px] font-extrabold text-ink">+19 XP · jawabanmu tepat</p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative border-t border-line/70 bg-surface/60">
            <div className="mx-auto grid w-full max-w-7xl grid-cols-2 gap-4 px-4 py-5 sm:px-6 md:grid-cols-4 lg:px-8">
              {[
                ["3 mapel", "siap di prototipe"],
                ["6 mapel", "dirancang untuk MVP"],
                ["3 peran", "siswa · guru · orang tua"],
                ["100%", "gratis untuk saat ini"],
              ].map(([value, label]) => (
                <div key={label} className="flex items-center gap-3">
                  <span className="font-display text-xl font-extrabold text-ink sm:text-2xl">{value}</span>
                  <span className="text-[11px] font-semibold leading-tight text-muted">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="fitur" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-2xl">
            <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
              <Sparkles className="h-3.5 w-3.5" /> Bukan template biasa
            </span>
            <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Satu aplikasi, banyak cara nyaman.
            </h2>
            <p className="mt-3 text-sm font-medium leading-relaxed text-muted sm:text-base">
              Adaptasi PELAJARIN punya alasan yang jelas: preferensi, perangkat, progres, dan konteks. Semuanya
              transparan dan bisa kamu kendalikan.
            </p>
          </div>

          <div className="mt-10 grid gap-4 md:grid-cols-6">
            <article className="panel relative overflow-hidden p-5 md:col-span-3 lg:p-6">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                    <Wand2 className="h-3.5 w-3.5" /> UI adaptif
                  </span>
                  <h3 className="font-display mt-3 text-xl font-extrabold text-ink">{FEATURE_TILES[0].title}</h3>
                  <p className="mt-1.5 max-w-sm text-[13px] font-medium leading-relaxed text-muted">{FEATURE_TILES[0].copy}</p>
                </div>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <div className="rounded-2xl border border-line bg-[#fbfaff] p-3">
                  <div className="flex items-center justify-between text-[9px] font-extrabold text-[#6d6f8a]">
                    <span>PAGI</span>
                    <Sun className="h-3.5 w-3.5 text-[#b07800]" />
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="h-2 w-4/5 rounded-full bg-[#e7e4f3]" />
                    <div className="h-2 w-full rounded-full bg-[#e7e4f3]" />
                    <div className="h-6 rounded-lg bg-[#6d5dfc]" />
                    <div className="h-2 w-3/5 rounded-full bg-[#e7e4f3]" />
                  </div>
                </div>
                <div className="rounded-2xl border border-line bg-[#12152a] p-3">
                  <div className="flex items-center justify-between text-[9px] font-extrabold text-[#a0a4c0]">
                    <span>MALAM</span>
                    <Moon className="h-3.5 w-3.5 text-[#b18cff]" />
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="h-2 w-3/4 rounded-full bg-[#2a2f47]" />
                    <div className="h-2 w-full rounded-full bg-[#2a2f47]" />
                    <div className="h-6 rounded-lg bg-[#8b6cff]" />
                    <div className="h-2 w-1/2 rounded-full bg-[#2a2f47]" />
                  </div>
                </div>
              </div>
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2 text-[11px] font-bold text-muted">
                <ShieldCheck className="h-3.5 w-3.5 text-brand" />
                Otomatis, tapi bisa dimatikan per jenis adaptasi.
              </div>
            </article>

            <article className="panel relative overflow-hidden p-5 md:col-span-3 lg:p-6">
              <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
                <BrainCircuit className="h-3.5 w-3.5" /> Kesulitan adaptif
              </span>
              <h3 className="font-display mt-3 text-xl font-extrabold text-ink">{FEATURE_TILES[2].title}</h3>
              <p className="mt-1.5 max-w-md text-[13px] font-medium leading-relaxed text-muted">{FEATURE_TILES[2].copy}</p>
              <div className="mt-5 grid gap-2 sm:grid-cols-3">
                {[
                  ["Easy", "0,9", "#2fa77c"],
                  ["Medium", "1,0", "#b07800"],
                  ["Hard", "1,1", "#c2417a"],
                ].map(([label, weight, color]) => (
                  <div key={label} className="rounded-2xl border border-line bg-surface-2/60 p-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-ink">{label}</span>
                      <span className="text-[10px] font-bold text-muted">{weight}</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface">
                      <div
                        className="h-full rounded-full"
                        style={{ width: label === "Easy" ? "42%" : label === "Medium" ? "68%" : "92%", background: color }}
                      />
                    </div>
                    <p className="mt-1.5 text-[9px] font-bold leading-tight text-muted">
                      {label === "Easy" ? "Ingat & pahami" : label === "Medium" ? "Terapkan & hubungkan" : "Analisis & evaluasi"}
                    </p>
                  </div>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2">
                <span className="text-[11px] font-bold text-muted">5 soal terakhir · akurasi 80%</span>
                <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">Tantangan naik</span>
              </div>
            </article>

            {FEATURE_TILES.slice(3, 6).map((feature, index) => (
              <article key={feature.title} className="panel p-5 md:col-span-2">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl"
                  style={{
                    background: `color-mix(in srgb, ${feature.tone} 14%, transparent)`,
                    color: feature.tone,
                  }}
                >
                  <feature.icon className="h-5 w-5" strokeWidth={2.3} />
                </span>
                <h3 className="font-display mt-3 text-lg font-extrabold leading-tight text-ink">{feature.title}</h3>
                <p className="mt-1.5 text-[12.5px] font-medium leading-relaxed text-muted">{feature.copy}</p>
                {index === 0 && (
                  <div className="mt-4 flex gap-1.5">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <span
                        key={day}
                        className={`flex h-7 flex-1 items-center justify-center rounded-md text-[9px] font-extrabold ${
                          day === 6 ? "bg-surface-2 text-muted" : "bg-coral/15 text-coral"
                        }`}
                      >
                        <Flame className="h-3 w-3" fill="currentColor" />
                      </span>
                    ))}
                  </div>
                )}
                {index === 1 && (
                  <div className="mt-4 flex items-center gap-2">
                    <span className="rounded-lg bg-surface-2 px-2 py-1 text-[10px] font-extrabold text-ink">Kelas 11A</span>
                    <span className="rounded-lg bg-surface-2 px-2 py-1 text-[10px] font-extrabold text-ink">28 aktif</span>
                    <span className="ml-auto flex h-6 w-6 items-center justify-center rounded-full bg-brand text-[9px] font-extrabold text-white">
                      84
                    </span>
                  </div>
                )}
                {index === 2 && (
                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-2 py-1.5 text-[10px] font-bold text-ink">
                      <span className="h-2 w-2 rounded-full bg-brand" /> Matematika <span className="ml-auto text-muted">85,7</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-lg bg-surface-2 px-2 py-1.5 text-[10px] font-bold text-ink">
                      <span className="h-2 w-2 rounded-full bg-mint" /> IPA <span className="ml-auto text-muted">82,4</span>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>

        <section id="cara-kerja" className="border-y border-line bg-surface/50">
          <div className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-xl">
                <span className="chip bg-surface-2 text-muted">
                  <Zap className="h-3.5 w-3.5 text-sun" fill="currentColor" /> Mulai dalam 3 langkah
                </span>
                <h2 className="font-display mt-4 text-balance text-3xl font-extrabold leading-tight tracking-tight text-ink sm:text-4xl">
                  Nggak perlu cincin. Nggak perlu bingung.
                </h2>
              </div>
              <Link href="/onboarding" className="btn-primary w-fit px-5 py-3 text-sm">
                Coba onboarding
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-9 grid gap-3 md:grid-cols-3">
              {STEPS.map((step, index) => (
                <article key={step.title} className="panel group relative overflow-hidden p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-4xl font-extrabold text-line dark:text-line">
                      0{index + 1}
                    </span>
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep transition group-hover:rotate-6 dark:bg-brand/15 dark:text-grape">
                      <step.icon className="h-5 w-5" strokeWidth={2.3} />
                    </span>
                  </div>
                  <h3 className="font-display mt-3 text-xl font-extrabold text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-muted">{step.copy}</p>
                  {index < STEPS.length - 1 && (
                    <ChevronRight className="absolute -right-2 top-1/2 hidden h-5 w-5 -translate-y-1/2 text-line md:block" />
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="peran" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="panel relative overflow-hidden p-6 lg:col-span-1">
              <span className="chip bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                <Users className="h-3.5 w-3.5" /> Tiga peran
              </span>
              <h2 className="font-display mt-4 text-3xl font-extrabold leading-[1.05] tracking-tight text-ink">
                Satu ekosistem, tiga sudut pandang.
              </h2>
              <p className="mt-3 text-[13px] font-medium leading-relaxed text-muted">
                Siswa belajar, guru memantau, orang tua menemani. Kode kelas dan kode tautan menjaga akses tetap
                pada orang yang tepat.
              </p>
              <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-3">
                <LogoMark className="h-10 w-10" />
                <div>
                  <p className="text-xs font-extrabold text-ink">Satu database, peran terpisah</p>
                  <p className="text-[10px] font-semibold text-muted">Privasi terjaga, personalisasi siswa tidak ditampilkan ke guru.</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
              <Link
                href="/dashboard"
                className="panel group flex flex-col justify-between overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/40"
              >
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
                    <BookOpenCheck className="h-5 w-5" />
                  </span>
                  <h3 className="font-display mt-3 text-xl font-extrabold text-ink">Untuk Siswa</h3>
                  <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-muted">
                    Learning path, latihan adaptif, XP, streak, dan tampilan yang menyesuaikan waktu belajar.
                  </p>
                </div>
                <span className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-brand">
                  Buka demo siswa <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                href="/login?role=teacher"
                className="panel group flex flex-col justify-between overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/40"
              >
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sun/20 text-[#a67c00] dark:text-sun">
                    <GraduationCap className="h-5 w-5" />
                  </span>
                  <h3 className="font-display mt-3 text-xl font-extrabold text-ink">Untuk Guru</h3>
                  <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-muted">
                    Ringkasan kelas, topik tersulit, kode kelas, bobot nilai, dan penugasan.
                  </p>
                </div>
                <span className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-brand">
                  Masuk sebagai guru <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>

              <Link
                href="/login?role=parent"
                className="panel group flex flex-col justify-between overflow-hidden p-5 transition hover:-translate-y-0.5 hover:border-brand/40"
              >
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-mint/15 text-[#1d7a58] dark:text-mint">
                    <HeartHandshake className="h-5 w-5" />
                  </span>
                  <h3 className="font-display mt-3 text-xl font-extrabold text-ink">Untuk Orang Tua</h3>
                  <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-muted">
                    Kartu ringkas nilai per mapel, tren, topik lemah, dan keaktifan anak. Hanya baca.
                  </p>
                </div>
                <span className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-brand">
                  Masuk sebagai orang tua <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </Link>

              <div className="panel flex flex-col justify-between overflow-hidden bg-gradient-to-br from-brand to-[#8b6cff] p-5 text-white">
                <div>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-zest">
                    <LayoutDashboard className="h-5 w-5" />
                  </span>
                  <h3 className="font-display mt-3 text-xl font-extrabold">Adaptasi, bukan ilusi</h3>
                  <p className="mt-1 text-[12.5px] font-medium leading-relaxed text-white/75">
                    Setiap perubahan UI punya alasan yang bisa kamu baca, ubah, atau matikan.
                  </p>
                </div>
                <Link href="/settings" className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-zest">
                  Lihat pengaturan <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section id="testimoni" className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="chip bg-surface-2 text-muted">
                <Quote className="h-3.5 w-3.5 text-brand" /> Dari persona riset
              </span>
              <h2 className="font-display mt-4 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                Kebutuhan nyata, bukan asumsi.
              </h2>
            </div>
            <p className="max-w-md text-xs font-medium leading-relaxed text-muted">
              Prototipe ini disusun dari persona siswa SMP–SMA, guru, dan orang tua pada dokumen PRD.
            </p>
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {PERSONAS.map((persona) => (
              <article key={persona.name} className="panel p-5">
                <Quote className="h-5 w-5" style={{ color: persona.color }} />
                <p className="mt-2 text-[13.5px] font-semibold leading-relaxed text-ink">“{persona.quote}”</p>
                <div className="mt-4 flex items-center gap-2.5">
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-full text-[10px] font-extrabold text-white"
                    style={{ background: persona.color }}
                  >
                    {persona.initials}
                  </span>
                  <div className="leading-tight">
                    <p className="text-xs font-extrabold text-ink">{persona.name}</p>
                    <p className="text-[10px] font-semibold text-muted">{persona.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="relative overflow-hidden rounded-[36px] bg-ink px-6 py-12 text-center sm:px-10 lg:py-16">
            <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.12]" />
            <div className="pointer-events-none absolute -left-16 -top-16 h-56 w-56 rounded-full bg-brand/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-zest/20 blur-3xl" />
            <div className="relative mx-auto max-w-2xl">
              <LogoMark className="mx-auto h-14 w-14" />
              <h2 className="font-display mt-5 text-balance text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
                Siap belajar dengan caramu?
              </h2>
              <p className="mx-auto mt-3 max-w-lg text-sm font-medium leading-relaxed text-white/65">
                Mulai dari 5 menit. Nanti PELAJARIN yang menyesuaikan ritme, tantangan, dan tampilannya.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <Link href="/onboarding" className="btn-lime px-6 py-3.5 text-[15px]">
                  Mulai sekarang <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/dashboard"
                  className="btn inline-flex border border-white/15 bg-white/10 px-6 py-3.5 text-[15px] text-white hover:bg-white/15"
                >
                  <Play className="h-4 w-4" fill="currentColor" /> Lihat demo
                </Link>
              </div>
              <p className="mt-4 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] font-semibold text-white/50">
                <span className="flex items-center gap-1"><BellRing className="h-3 w-3" /> Tanpa iklan</span>
                <span className="flex items-center gap-1"><Laptop className="h-3 w-3" /> Tanpa aplikasi tambahan</span>
                <span className="flex items-center gap-1"><ShieldCheck className="h-3 w-3" /> Adaptasi bisa dimatikan</span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-surface/60">
        <div className="mx-auto grid w-full max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr] lg:px-8">
          <div>
            <Logo />
            <p className="mt-3 max-w-xs text-xs font-medium leading-relaxed text-muted">
              Aplikasi pembelajaran gamifikasi dengan UI adaptif. Dibuat untuk siswa SMP & SMA, guru, dan orang tua.
            </p>
            <p className="mt-3 text-[10px] font-semibold text-muted">Prototipe high-fidelity · Data contoh</p>
          </div>
          {[
            { title: "Produk", links: [["Fitur", "#fitur"], ["Cara kerja", "#cara-kerja"], ["Tiga peran", "#peran"], ["Testimoni", "#testimoni"]] },
            { title: "Siswa", links: [["Mulai onboarding", "/onboarding"], ["Demo siswa", "/dashboard"], ["Mata pelajaran", "/subjects"], ["Progres", "/progress"]] },
            { title: "Akses", links: [["Masuk", "/login"], ["Mulai gratis", "/onboarding"], ["Kelas", "/classes"], ["Pengaturan adaptasi", "/settings"]] },
          ].map((column) => (
            <div key={column.title}>
              <p className="label">{column.title}</p>
              <ul className="mt-3 space-y-2">
                {column.links.map(([label, href]) => (
                  <li key={label}>
                    <Link href={href} className="text-xs font-semibold text-muted transition hover:text-ink">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex w-full max-w-7xl flex-col gap-2 px-4 py-4 text-[10px] font-semibold text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
            <p>© 2026 PELAJARIN. Prototipe akademik untuk mata kuliah Multimedia & IMK.</p>
            <p className="flex items-center gap-2">
              Dirancang dengan kontrol pengguna <ShieldCheck className="h-3 w-3" />
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SigmaGlyph() {
  return (
    <span className="font-display text-sm font-extrabold" aria-hidden="true">
      Σ
    </span>
  );
}
