# PELAJARIN (pelajarin-dinamis)

<p align="left">
  <img src="https://img.shields.io/badge/Next.js-App_Router-000000?style=flat-square&logo=nextdotjs&logoColor=white" alt="Next.js App Router" />
  <img src="https://img.shields.io/badge/React-Frontend-149ECA?style=flat-square&logo=react&logoColor=white" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-Full_Stack-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-Database_%26_Auth-3FCF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=flat-square&logo=vercel&logoColor=white" alt="Vercel" />
</p>

Platform web edukasi multi-peran (**Siswa**, **Guru**, dan **Orang Tua**) berbasis **Next.js App Router**, **TypeScript**, dan **Supabase** yang dilengkapi alur belajar per mata pelajaran, latihan dan penilaian, pelacakan progres, fitur gamifikasi, pengelolaan kelas dan tugas, serta penautan akun orang tua ke siswa.

- **Live Demo (Vercel):** [pelajarin-flame.vercel.app](https://pelajarin-flame.vercel.app/)
- **Status:** Active & Deployed on Vercel
- **Dokumentasi Produk:** Lihat [`PRD.md`](./PRD.md)
- **Panduan Database:** Lihat [`supabase/README.md`](./supabase/README.md)

## Ringkasan Proyek

**PELAJARIN (`pelajarin-dinamis`)** memisahkan antarmuka dan proteksi akses untuk tiga peran utama dalam satu aplikasi:

- **Siswa** — menyelesaikan onboarding, mempelajari katalog mata pelajaran, mengerjakan latihan soal, bergabung ke kelas, memantau progres belajar dan gamifikasi, serta menghasilkan kode penautan orang tua.
- **Guru** — memantau ringkasan aktivitas kelas, membuat dan mengelola kelas beserta kode gabung kelas, serta mengelola penugasan.
- **Orang Tua** — menautkan akun ke siswa menggunakan kode penghubung dan memantau ringkasan progres belajar siswa.

## Fitur Utama

- **Autentikasi & Onboarding:** Halaman masuk/daftar (`/login`), pengecekan sesi melalui middleware dan API route, serta alur awal pengguna (`/onboarding`). Tersedia juga modul `src/lib/demo-accounts.ts` untuk dukungan akun demo.
- **Dashboard & Proteksi Peran (Multi-Role):** Pemisahan route group `(app)` untuk siswa, `(teacher)` untuk guru, dan `(parent)` untuk orang tua lengkap dengan `role-guard.tsx` dan `src/lib/auth/page-guard.ts`.
- **Mata Pelajaran & Latihan Interaktif:** Katalog mata pelajaran (`/subjects`, `/subjects/[slug]`), halaman latihan (`/practice/[slug]`), pemeriksaan jawaban dan pengiriman hasil (`check` & `submit`), serta logika penilaian terpusat (`src/lib/grading.ts`).
- **Progres & Gamifikasi:** Halaman progres belajar (`/progress`) dan modul gamifikasi (`src/lib/gamification.ts`, `src/lib/db/gamification.ts`).
- **Manajemen Kelas & Tugas:** Siswa dapat mengakses daftar dan detail kelas (`/classes`), sementara guru memiliki dashboard tersendiri (`/teacher`) untuk manajemen kelas, regenerasi kode kelas, dan pembuatan tugas.
- **Integrasi Orang Tua–Siswa:** Pembuatan kode orang tua dari profil siswa (`/api/profile/parent-code`), penautan siswa (`/api/parent/link-student`), dan ringkasan pantauan (`/parent`).
- **Profil, Pengaturan & Tema:** Halaman `/profile` dan `/settings`, serta skrip pengelolaan tema (`src/components/theme-script.tsx`).
- **Skema Database Terkelola & Skrip Utilitas:** Migrasi SQL awal (`supabase/migrations/0001_initial_schema.sql`), data seed (`supabase/seed-data.ts`), skrip cek database (`scripts/check-db.ts`), seeding (`scripts/seed.ts`), dan smoke test (`scripts/smoke-test.ts`).

## Tech Stack

| Lapisan | Teknologi / Modul | Peran |
| --- | --- | --- |
| Framework | Next.js (App Router) & React | Routing multi-peran, UI, Middleware, dan Server API Routes |
| Bahasa | TypeScript | Type-safety untuk frontend, API route, validasi, dan akses database |
| Styling | CSS & PostCSS (`globals.css`, `postcss.config.mjs`) | Konfigurasi gaya antarmuka dan skrip tema |
| Database & Backend | Supabase (`@supabase/*`) | Penyimpanan persisten, migrasi SQL, dan helper klien `client`/`server`/`admin`/`middleware` |
| Validasi & Linting | `src/lib/validation.ts` & ESLint (`eslint.config.mjs`) | Validasi payload dan pemeriksaan kualitas kode |
| Hosting | Vercel | Deployment produksi dan pembaruan otomatis dari repository GitHub |

> *Catatan: Versi pasti setiap dependensi dapat dilihat di [`package.json`](./package.json).*

## Arsitektur Singkat

```text
Browser (Client Components & Context)
  ├── auth-context.tsx / app-context.tsx
  ├── role-guard.tsx / data-gate.tsx / app-shell.tsx
  └── api-client.ts
           │
           ▼
Next.js Middleware (src/middleware.ts → src/lib/supabase/middleware.ts)
           │
           ▼
App Router Pages (13 halaman) & API Routes (26 endpoint di src/app/api/**)
           │
           ├── Auth & Grading: src/lib/auth/*, src/lib/grading.ts, src/lib/gamification.ts
           ├── Validasi & Mapper: src/lib/validation.ts, src/lib/db/mappers.ts
           └── Data Layer: src/lib/db/* (9 modul query)
           │
           ▼
Supabase Helpers (src/lib/supabase/{client,server,admin,middleware}.ts)
           │
           ▼
Supabase PostgreSQL (supabase/migrations/0001_initial_schema.sql)
```

## Peta Halaman Frontend (13 Halaman)

| Rute | Group / File | Fungsi Utama |
| --- | --- | --- |
| `/` | `src/app/page.tsx` | Halaman utama (landing page) |
| `/login` | `src/app/login/page.tsx` | Halaman login dan registrasi (`login-form.tsx`) |
| `/onboarding` | `src/app/onboarding/page.tsx` | Alur pengaturan awal akun baru |
| `/dashboard` | `src/app/(app)/dashboard/page.tsx` | Dashboard utama siswa |
| `/classes` | `src/app/(app)/classes/page.tsx` | Daftar dan pengelolaan kelas siswa |
| `/subjects` | `src/app/(app)/subjects/page.tsx` | Katalog mata pelajaran |
| `/subjects/[slug]` | `src/app/(app)/subjects/[slug]/page.tsx` | Detail materi dan progres mata pelajaran |
| `/practice/[slug]` | `src/app/(app)/practice/[slug]/page.tsx` | Sesi latihan soal |
| `/progress` | `src/app/(app)/progress/page.tsx` | Ringkasan progres belajar |
| `/profile` | `src/app/(app)/profile/page.tsx` | Profil pengguna dan kode tautan orang tua |
| `/settings` | `src/app/(app)/settings/page.tsx` | Pengaturan akun dan preferensi |
| `/parent` | `src/app/(parent)/parent/page.tsx` | Dashboard orang tua |
| `/teacher` | `src/app/(teacher)/teacher/page.tsx` | Dashboard guru |

## Daftar API Routes (26 Endpoint)

Semua endpoint berada di bawah `src/app/api/`:

- **Autentikasi (`auth/`):** `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`, `/api/auth/register`
- **Katalog (`catalog/`):** `/api/catalog/subjects`
- **Siswa, Dashboard & Onboarding:** `/api/dashboard`, `/api/onboarding`, `/api/progress`, `/api/settings`
- **Profil (`profile/`):** `/api/profile`, `/api/profile/parent-code`
- **Mata Pelajaran (`subjects/`):** `/api/subjects`, `/api/subjects/[slug]`, `/api/subjects/[slug]/progress`
- **Latihan (`practice/`):** `/api/practice/[slug]`, `/api/practice/[slug]/check`, `/api/practice/[slug]/submit`
- **Kelas Siswa (`classes/`):** `/api/classes`, `/api/classes/[id]`
- **Orang Tua (`parent/`):** `/api/parent/link-student`, `/api/parent/overview`
- **Guru (`teacher/`):** `/api/teacher/overview`, `/api/teacher/assignments`, `/api/teacher/classes`, `/api/teacher/classes/[id]`, `/api/teacher/classes/[id]/code`

## Struktur Folder

```text
.
├── public/
│   └── favicon.svg
├── scripts/
│   ├── lib/env.ts                  # Pemuatan environment variable untuk skrip CLI
│   ├── check-db.ts                 # Pengecekan koneksi/status database
│   ├── seed.ts                     # Menjalankan pengisian data awal
│   └── smoke-test.ts               # Pengujian dasar (smoke test) aplikasi/endpoint
├── supabase/
│   ├── migrations/
│   │   └── 0001_initial_schema.sql # Skema database awal
│   ├── seed-data.ts                # Dataset awal untuk seeding
│   └── README.md                   # Petunjuk setup Supabase proyek ini
├── src/
│   ├── middleware.ts               # Middleware sesi/akses Next.js
│   ├── app/
│   │   ├── (app)/                  # Route group siswa (dashboard, classes, subjects, practice, progress, profile, settings)
│   │   ├── (parent)/               # Route group orang tua (/parent)
│   │   ├── (teacher)/              # Route group guru (/teacher)
│   │   ├── api/                    # 26 Next.js API Route handlers
│   │   ├── login/                  # Halaman & form autentikasi
│   │   ├── onboarding/             # Halaman onboarding
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── app-shell.tsx
│   │   ├── data-gate.tsx
│   │   ├── landing-header.tsx
│   │   ├── logo.tsx
│   │   ├── role-guard.tsx
│   │   ├── subject-icon.tsx
│   │   └── theme-script.tsx
│   └── lib/
│       ├── auth/                   # server.ts & page-guard.ts
│       ├── db/                     # 9 modul database (classes, gamification, mappers, parent, practice, progress, subjects, teacher, users)
│       ├── supabase/               # Helper Supabase (admin, client, middleware, server)
│       ├── api-client.ts
│       ├── app-context.tsx
│       ├── auth-context.tsx
│       ├── data.ts
│       ├── demo-accounts.ts
│       ├── gamification.ts
│       ├── grading.ts
│       ├── types.ts
│       ├── use-progress-topics.ts
│       └── validation.ts
├── PRD.md
├── eslint.config.mjs
├── next.config.ts
├── package.json
├── postcss.config.mjs
└── tsconfig.json
```

## Menjalankan Secara Lokal

1. **Pasang dependensi** (dari folder root tempat `package.json` berada):

   ```bash
   npm install
   ```

2. **Siapkan database Supabase & Environment Variables:**
   - Jalankan migrasi pada `supabase/migrations/0001_initial_schema.sql` sesuai petunjuk di [`supabase/README.md`](./supabase/README.md).
   - Buat file `.env.local` di root proyek dan isi seluruh variabel yang dibutuhkan oleh `src/lib/supabase/*.ts` serta `scripts/lib/env.ts` (misalnya kredensial URL dan kunci akses publik/server Supabase sesuai konfigurasi di proyek ini). Jangan pernah melakukan commit file `.env.local` atau kunci rahasia ke Git.

3. **Verifikasi database, isi data awal, dan jalankan pengujian (opsional):**
   Lihat nama alias script di `package.json`, atau jalankan skrip pada folder `scripts/`:
   - `scripts/check-db.ts` — memeriksa kesiapan koneksi dan skema database.
   - `scripts/seed.ts` — mengisi data awal dari `supabase/seed-data.ts`.
   - `scripts/smoke-test.ts` — menjalankan pengecekan fungsi utama.

4. **Jalankan server pengembangan:**

   ```bash
   npm run dev
   ```

   Buka `http://localhost:3000` di browser.

## Deployment di Vercel

Aplikasi ini sudah ter-deploy di Vercel: [pelajarin-flame.vercel.app](https://pelajarin-flame.vercel.app/). Setiap perubahan yang dikirim ke branch produksi di GitHub akan dibangun dan di-deploy ulang secara otomatis oleh Vercel.

Jika ingin men-deploy salinan proyek ini ke akun Vercel sendiri:

1. Fork atau impor repository ini di dashboard Vercel (**Add New → Project**).
2. Pastikan **Framework Preset** adalah **Next.js** dan **Root Directory** mengarah ke folder yang berisi `package.json`.
3. Tambahkan seluruh environment variable Supabase (dan variabel server lain yang dibaca `src/lib/supabase/*`) pada **Settings → Environment Variables**.
4. Klik **Deploy**. Setelah mengubah environment variable, lakukan **Redeploy** agar perubahan diterapkan.

## Pengembang

**Rifky Fadhillah Akbar** — [GitHub @RIFKY26](https://github.com/RIFKY26)
