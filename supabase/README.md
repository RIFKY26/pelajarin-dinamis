# Supabase untuk PELAJARIN

Skema, RPC atomik, dan Row Level Security berada di satu file: `migrations/0001_initial_schema.sql`.

## Setup (sekali)

1. Buat proyek di <https://supabase.com/dashboard>.
2. **SQL Editor** → New query → tempel isi `migrations/0001_initial_schema.sql` → **Run**.
3. **Project Settings → API**: salin *Project URL*, *anon key*, dan *service_role key*.
4. Salin `.env.example` menjadi `.env.local` lalu isi:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   SUPABASE_SERVICE_ROLE_KEY=...      # rahasia, jangan diberi prefix NEXT_PUBLIC_
   SEED_DEMO_PASSWORD=...             # min. 8 karakter, password semua akun demo
   ```
5. **Authentication → Providers → Email**: matikan *Confirm email* (untuk dev) dan, disarankan, matikan
   *Allow new users to sign up*. Pendaftaran berjalan lewat `POST /api/auth/register` (server, service role)
   sehingga role tidak bisa dipalsukan dari klien.
6. Jalankan:
   ```bash
   npm run db:check    # cek env + semua tabel + fungsi
   npm run db:seed     # aman diulang
   npm run dev
   ```

## Akun demo (password = `SEED_DEMO_PASSWORD`)

| Peran | Email | Catatan |
|---|---|---|
| Siswa | `raka@pelajarin.id` | 2 kelas (Matematika 11A, IPA 11), kode orang tua `RAKA-2X7K` |
| Guru | `rina@pelajarin.id` | Matematika 11A / 11B / 10C |
| Orang tua | `andi@pelajarin.id` | tertaut ke Raka dan Nadia |

Akun pendukung (siswa: nadia, bima, sari, dimas.p, alya; guru: dimas, ayu, hendra, sinta, ratna) memakai password yang sama.
Kode kelas demo untuk gabung kelas: `ENG11-XYZ` (Bahasa Inggris, belum diikuti Raka).

## Ringkasan keamanan

- RLS aktif di **semua** tabel `public`; anon hanya boleh membaca katalog `subjects`.
- Kolom `role` tidak bisa diubah pengguna (grant kolom + trigger). Role hanya dibaca dari `app_metadata`
  (hanya bisa ditulis service role), bukan `user_metadata`.
- Tabel `questions` (berisi kunci jawaban) tidak punya grant/policy untuk klien; soal dibaca lewat view
  `questions_public` tanpa `answer_index` dan `explanation`.
- Skor, XP, level, streak, progres, dan badge ditulis hanya oleh RPC `submit_practice_attempt` (satu transaksi).
- Tabel `student_stats`, `user_progress`, `practice_*`, `xp_events`, dll. tidak punya policy INSERT/UPDATE untuk klien.
- Guru hanya melihat siswa di kelas miliknya (dan hanya data mapel kelas tersebut); orang tua hanya anak yang tertaut.
- `user_settings` (tema/adaptasi) hanya terbaca pemiliknya.

## Aturan bisnis yang dipilih (di luar PRD yang eksplisit)

- **Anti-farming XP:** XP jawaban benar untuk soal yang sama hanya sekali per hari (WIB); XP penyelesaian sekali per
  aktivitas per hari. Percobaan ulang tetap tercatat, tetapi hanya percobaan pertama yang masuk nilai akademik (NL-7).
- **Nilai aktivitas** dibulatkan satu desimal (NL-2); `scoreActivity` di TS dan SQL disinkronkan.
- **Progres mapel:** +`round(akurasi/20)` poin per latihan, +3 per materi selesai (maks. 100).
- **Materi selesai** memberi XP materi sekali.
- Umpan balik per soal memakai `check_answer` (tidak menulis apa pun); penilaian resmi hanya di submit.
