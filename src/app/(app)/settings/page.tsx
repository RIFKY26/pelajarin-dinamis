"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Check,
  Clock,
  Compass,
  Eye,
  Layers,
  LayoutGrid,
  Monitor,
  Moon,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Sun,
  Target,
  Wand2,
  Wifi,
  type LucideIcon,
} from "lucide-react";
import { useApp, type AdaptationSettings, type HomeMode, type TextSize, type Theme } from "@/lib/app-context";

const THEMES: Array<{ value: Theme; title: string; copy: string; icon: LucideIcon }> = [
  { value: "light", title: "Terang", copy: "Cerah dan bersih", icon: Sun },
  { value: "dark", title: "Gelap", copy: "Lembut untuk malam", icon: Moon },
  { value: "auto", title: "Otomatis", copy: "Ikut waktu akses", icon: Wand2 },
];

const TEXT_SIZES: Array<{ value: TextSize; label: string; sample: string; className: string }> = [
  { value: "sm", label: "Kecil", sample: "Aa", className: "text-base" },
  { value: "md", label: "Nyaman", sample: "Aa", className: "text-xl" },
  { value: "lg", label: "Besar", sample: "Aa", className: "text-2xl" },
];

const MODES: Array<{ value: HomeMode; title: string; copy: string; icon: LucideIcon }> = [
  { value: "seimbang", title: "Seimbang", copy: "Beranda lengkap dengan porsi seimbang.", icon: LayoutGrid },
  { value: "fokus", title: "Fokus ringkas", copy: "Konten sedikit, tombol besar, kompetisi disembunyikan.", icon: Target },
  { value: "eksplorasi", title: "Eksplorasi penuh", copy: "Materi lengkap, analitik, dan lebih banyak konteks.", icon: Compass },
];

const ADAPTATION_ITEMS: Array<{
  key: keyof AdaptationSettings;
  title: string;
  copy: string;
  icon: LucideIcon;
  tone: string;
}> = [
  {
    key: "theme",
    title: "Tema & warna",
    copy: "Menyesuaikan terang/gelap dan kontras tanpa mengubah identitas visual.",
    icon: Sun,
    tone: "#6d5dfc",
  },
  {
    key: "layout",
    title: "Tata letak & navigasi",
    copy: "Bottom bar di layar sempit, sidebar di layar lebar. Jumlah kolom kartu ikut menyesuaikan.",
    icon: Layers,
    tone: "#1f7fa8",
  },
  {
    key: "content",
    title: "Rekomendasi konten",
    copy: "Kesulitan soal dan saran materi mengikuti progres per mapel, bukan performa global.",
    icon: Target,
    tone: "#2fa77c",
  },
  {
    key: "context",
    title: "Konteks waktu & sesi",
    copy: "Pagi/siang/malam dan pola sesi mengubah urutan serta kepadatan beranda secara halus.",
    icon: Clock,
    tone: "#d9542f",
  },
];

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${
        checked ? "bg-brand" : "bg-line"
      }`}
    >
      <span
        className={`absolute top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white shadow-sm transition-transform ${
          checked ? "translate-x-[22px]" : "translate-x-0.5"
        }`}
      >
        {checked && <Check className="h-3 w-3 text-brand" strokeWidth={3} />}
      </span>
    </button>
  );
}

export default function SettingsPage() {
  const {
    settings,
    setTheme,
    setTextSize,
    setHomeMode,
    toggleAdaptation,
    setDailyGoal,
    resetSettings,
    resolvedTheme,
    isNight,
    dailyGoal,
    notify,
  } = useApp();
  const [width, setWidth] = useState(0);

  useEffect(() => {
    const update = () => setWidth(window.innerWidth);
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const activeCount = Object.values(settings.adaptations).filter(Boolean).length;
  const isWide = width >= 1024;
  const deviceLabel = width === 0 ? "Menyesuaikan layar" : isWide ? "Desktop / tablet lebar" : width >= 640 ? "Tablet" : "Ponsel";

  const reasons = [
    {
      key: "theme",
      title: "Tema & warna",
      icon: resolvedTheme === "dark" ? Moon : Sun,
      text:
        settings.theme === "auto"
          ? settings.adaptations.context
            ? isNight
              ? "Sekarang malam, jadi tema gelap dipakai otomatis. Rangkuman ringan dinaikkan."
              : "Sekarang pagi/siang, jadi tema terang dipakai otomatis."
            : "Tema otomatis menunggu adaptasi konteks yang sedang dimatikan. Tampilan memakai preferensi manual."
          : `Tema dipilih manual: ${settings.theme === "dark" ? "gelap" : "terang"}. Pilihan manual selalu menang.`,
      enabled: settings.adaptations.theme,
    },
    {
      key: "layout",
      title: "Tata letak & navigasi",
      icon: isWide ? Monitor : Smartphone,
      text: isWide
        ? "Layar lebar: sidebar kiri dan grid kartu lebih lebar dipakai."
        : `Layar ${deviceLabel.toLowerCase()}: bottom bar dan kartu satu kolom dipakai agar mudah dijangkau.`,
      enabled: settings.adaptations.layout,
    },
    {
      key: "content",
      title: "Kesulitan & rekomendasi",
      icon: Target,
      text: settings.adaptations.content
        ? "Tingkat tantangan dan saran berikutnya dievaluasi dari minimal 5 soal terakhir per mapel."
        : "Rekomendasi konten dinonaktifkan. Semua mapel memakai urutan default.",
      enabled: settings.adaptations.content,
    },
    {
      key: "context",
      title: "Konteks waktu & sesi",
      icon: Clock,
      text: settings.adaptations.context
        ? isNight
          ? "Sesi malam: konten ringan dan review dinaikkan, modul ujian diturunkan."
          : "Sesi pagi/siang: latihan dan ujian diprioritaskan di bagian atas beranda."
        : "Adaptasi konteks dimatikan. Urutan beranda hanya mengikuti pilihan manualmu.",
      enabled: settings.adaptations.context,
    },
  ];

  return (
    <div className="space-y-4">
      <section className="panel relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape">
              <Wand2 className="h-5 w-5" />
            </span>
            <div>
              <h2 className="font-display text-xl font-extrabold leading-tight text-ink sm:text-2xl">
                Kendali penuh atas tampilan
              </h2>
              <p className="mt-1 max-w-xl text-[12.5px] font-medium leading-relaxed text-muted">
                Semua adaptasi aktif secara default, tetapi kamu bisa melihat alasannya, mengubah manual, atau
                mematikan per jenis. Tidak ada perubahan mendadak tanpa penjelasan.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <span className="chip bg-mint/15 text-[#1d7a58] dark:text-mint">
              <Check className="h-3 w-3" strokeWidth={3} /> {activeCount} dari 4 aktif
            </span>
            <button onClick={resetSettings} className="btn-ghost px-3 py-2 text-[11px]">
              <RotateCcw className="h-3.5 w-3.5" /> Reset
            </button>
          </div>
        </div>
      </section>

      <div className="grid gap-3 lg:grid-cols-[1.35fr_1fr]">
        <div className="space-y-3">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Preferensi eksplisit</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Tema dan tipografi</h3>
              </div>
              <span className="chip bg-surface-2 text-muted">
                <Eye className="h-3 w-3" /> Langsung diterapkan
              </span>
            </div>

            <div className="mt-3 grid grid-cols-3 gap-2">
              {THEMES.map((theme) => {
                const active = settings.theme === theme.value;
                return (
                  <button
                    key={theme.value}
                    onClick={() => setTheme(theme.value)}
                    className={`rounded-2xl border-2 p-2.5 text-left transition ${
                      active ? "border-brand bg-brand-soft/40 dark:bg-brand/10" : "border-line bg-surface hover:border-brand/40"
                    }`}
                    aria-pressed={active}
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
                    <span className="mt-1.5 flex items-center gap-1.5">
                      <theme.icon className="h-3 w-3 text-muted" />
                      <span className="text-[11px] font-extrabold text-ink">{theme.title}</span>
                      {active && <Check className="ml-auto h-3 w-3 text-brand" strokeWidth={3} />}
                    </span>
                    <span className="mt-0.5 block text-[9px] font-semibold leading-tight text-muted">{theme.copy}</span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 rounded-2xl border border-line bg-surface-2/40 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[11px] font-extrabold text-ink">Ukuran teks</p>
                <span className="text-[9px] font-bold text-muted">3 tingkat · dukungan skala sistem</span>
              </div>
              <div className="mt-2 grid grid-cols-3 gap-2">
                {TEXT_SIZES.map((size) => (
                  <button
                    key={size.value}
                    onClick={() => setTextSize(size.value)}
                    className={`rounded-xl border-2 py-2.5 transition ${
                      settings.textSize === size.value
                        ? "border-brand bg-surface"
                        : "border-line bg-surface hover:border-brand/40"
                    }`}
                    aria-pressed={settings.textSize === size.value}
                  >
                    <span className={`font-display block font-extrabold text-ink ${size.className}`}>{size.sample}</span>
                    <span className="text-[9px] font-bold text-muted">{size.label}</span>
                  </button>
                ))}
              </div>
              <div className="mt-2.5 rounded-xl bg-surface p-3 ring-1 ring-line">
                <p className="text-[11.5px] font-semibold leading-relaxed text-ink">
                  Materi tetap terbaca jelas di ponsel, tablet, maupun desktop. Tidak ada informasi yang hanya
                  dibedakan lewat warna.
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[9px] font-bold text-muted">
                  <span className="flex items-center gap-1 rounded-md bg-mint/15 px-1.5 py-0.5 text-[#1d7a58] dark:text-mint">
                    <Check className="h-2.5 w-2.5" strokeWidth={3} /> Kontras WCAG AA
                  </span>
                  <span className="flex items-center gap-1 rounded-md bg-surface-2 px-1.5 py-0.5">
                    <Eye className="h-2.5 w-2.5" /> Target sentuh besar
                  </span>
                </div>
              </div>
            </div>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Mode beranda</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Seberapa ramai tampilannya?</h3>
              </div>
              <span className="chip bg-surface-2 text-muted">
                <LayoutGrid className="h-3 w-3" /> Manual
              </span>
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              {MODES.map((mode) => {
                const active = settings.homeMode === mode.value;
                return (
                  <button
                    key={mode.value}
                    onClick={() => setHomeMode(mode.value)}
                    className={`rounded-2xl border-2 p-3 text-left transition ${
                      active ? "border-brand bg-brand-soft/40 dark:bg-brand/10" : "border-line bg-surface hover:border-brand/40"
                    }`}
                    aria-pressed={active}
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-xl ${
                        active ? "bg-brand text-white" : "bg-surface-2 text-muted"
                      }`}
                    >
                      <mode.icon className="h-4 w-4" />
                    </span>
                    <span className="mt-2 flex items-center gap-1.5 text-[11px] font-extrabold text-ink">
                      {mode.title}
                      {active && <Check className="h-3 w-3 text-brand" strokeWidth={3} />}
                    </span>
                    <span className="mt-0.5 block text-[9.5px] font-semibold leading-relaxed text-muted">{mode.copy}</span>
                  </button>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] font-semibold leading-relaxed text-muted">
              Pilihan manual selalu menimpa adaptasi otomatis. Mode fokus tetap menyisakan akses ke semua fitur
              lewat navigasi.
            </p>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Target harian</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Fleksibel, tanpa tekanan</h3>
              </div>
              <span className="chip bg-surface-2 text-muted">
                <Clock className="h-3 w-3" /> {dailyGoal} menit
              </span>
            </div>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[5, 10, 15, 20].map((minutes) => (
                <button
                  key={minutes}
                  onClick={() => setDailyGoal(minutes)}
                  className={`rounded-xl border-2 py-2.5 text-[11px] font-extrabold transition ${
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
            <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-surface-2 px-3 py-2">
              <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand" />
              <p className="text-[10px] font-semibold leading-relaxed text-muted">
                Streak punya mekanisme pemulihan. Tidak ada notifikasi yang memaksa atau menghukum berlebihan.
              </p>
            </div>
          </section>
        </div>

        <div className="space-y-3">
          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Kontrol adaptasi</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Aktifkan per jenis</h3>
              </div>
              <span className="chip bg-surface-2 text-muted">{activeCount}/4 aktif</span>
            </div>
            <div className="mt-3 space-y-2">
              {ADAPTATION_ITEMS.map((item) => {
                const enabled = settings.adaptations[item.key];
                return (
                  <div
                    key={item.key}
                    className={`rounded-2xl border p-3 transition ${
                      enabled ? "border-line bg-surface" : "border-line bg-surface-2/40"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                        style={{
                          background: `color-mix(in srgb, ${item.tone} 14%, transparent)`,
                          color: item.tone,
                        }}
                      >
                        <item.icon className="h-4 w-4" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className={`text-[11.5px] font-extrabold ${enabled ? "text-ink" : "text-muted"}`}>
                          {item.title}
                        </p>
                        <p className="mt-0.5 text-[9.5px] font-semibold leading-relaxed text-muted">{item.copy}</p>
                      </div>
                      <Switch
                        checked={enabled}
                        onChange={() => toggleAdaptation(item.key)}
                        label={`${enabled ? "Matikan" : "Aktifkan"} ${item.title}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <p className="mt-2 text-[10px] font-semibold leading-relaxed text-muted">
              Mematikan satu jenis tidak mematikan yang lain. Kamu tetap bisa mengubah tema dan mode beranda secara
              manual.
            </p>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="label">Transparansi</p>
                <h3 className="font-display mt-0.5 text-lg font-extrabold text-ink">Mengapa tampilan ini berubah?</h3>
              </div>
              <Sparkles className="h-4 w-4 text-brand" />
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-surface-2 px-3 py-2">
              <Monitor className="h-3.5 w-3.5 text-muted" />
              <p className="text-[10px] font-bold text-muted">
                Perangkat terdeteksi: <span className="text-ink">{deviceLabel}</span>
              </p>
              <span className="ml-auto flex items-center gap-1 text-[9px] font-bold text-[#1d7a58] dark:text-mint">
                <Wifi className="h-3 w-3" /> aktif
              </span>
            </div>
            <div className="mt-2 space-y-2">
              {reasons.map((reason) => (
                <div key={reason.key} className="flex items-start gap-2.5 rounded-xl border border-line px-3 py-2.5">
                  <span
                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                      reason.enabled
                        ? "bg-brand-soft text-brand-deep dark:bg-brand/15 dark:text-grape"
                        : "bg-surface-2 text-muted"
                    }`}
                  >
                    <reason.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <p className="text-[10.5px] font-extrabold text-ink">{reason.title}</p>
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-[8px] font-extrabold ${
                          reason.enabled
                            ? "bg-mint/15 text-[#1d7a58] dark:text-mint"
                            : "bg-surface-2 text-muted"
                        }`}
                      >
                        {reason.enabled ? "Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[9.5px] font-semibold leading-relaxed text-muted">{reason.text}</p>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/dashboard" className="mt-3 flex items-center justify-between rounded-xl bg-surface-2 px-3 py-2.5 text-[10px] font-extrabold text-ink transition hover:bg-brand-soft dark:hover:bg-brand/15">
              Lihat hasilnya di beranda
              <span aria-hidden>→</span>
            </Link>
          </section>

          <section className="panel p-4 sm:p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand" />
              <p className="text-[11px] font-extrabold text-ink">Privasi & data</p>
            </div>
            <p className="mt-1.5 text-[10px] font-semibold leading-relaxed text-muted">
              Preferensi adaptasi disimpan di perangkat ini untuk demo. Pada MVP, data mengikuti persetujuan orang
              tua/wali dan akses berbasis peran.
            </p>
            <button
              onClick={() => notify("Data demo tidak dihapus. Akun dan data nyata dikelola pada MVP.", "info")}
              className="mt-3 w-full rounded-xl border border-line px-3 py-2 text-[10px] font-extrabold text-muted transition hover:text-ink"
            >
              Pelajari pengelolaan data
            </button>
          </section>
        </div>
      </div>

      <div className="panel flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 text-muted" />
          <p className="text-[10.5px] font-semibold text-muted">
            Kembalikan tema, ukuran teks, mode beranda, dan adaptasi ke pengaturan awal.
          </p>
        </div>
        <button onClick={resetSettings} className="btn-ghost px-4 py-2.5 text-xs">
          Kembalikan ke default
        </button>
      </div>
    </div>
  );
}
