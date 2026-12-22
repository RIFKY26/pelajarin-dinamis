# PRD: PELAJARIN — Aplikasi Pembelajaran Gamifikasi dengan UI Adaptif

Versi 0.9 (Draft) · 6 Desember 2026 · Tim: Rafi Ahmad Al Farisi, Rifky Fadhillah Akbar · Basis: dokumen Reverse Engineering & Perancangan Aplikasi Pembelajaran dengan UI Adaptif

## 1. Ringkasan Produk

**PELAJARIN** adalah aplikasi pembelajaran bergaya gamifikasi (terinspirasi Duolingo) untuk siswa SMP dan SMA, dengan pembeda utama: **adaptasi tidak hanya pada materi dan tingkat kesulitan, tetapi juga pada antarmuka** (tema, tipografi, susunan beranda, navigasi, dan kepadatan informasi) berdasarkan preferensi, perangkat, progres belajar, serta konteks penggunaan (waktu dan situasi).

Produk dikembangkan dalam dua fase: **Fase 1** prototipe interaktif high-fidelity di Figma untuk divalidasi lewat usability test, lalu **Fase 2** MVP berupa **website responsif** (web-first, tanpa aplikasi mobile native) yang melayani tiga peran: siswa, guru (dashboard guru), dan orang tua (dashboard orang tua).

### Identitas dan Keputusan Kunci

| Aspek            | Keputusan                                                                                                                                |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Nama produk      | PELAJARIN                                                                                                                                |
| Identitas visual | Ilustrasi vektor buku terbuka dengan figur orang                                                                                         |
| Platform         | Website responsif (ponsel, tablet, desktop)                                                                                              |
| Tech stack       | Next.js                                                                                                                                  |
| Model bisnis     | Gratis untuk saat ini                                                                                                                    |
| Adaptasi UI      | Aktif secara default; pengguna dapat mematikannya per jenis adaptasi                                                                     |
| Peran pengguna   | Siswa, guru, orang tua                                                                                                                   |
| Mapel prototipe  | Matematika, IPA, Bahasa Inggris (dipilih karena jawabannya objektif dan mudah dibuat bertingkat untuk XP, level, dan umpan balik instan) |
| Konten prototipe | Materi dan soal di-generate sebagai data contoh                                                                                          |
| Konten MVP       | Materi dan soal dibuat guru; sistem menggamifikasinya secara otomatis                                                                    |
| Acuan kurikulum  | Kurikulum nasional Indonesia yang berlaku saat ini                                                                                       |

## 2. Latar Belakang dan Masalah

- Aplikasi belajar populer (Ruangguru, Duolingo) sudah mengadaptasi alur dan tingkat kesulitan materi, tetapi UI-nya relatif statis.
- Aplikasi hiburan (Netflix, Spotify) sudah matang dalam personalisasi susunan konten dan tata letak lintas perangkat, namun belum diterapkan pada konteks belajar.
- Siswa SMP-SMA punya preferensi visual, tingkat fokus, dan kebiasaan belajar yang beragam (belajar di perjalanan vs. di rumah, pagi vs. malam).
- Gamifikasi efektif menjaga keterlibatan, tetapi elemen kompetitif yang selalu tampil bisa menjadi beban pada kondisi tertentu.

**Pernyataan masalah:** siswa mendapat pengalaman belajar yang sama di semua kondisi, sehingga kenyamanan, keterbacaan, dan keterlibatan tidak optimal.

## 3. Tujuan dan Non-Tujuan

### Tujuan

1. Menyediakan pengalaman belajar gamifikasi yang menjaga kebiasaan belajar harian (retensi).
2. Menghadirkan adaptasi UI yang terukur lebih baik daripada UI statis (efektivitas, efisiensi, kepuasan).
3. Memisahkan dengan jelas adaptasi **konten** (kesulitan, rekomendasi) dari adaptasi **visual/layout**.
4. Memberi siswa kendali penuh atas adaptasi otomatis (transparan dan dapat dimatikan).
5. Menyediakan dashboard guru agar guru dapat membuka kelas, memantau progres, mengidentifikasi topik sulit, dan memberi penugasan.
6. Menyediakan dashboard orang tua berbentuk kartu agar orang tua dapat memantau progres dan nilai anak per mapel.
7. Menjalankan Fase 1 dan Fase 2 dengan satu fondasi desain agar prototipe dapat dilanjutkan ke MVP.

### Non-Tujuan (versi awal)

- Bukan pengganti kurikulum atau platform kelas virtual penuh (tanpa video live, tanpa ujian resmi).
- Tidak memakai lokasi GPS presisi; konteks tempat disimpulkan dari sinyal ringan (orientasi, konektivitas, pola sesi).
- Tidak ada fitur pembayaran/langganan; PELAJARIN gratis untuk saat ini.
- Tidak mengembangkan aplikasi mobile native (Android/iOS); fokus pada website responsif yang nyaman di ponsel, tablet, dan desktop.
- Tidak ada fitur sosial terbuka (chat bebas) karena pengguna adalah anak di bawah umur.

## 4. Target Pengguna

**Pengguna utama:** siswa SMP (kelas 7-9) dan SMA (kelas 10-12), usia sekitar 12-18 tahun.

**Pengguna kedua:** guru SMP/SMA yang memantau progres siswa dan mengelola kelas melalui dashboard guru.

| Persona                   | Deskripsi                                                                               | Kebutuhan utama                                                                |
| ------------------------- | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Dina, SMP kelas 8         | Belajar pakai ponsel, sering sambil bepergian, mudah teralihkan                         | Sesi singkat, tombol besar, motivasi lewat streak dan XP                       |
| Raka, SMA kelas 11        | Persiapan ujian, belajar malam di rumah, kadang pakai tablet/laptop                     | Latihan soal bertingkat, progres jelas, tampilan nyaman di malam hari          |
| Sari, SMA kelas 10        | Sensitif pada keterbacaan (teks kecil, kontras)                                         | Kontrol ukuran teks dan tema, navigasi konsisten                               |
| Bu Rina, guru SMP/SMA     | Mengajar beberapa kelas, ingin memantau progres siswa tanpa menambah beban administrasi | Ringkasan kelas, topik yang sulit, penugasan, laporan progres                  |
| Pak Andi, orang tua siswa | Sibuk bekerja, ingin tahu perkembangan belajar anak tanpa harus bertanya terus          | Kartu ringkas nilai per mapel, daftar mapel yang diikuti anak, progres terbaru |

**Pengguna ketiga:** orang tua/wali siswa yang memantau progres anak melalui dashboard orang tua (hanya baca).

## 5. Prinsip Produk

1. **Adaptasi punya alasan jelas:** setiap perubahan UI terhubung dengan satu input yang spesifik.
2. **Konsisten:** pola navigasi dan identitas komponen tetap dikenali setelah adaptasi.
3. **Pengguna berkuasa:** semua adaptasi otomatis bisa dilihat alasannya, diubah, atau dimatikan.
4. **Tidak agresif:** sistem menawarkan dan melakukan perubahan halus, bukan merombak layar tiba-tiba.
5. **Belajar dulu, gim kemudian:** gamifikasi mendukung tujuan belajar, bukan sebaliknya.

## 6. Ruang Lingkup dan Fase

|          | Fase 1: Prototipe                                                                                                | Fase 2: MVP                                                                 |
| -------- | ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Output   | Prototipe Figma high-fidelity, interaktif (frame ponsel, tablet, desktop; termasuk dashboard guru dan orang tua) | Website responsif (Next.js) yang berfungsi untuk siswa, guru, dan orang tua |
| Data     | Materi dan soal di-generate, data dummy, skenario terskrip                                                       | Data nyata, akun, penyimpanan progres; konten dibuat guru                   |
| Adaptasi | Disimulasikan (toggle/skenario)                                                                                  | Dihitung otomatis oleh aturan (rule-based)                                  |
| Tujuan   | Validasi konsep dan usability                                                                                    | Validasi retensi dan hasil belajar                                          |
| Mapel    | 3 mapel contoh: Matematika, IPA, Bahasa Inggris                                                                  | 6 mapel: ditambah Bahasa Indonesia, IPS, Informatika                        |

## 7. Kebutuhan Fungsional

Prioritas: **P0** wajib untuk prototipe, **P1** wajib untuk MVP, **P2** setelah MVP.

### 7.1 Onboarding dan Profil Belajar

| ID   | Kebutuhan                                                                             | Prioritas |
| ---- | ------------------------------------------------------------------------------------- | --------- |
| ON-1 | Pilih jenjang (SMP/SMA) dan kelas                                                     | P0        |
| ON-2 | Pilih mapel yang diminati dan tujuan belajar (mis. persiapan ujian, memperkuat dasar) | P0        |
| ON-3 | Pilih preferensi tampilan awal: tema terang/gelap/otomatis, ukuran teks               | P0        |
| ON-4 | Kuesioner singkat kebiasaan belajar (waktu belajar, lokasi umum, perangkat)           | P0        |
| ON-5 | Tes penempatan singkat untuk menentukan titik awal materi                             | P1        |
| ON-6 | Persetujuan data dan privasi, termasuk persetujuan orang tua/wali sesuai usia         | P1        |
| ON-7 | Memasukkan kode kelas dari guru (dapat dilewati dan dimasukkan kemudian)              | P0        |

### 7.2 Gamifikasi

| ID   | Kebutuhan                                                                                            | Prioritas |
| ---- | ---------------------------------------------------------------------------------------------------- | --------- |
| GM-1 | Learning path: unit dan level berurutan per mapel                                                    | P0        |
| GM-2 | XP gabungan (XP penyelesaian + XP jawaban benar), ditampilkan setelah aktivitas selesai (lihat 7.10) | P0        |
| GM-3 | Streak harian dan pengingat belajar (notifikasi web/email)                                           | P0        |
| GM-4 | Target harian yang bisa diatur (mis. 5/10/15 menit)                                                  | P0        |
| GM-5 | Badge pencapaian (lihat 7.10)                                                                        | P1        |
| GM-6 | Liga/leaderboard mingguan dengan nama samaran, bersifat opt-in                                       | P1        |
| GM-7 | Umpan balik instan per soal (benar/salah, penjelasan singkat)                                        | P0        |
| GM-8 | Mekanisme pemulihan streak agar tidak menghukum berlebihan                                           | P2        |

Catatan desain: karena pengguna adalah anak-anak dan remaja, hindari dark pattern (tekanan berlebih, rasa takut kehilangan yang agresif).

### 7.3 Materi dan Latihan Adaptif (adaptasi konten)

| ID   | Kebutuhan                                                                                                                                                                            | Prioritas                 |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------- |
| MT-1 | Halaman materi (rangkuman teks, gambar/diagram, video singkat)                                                                                                                       | P0                        |
| MT-2 | Latihan, kuis, dan ujian mendukung semua tipe soal: pilihan ganda, pilihan ganda kompleks, benar/salah, isian singkat, menjodohkan, mengurutkan, dan esai/uraian (esai dinilai guru) | P0                        |
| MT-3 | Penyesuaian tingkat kesulitan (Easy, Medium, Hard) berdasarkan akurasi jawaban per mapel (lihat 7.10)                                                                                | P0 (simulasi), P1 (nyata) |
| MT-4 | Rekomendasi materi berikutnya berdasarkan progres dan topik lemah                                                                                                                    | P1                        |
| MT-5 | Mode remedial: ulangi topik yang sering salah dengan penjelasan alternatif                                                                                                           | P1                        |
| MT-6 | Mode micro-learning (konten singkat teks/audio)                                                                                                                                      | P1                        |
| MT-7 | Bank soal berdasarkan mapel, topik, dan tingkat kesulitan                                                                                                                            | P1                        |
| MT-8 | Materi dan soal prototipe di-generate sebagai data contoh; pada MVP konten dibuat oleh guru (lihat DG-7 dan DG-13)                                                                   | P0                        |

### 7.4 UI Adaptif (adaptasi antarmuka)

| ID   | Kebutuhan                                                                                                 | Prioritas         |
| ---- | --------------------------------------------------------------------------------------------------------- | ----------------- |
| UI-1 | Tema dan warna: terang, gelap, otomatis                                                                   | P0                |
| UI-2 | Tipografi: ukuran teks dan kontras yang dapat disesuaikan                                                 | P0                |
| UI-3 | Beranda adaptif: urutan baris dan ukuran kartu menyesuaikan prioritas dan waktu                           | P0                |
| UI-4 | Navigasi adaptif: bottom bar pada layar sempit/portrait, side rail/sidebar pada landscape dan layar lebar | P0                |
| UI-5 | Mode Fokus Ringkas: tombol besar, konten micro-learning, elemen kompetitif disembunyikan                  | P0                |
| UI-6 | Mode Eksplorasi Penuh: panel materi lengkap, diagram, diskusi, leaderboard                                | P0                |
| UI-7 | Penyesuaian berdasarkan waktu (lihat Bagian 8)                                                            | P0 (simulasi), P1 |
| UI-8 | Website responsif lintas ukuran layar (breakpoint ponsel, tablet, desktop)                                | P0                |

### 7.5 Kontrol dan Transparansi Personalisasi

| ID   | Kebutuhan                                                                                            | Prioritas |
| ---- | ---------------------------------------------------------------------------------------------------- | --------- |
| CT-1 | Halaman Pengaturan Adaptasi: aktif/nonaktif per jenis adaptasi (tema, layout, konten, konteks)       | P0        |
| CT-2 | Penjelasan singkat "mengapa tampilan ini berubah"                                                    | P0        |
| CT-3 | Tombol "kembalikan ke tampilan default"                                                              | P0        |
| CT-4 | Pengaturan manual selalu menimpa adaptasi otomatis                                                   | P0        |
| CT-5 | Notifikasi lembut saat adaptasi baru diterapkan, dengan opsi batal                                   | P1        |
| CT-6 | Semua adaptasi aktif secara default; onboarding menjelaskan hal ini dan menawarkan cara mematikannya | P0        |

### 7.6 Profil dan Progres

| ID   | Kebutuhan                                                                                                                                                                                                 | Prioritas |
| ---- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| PR-1 | Ringkasan progres per mapel dan topik                                                                                                                                                                     | P0        |
| PR-2 | Riwayat aktivitas, XP, streak, dan badge                                                                                                                                                                  | P0        |
| PR-3 | Akun (daftar/masuk) pada database lokal; data dapat diakses dari beberapa perangkat selama terhubung ke server lokal yang sama. Sinkronisasi lintas perangkat melalui cloud dipertimbangkan setelah pilot | P1        |
| PR-4 | Hapus akun dan data                                                                                                                                                                                       | P1        |

### 7.7 Dashboard Guru

Dashboard guru berjalan di website yang sama (peran terpisah), dengan desktop dan tablet sebagai penggunaan utama dan tetap dapat dibuka di ponsel.

| ID    | Kebutuhan                                                                                                                                                                                                                                                                                                                                                                                                                 | Prioritas               |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------- |
| DG-1  | Autentikasi guru dan akses berbasis peran (role-based access)                                                                                                                                                                                                                                                                                                                                                             | P1                      |
| DG-2  | Membuka dan mengelola kelas per mapel dan semester, termasuk men-generate, melihat, dan men-generate ulang kode kelas (lihat 7.8)                                                                                                                                                                                                                                                                                         | P0 (alur prototipe), P1 |
| DG-3  | Ringkasan kelas: jumlah siswa aktif, rata-rata progres, penyelesaian latihan, streak kelas                                                                                                                                                                                                                                                                                                                                | P0                      |
| DG-4  | Detail progres per siswa: progres per mapel/topik, riwayat latihan, topik lemah, nilai akhir berbobot (lihat 7.11)                                                                                                                                                                                                                                                                                                        | P0                      |
| DG-5  | Analitik topik dan soal: topik dengan tingkat kesalahan tertinggi, soal yang paling sering salah                                                                                                                                                                                                                                                                                                                          | P0                      |
| DG-6  | Penugasan: guru menugaskan materi/latihan ke kelas atau siswa tertentu                                                                                                                                                                                                                                                                                                                                                    | P1                      |
| DG-7  | Guru membuat materi dan soal sendiri; hasilnya otomatis digamifikasi oleh sistem                                                                                                                                                                                                                                                                                                                                          | P1                      |
| DG-8  | Ekspor laporan progres (CSV/PDF)                                                                                                                                                                                                                                                                                                                                                                                          | P1                      |
| DG-9  | Dashboard responsif (desktop dan tablet utama, ponsel didukung)                                                                                                                                                                                                                                                                                                                                                           | P0                      |
| DG-10 | Privasi: guru hanya melihat siswa di kelasnya; data personalisasi UI siswa (mis. preferensi tampilan) tidak ditampilkan                                                                                                                                                                                                                                                                                                   | P0                      |
| DG-11 | Pengumuman dan umpan balik dari guru ke siswa                                                                                                                                                                                                                                                                                                                                                                             | P2                      |
| DG-12 | Pengaturan kelas: guru dapat menonaktifkan elemen kompetitif (mis. liga) untuk kelasnya                                                                                                                                                                                                                                                                                                                                   | P2                      |
| DG-13 | Editor soal: semua tipe soal (lihat MT-2), kunci jawaban, penjelasan, topik, dan tingkat kesulitan (Easy, Medium, atau Hard) yang diisi guru; tingkat tersebut menentukan XP jawaban benar dan pemilihan soal secara adaptif, dan sistem juga memberi umpan balik instan (lihat 7.10)                                                                                                                                     | P1                      |
| DG-14 | Guru mengunggah materi berformat teks, DOCX, atau PDF yang dapat dibaca sistem (PDF berbasis teks, bukan hasil pindai gambar); sistem membaca isinya, menampilkannya di learning path kelas, dan materi dapat dipasangkan dengan latihan. File yang tidak dapat dibaca ditolak dengan pesan yang jelas                                                                                                                    | P1                      |
| DG-15 | Guru mapel mengisi pembobotan tiga komponen nilai (latihan, kuis, ujian) untuk kelasnya (total bobot 100%); bobot ditetapkan di awal semester dan tidak dapat diubah selama satu semester penuh (6 bulan); sistem menghitung nilai akhir sebagai gabungan nilai komponen dikali bobotnya (nilai tiap komponen dihitung dengan bobot kesulitan soal, lihat 7.11), dan hasilnya ditampilkan di dashboard guru dan orang tua | P0                      |
| DG-16 | Materi dan soal buatan guru bersifat privat: hanya dipakai di kelas guru pembuatnya dan tidak dapat dibagikan ke guru lain                                                                                                                                                                                                                                                                                                | P1                      |

### 7.8 Kelas, Kode Kelas, dan Penautan Orang Tua

Satu **kelas** mewakili satu mapel pada satu jenjang/kelas dalam satu semester yang diajar seorang guru. Siswa bergabung ke kelas dengan memasukkan **kode kelas** dari guru. Mapel yang tersedia mengacu pada kurikulum nasional Indonesia yang berlaku saat ini sesuai jenjang dan kelas. Setiap siswa juga memiliki satu **kode tautan orang tua** yang dimasukkan orang tua di dashboard orang tua untuk menautkan akunnya ke anak.

| ID    | Kebutuhan                                                                                                                                                                                                                    | Prioritas |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| KU-1  | Guru membuka kelas: menentukan jenjang/kelas, mapel, semester, serta bobot nilai (lihat DG-15)                                                                                                                               | P0        |
| KU-2  | Guru men-generate kode kelas untuk setiap kelas/mapel yang dibuka                                                                                                                                                            | P0        |
| KU-3  | Guru dapat men-generate ulang kode kelas kapan saja (tombol generate ulang) untuk mengantisipasi kode bocor; kode lama tidak berlaku lagi untuk pendaftaran baru, sedangkan siswa yang sudah bergabung tetap berada di kelas | P0        |
| KU-4  | Guru selalu dapat melihat kode kelas yang aktif di dashboard-nya; kode berlaku tanpa kedaluwarsa sampai guru men-generate ulang, dan riwayat kode lama tidak ditampilkan                                                     | P0        |
| KU-5  | Siswa wajib memasukkan kode kelas dari guru untuk masuk ke kelas                                                                                                                                                             | P0        |
| KU-6  | Siswa dapat menukarkan (redeem) kode dari beberapa kelas/mapel sepanjang mapel tersebut termasuk kurikulum jenjang dan kelasnya; siswa tidak dapat bergabung ke dua kelas dengan mapel yang sama dalam satu semester         | P0        |
| KU-7  | Setiap siswa memiliki satu kode tautan orang tua, dibuat otomatis dan ditampilkan di profil siswa; kode berlaku tanpa kedaluwarsa sampai siswa membuat kode baru, dan kode lama tidak berlaku lagi                           | P0        |
| KU-8  | Orang tua memasukkan kode tautan dari siswa di dashboard orang tua untuk menautkan akun ke anak; setelah tertaut, orang tua melihat semua kelas/mapel yang diikuti anak. Cukup satu orang tua/wali (ayah atau ibu) per anak  | P0        |
| KU-9  | Orang tua dengan lebih dari satu anak memasukkan satu kode per anak dan berpindah antar anak lewat dropdown/daftar                                                                                                           | P0        |
| KU-10 | Validasi kode dengan pesan jelas: kode tidak valid, sudah tertaut, mapel di luar kurikulum, mapel sudah terdaftar pada semester ini, atau anak sudah tertaut ke akun orang tua lain                                          | P0        |
| KU-11 | Siswa tetap dapat belajar mandiri tanpa kelas; bergabung ke kelas membuat progres terlihat oleh guru, dan tertaut ke orang tua membuat progres terlihat oleh orang tua                                                       | P1        |
| KU-12 | Siswa dapat melihat daftar kelas yang diikuti, keluar dari kelas, serta melihat dan mencabut tautan orang tua; guru dapat mengeluarkan siswa dari kelasnya                                                                   | P1        |

Ringkasan aturan:

| Peran     | Cara masuk                                                           | Aturan                                                                                                                                                 |
| --------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Guru      | Membuka kelas lalu men-generate kode kelas                           | Dapat generate ulang kapan saja bila kode bocor; kode aktif selalu dapat dilihat guru                                                                  |
| Siswa     | Memasukkan kode kelas dari guru; menerima satu kode tautan orang tua | Boleh banyak kelas/mapel sesuai kurikulum jenjang dan kelasnya, tetapi tidak boleh mapel yang sama dalam satu semester; boleh membuat kode tautan baru |
| Orang tua | Memasukkan kode tautan dari siswa di dashboard orang tua             | Satu kode per anak; boleh lebih dari satu anak (dropdown/daftar); satu anak hanya tertaut ke satu orang tua/wali                                       |

### 7.9 Dashboard Orang Tua

Dashboard orang tua bersifat hanya baca dan menampilkan progres anak dalam layout kartu (cards).

| ID    | Kebutuhan                                                                                                                                                                                                                                                                            | Prioritas |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| OT-1  | Akun dan login orang tua dengan peran terpisah                                                                                                                                                                                                                                       | P1        |
| OT-2  | Menautkan akun ke anak dengan memasukkan kode tautan dari siswa (lihat KU-7 sampai KU-9)                                                                                                                                                                                             | P0        |
| OT-3  | Dashboard setiap anak berbentuk kartu: satu kartu ringkasan anak dan satu kartu untuk setiap mapel                                                                                                                                                                                   | P0        |
| OT-4  | Kartu mapel menampilkan nama mapel, guru pengampu, nilai akhir (hasil pembobotan guru mapel, lihat 7.11), progres belajar, dan aktivitas terakhir                                                                                                                                    | P0        |
| OT-5  | Kartu ringkasan anak menampilkan daftar mapel yang diikuti, rata-rata nilai keseluruhan, keaktifan belajar mingguan (streak), dan topik yang perlu diperkuat                                                                                                                         | P0        |
| OT-6  | Detail per mapel (klik kartu): riwayat nilai latihan, soal yang salah, tren, dan status tugas dari guru                                                                                                                                                                              | P1        |
| OT-7  | Hanya baca: orang tua tidak dapat mengubah data belajar anak                                                                                                                                                                                                                         | P0        |
| OT-8  | Privasi: hanya data anak yang tertaut; tanpa perbandingan dengan siswa lain; data personalisasi UI anak tidak ditampilkan                                                                                                                                                            | P0        |
| OT-9  | Dashboard responsif dan mengikuti pengaturan tampilan (tema, ukuran teks)                                                                                                                                                                                                            | P0        |
| OT-10 | Ringkasan mingguan melalui email/notifikasi web                                                                                                                                                                                                                                      | P2        |
| OT-11 | Pengalih anak (dropdown/daftar) di bagian atas dashboard; setiap anak memiliki dashboard sendiri                                                                                                                                                                                     | P0        |
| OT-12 | Menampilkan kondisi belajar anak apa adanya dan lengkap: nilai akhir tiap mapel beserta nilai tiap komponen, riwayat latihan dan soal yang salah, tren, topik lemah dan kuat, keaktifan (streak, waktu belajar), kelas dan guru, serta status penyelesaian materi, tanpa penyaringan | P0        |

### 7.10 Sistem Gamifikasi dan Kesulitan Adaptif

Bagian ini menjadi dasar perancangan aplikasi dan implementasi backend. Nilai-nilai di bawah adalah aturan awal yang dapat disetel setelah pengujian. XP dan level mengukur keterlibatan dan tidak dipakai untuk menghitung nilai akademik; nilai dihitung terpisah (lihat 7.11).

**A. Kesulitan adaptif**

Setiap soal diberi tingkat kesulitan oleh guru (atau di-generate pada prototipe). Sistem memilih soal berdasarkan kemampuan siswa **per mata pelajaran**, bukan performa global, karena kemampuan Matematika belum tentu mencerminkan kemampuan Bahasa Inggris.

| Tingkat | Karakteristik soal                                             | Indikator kemampuan     |
| ------- | -------------------------------------------------------------- | ----------------------- |
| Easy    | Mengingat definisi dan memahami konsep dasar                   | Pemahaman dasar         |
| Medium  | Menghubungkan dan menerapkan konsep                            | Pemahaman dan penerapan |
| Hard    | Menganalisis, mengevaluasi, dan menyelesaikan masalah kompleks | Analisis dan penalaran  |

Aturan penyesuaian, dievaluasi dari minimal 5 soal terakhir agar tidak terlalu dipengaruhi satu jawaban:

| Akurasi         | Tindakan                          |
| --------------- | --------------------------------- |
| 80% atau lebih  | Tingkat kesulitan dapat dinaikkan |
| 50% sampai 79%  | Tingkat kesulitan dipertahankan   |
| Kurang dari 50% | Tingkat kesulitan diturunkan      |

**B. Experience Points (Combined XP)**

Siswa mendapat XP dari dua komponen: XP penyelesaian (diberikan setelah seluruh aktivitas selesai, terlepas dari jumlah jawaban benar) dan XP jawaban (tambahan untuk setiap jawaban benar; jawaban salah tidak mendapat XP tambahan).

| Aktivitas | XP penyelesaian | XP jawaban Easy | XP jawaban Medium | XP jawaban Hard |
| --------- | --------------- | --------------- | ----------------- | --------------- |
| Latihan   | 5               | 2               | 4                 | 6               |
| Kuis      | 10              | 4               | 6                 | 8               |
| Ujian     | 20              | 8               | 12                | 16              |

Rumus:

- XP total = XP penyelesaian + XP jawaban
- XP jawaban = jumlah dari (XP soal ke-i x C ke-i), dengan C = 1 jika jawaban benar dan 0 jika salah

Contoh: latihan 5 soal (2 Easy, 2 Medium, 1 Hard), siswa menjawab benar 2 Easy, 1 Medium, 1 Hard.

| Komponen     | Perhitungan           | XP    |
| ------------ | --------------------- | ----- |
| Penyelesaian | Menyelesaikan latihan | 5     |
| Easy         | 2 x 2 XP              | 4     |
| Medium       | 1 x 4 XP              | 4     |
| Hard         | 1 x 6 XP              | 6     |
| Total        |                       | 19 XP |

**C. Level global**

XP dari seluruh aktivitas dan mata pelajaran diakumulasikan. Level global menggambarkan konsistensi dan keterlibatan, bukan hanya kemampuan akademik. Kurva dibuat landai di awal (level pertama cepat tercapai agar siswa baru merasa progres) lalu naik bertahap tanpa melonjak.

| Level      | Total XP (batas bawah) | Rank        |
| ---------- | ---------------------- | ----------- |
| 1          | 0                      | Beginner    |
| 2          | 50                     | Beginner    |
| 3          | 120                    | Beginner    |
| 4          | 210                    | Beginner    |
| 5          | 340                    | Beginner    |
| 6          | 500                    | Explorer    |
| 7          | 650                    | Explorer    |
| 8          | 830                    | Explorer    |
| 9          | 1.040                  | Explorer    |
| 10         | 1.260                  | Explorer    |
| 11         | 1.500                  | Achiever    |
| 12         | 1.770                  | Achiever    |
| 13         | 2.060                  | Achiever    |
| 14         | 2.360                  | Achiever    |
| 15         | 2.670                  | Achiever    |
| 16         | 3.000                  | Expert      |
| 17         | 3.360                  | Expert      |
| 18         | 3.740                  | Expert      |
| 19         | 4.140                  | Expert      |
| 20         | 4.560                  | Expert      |
| 21         | 5.000                  | Master      |
| 22         | 5.460                  | Master      |
| 23         | 5.940                  | Master      |
| 24         | 6.440                  | Master      |
| 25         | 6.960                  | Master      |
| 26         | 7.500                  | Grandmaster |
| 27 ke atas | +600 XP per level      | Grandmaster |

Batas rank tetap sama dengan rancangan awal (500, 1.500, 3.000, 5.000, 7.500 XP).

Perkiraan kasar laju belajar: siswa yang mengerjakan sekitar 2 latihan per hari (sekitar 35-40 XP) pada 25 hari aktif per bulan memperoleh sekitar 1.000 XP per bulan. Dengan laju itu, Explorer tercapai dalam sekitar 2 minggu, Achiever sekitar 1,5 bulan, Expert sekitar 3 bulan, Master sekitar 5 bulan, dan Grandmaster sekitar 7-8 bulan (kurang lebih satu tahun ajaran). Angka ini perlu disetel setelah ada data penggunaan nyata.

**D. Level per mata pelajaran**

Setiap mapel punya XP dan level sendiri, dihitung dari aktivitas pada mapel tersebut. Karena XP siswa terbagi ke beberapa mapel, batas XP level mapel dibuat sekitar 25-35% lebih rendah daripada level global pada tingkat yang sama sehingga level mapel terasa lebih cepat naik. Level mapel dipakai untuk menampilkan progres dan merekomendasikan materi atau latihan berikutnya.

| Level      | XP mapel (batas bawah) | Kategori   |
| ---------- | ---------------------- | ---------- |
| 1          | 0                      | Pemula     |
| 2          | 40                     | Pemula     |
| 3          | 90                     | Pemula     |
| 4          | 150                    | Berkembang |
| 5          | 230                    | Berkembang |
| 6          | 330                    | Berkembang |
| 7          | 450                    | Menengah   |
| 8          | 590                    | Menengah   |
| 9          | 750                    | Menengah   |
| 10         | 930                    | Mahir      |
| 11         | 1.130                  | Mahir      |
| 12 ke atas | +300 XP per level      | Mahir      |

**E. Aturan sistem**

| ID   | Aturan                                                                                                                                                | Prioritas         |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| GX-1 | XP penyelesaian diberikan setelah seluruh aktivitas selesai; XP jawaban diberikan per soal yang dijawab benar                                         | P0                |
| GX-2 | Tingkat kesulitan dievaluasi dari minimal 5 soal terakhir per mapel untuk naik, tetap, atau turun; berlaku pada latihan, kuis, dan ujian              | P0 (simulasi), P1 |
| GX-3 | Seluruh XP diakumulasikan untuk level global                                                                                                          | P0                |
| GX-4 | XP per mapel dicatat terpisah untuk level mapel                                                                                                       | P0                |
| GX-5 | Percobaan ulang diperbolehkan, tetapi XP hanya diberikan satu kali untuk soal yang sama dalam aktivitas yang sama (mencegah XP farming)               | P1                |
| GX-6 | Level tidak pernah turun karena XP yang sudah diperoleh bersifat permanen                                                                             | P0                |
| GX-7 | Achievement/badge berdasarkan pencapaian, mis. menyelesaikan 10 latihan, akurasi minimal 90%, atau ujian tanpa kesalahan                              | P1                |
| GX-8 | XP global dan XP mapel tidak dijumlahkan dua kali: keduanya berasal dari satu sumber transaksi XP yang sama dan hanya dibedakan cakupan pencatatannya | P0                |
| GX-9 | Soal esai/uraian dinilai guru; XP jawaban dan akurasi dihitung setelah dinilai                                                                        | P1                |

**F. Alur gamifikasi**

1. Siswa memilih mata pelajaran.
2. Sistem menentukan tingkat kesulitan awal (mis. dari tes penempatan, ON-5).
3. Siswa mengerjakan soal.
4. Sistem mengevaluasi jawaban dan akurasi.
5. XP diperoleh: XP penyelesaian + XP jawaban benar.
6. Sistem mengevaluasi kesulitan: naik, tetap, atau turun.
7. Level global dan level mapel diperbarui.
8. Achievement diberikan dan progres diperbarui.

### 7.11 Perhitungan Nilai Komponen dan Nilai Akhir

Nilai akademik yang tampil di dashboard guru dan orang tua dihitung terpisah dari XP dan level. Karena kesulitan soal bersifat adaptif, dua siswa pada aktivitas yang sama dapat menerima campuran soal yang berbeda. Persentase benar biasa merugikan siswa yang mendapat soal lebih sulit (soal sulit lebih sering salah, tetapi benarnya lebih bernilai). Karena itu, nilai dihitung dengan **bobot kesulitan** terhadap **poin maksimum acuan yang tetap**, bukan sekadar persentase benar.

**Bobot kesulitan**

| Tingkat | Bobot (w) | Nilai bila semua soal tingkat ini dijawab benar |
| ------- | --------- | ----------------------------------------------- |
| Easy    | 0,9       | 90                                              |
| Medium  | 1,0       | 100                                             |
| Hard    | 1,1       | 110, dibatasi maksimum 100                      |

**Rumus**

- Skor soal ke-i = w ke-i x s ke-i, dengan s = 1 jika jawaban benar dan 0 jika salah. Untuk esai/uraian, s adalah proporsi skor 0 sampai 1 yang diberikan guru. Batas maksimum 100 diterapkan setelah nilai aktivitas dihitung.
- Nilai aktivitas = min(100, jumlah skor soal / N x 100), dengan N = jumlah soal pada aktivitas tersebut (poin maksimum acuan = N x 1,0, yaitu semua soal setara Medium).
- Nilai komponen (latihan, kuis, ujian) = rata-rata nilai aktivitas pada komponen tersebut; setiap aktivitas berbobot sama.
- Nilai akhir = jumlah dari (nilai komponen x bobot komponen), dengan bobot komponen yang ditetapkan guru (DG-15).

**Contoh 1 (satu latihan, 5 soal)**

| Siswa | Soal yang diterima       | Jawaban benar            | Persentase benar | Nilai aktivitas                                  |
| ----- | ------------------------ | ------------------------ | ---------------- | ------------------------------------------------ |
| A     | 2 Easy, 2 Medium, 1 Hard | 2 Easy, 1 Medium, 1 Hard | 80%              | (2 x 0,9 + 1 x 1,0 + 1 x 1,1) / 5 x 100 = **78** |
| B     | 5 Hard                   | 4 Hard                   | 80%              | (4 x 1,1) / 5 x 100 = **88**                     |
| C     | 5 Easy                   | 4 Easy                   | 80%              | (4 x 0,9) / 5 x 100 = **72**                     |
| D     | 5 Easy                   | 5 Easy                   | 100%             | (5 x 0,9) / 5 x 100 = **90**                     |

Pada akurasi yang sama (80%), siswa B yang mengerjakan soal sulit mendapat nilai lebih tinggi daripada siswa C yang mengerjakan soal mudah. Selisih antartingkat sengaja dibuat ringan: siswa D yang benar semua pada soal Easy (90) hanya sedikit di atas siswa B (88). Bobot akan diuji lewat simulasi beberapa kombinasi soal sebelum dianggap final.

**Contoh 2 (nilai akhir)**: bobot komponen guru: latihan 20%, kuis 30%, ujian 50%. Nilai komponen siswa: latihan 76, kuis 85, ujian 90. Nilai akhir = 76 x 0,2 + 85 x 0,3 + 90 x 0,5 = 15,2 + 25,5 + 45 = **85,7**.

**Contoh 3 (nilai sementara)**: bobot latihan 30%, kuis 30%, ujian 40%. Nilai latihan 90, kuis belum ada, ujian 80. Nilai sementara = (90 x 30 + 80 x 40) / (30 + 40) = **84,29**, ditampilkan dengan label "sementara".

| ID    | Kebutuhan                                                                                                                                                                                                                                                                                                    | Prioritas |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| NL-1  | Setiap soal membawa bobot kesulitan sesuai tingkat (Easy, Medium, Hard) yang diisi guru pada editor soal (DG-13) atau di-generate pada prototipe                                                                                                                                                             | P0        |
| NL-2  | Nilai aktivitas, nilai komponen, dan nilai akhir dihitung dengan rumus di atas; nilai ditampilkan dengan satu angka desimal                                                                                                                                                                                  | P0        |
| NL-3  | Bobot kesulitan (0,9 / 1,0 / 1,1) dan batas nilai 100 berlaku sama untuk semua kelas dan tidak dapat diubah guru, agar nilai antar kelas dan antar guru konsisten; bobot komponen tetap diatur guru (DG-15)                                                                                                  | P0        |
| NL-4  | Nilai tidak dipengaruhi XP, level, streak, atau badge; sebaliknya nilai tidak mengubah XP                                                                                                                                                                                                                    | P0        |
| NL-5  | Bila suatu komponen belum memiliki aktivitas yang dinilai, nilai akhir ditampilkan sebagai nilai sementara: bobot komponen yang sudah ada dinormalisasi menjadi 100% dan diberi label "sementara". Bila semua komponen belum memiliki nilai, tampilkan "Belum ada nilai" (bukan 0 dan bukan nilai sementara) | P0        |
| NL-6  | Dashboard guru dan orang tua menampilkan rincian di balik nilai komponen: jumlah soal dan jumlah benar per tingkat kesulitan                                                                                                                                                                                 | P0        |
| NL-7  | Nilai akademik hanya memakai percobaan pertama pada suatu aktivitas. Percobaan ulang tetap tersedia untuk belajar dan evaluasi pribadi siswa, tetapi tidak mengubah nilai; XP mengikuti aturan anti-farming GX-5 (aturan nilai dan aturan XP berdiri sendiri karena tujuannya berbeda)                       | P1        |
| NL-8  | Aktivitas yang memuat esai berstatus "menunggu penilaian" dan belum masuk perhitungan sampai guru selesai menilai (sejalan dengan GX-9)                                                                                                                                                                      | P1        |
| NL-9  | Editor soal menampilkan panduan penentuan tingkat kesulitan berdasarkan tingkat kognitif (lihat 7.10 bagian A): Easy = mengingat dan memahami; Medium = menerapkan dan menghubungkan konsep; Hard = menganalisis dan mengevaluasi                                                                            | P1        |
| NL-10 | Nilai sebagian (parsial) untuk pilihan ganda kompleks dan menjodohkan, yaitu s = jumlah butir benar / jumlah butir (contoh 3 dari 4 butir benar: s = 0,75); XP jawaban tetap benar penuh atau salah                                                                                                          | P2        |

## 8. Aturan Adaptasi (Input ke Output)

Adaptasi dibagi menjadi tiga tipe: **eksplisit** (dipilih pengguna), **perangkat** (otomatis, risiko rendah), dan **kontekstual** (disimpulkan sistem, selalu dapat dimatikan).

| Input                                                    | Tipe        | Output UI                                                                         | Output konten                            |
| -------------------------------------------------------- | ----------- | --------------------------------------------------------------------------------- | ---------------------------------------- |
| Preferensi tema                                          | Eksplisit   | Tema terang/gelap/otomatis                                                        | n/a                                      |
| Preferensi ukuran teks                                   | Eksplisit   | Skala tipografi dan kontras                                                       | n/a                                      |
| Ukuran layar dan orientasi                               | Perangkat   | Bottom bar atau side rail, jumlah kolom kartu                                     | n/a                                      |
| Progres dan hasil latihan                                | Perilaku    | Kartu progres dan rekomendasi di beranda                                          | Tingkat kesulitan, urutan soal, remedial |
| Waktu akses: pagi/siang                                  | Kontekstual | Modul latihan/ujian dan progress bar di bagian atas beranda                       | Soal bertingkat kesulitan adaptif        |
| Waktu akses: malam                                       | Kontekstual | Dark mode otomatis, rangkuman dan konten ringan dinaikkan, modul ujian diturunkan | Rekomendasi materi ringan dan review     |
| Pola sesi singkat/berpindah-pindah (mis. saat bepergian) | Kontekstual | Mode Fokus Ringkas                                                                | Micro-learning                           |
| Sesi panjang di lingkungan stabil                        | Kontekstual | Mode Eksplorasi Penuh                                                             | Materi lengkap, diskusi                  |

Aturan umum:

- Adaptasi kontekstual hanya mengubah **urutan dan kepadatan**, tidak menghilangkan fitur utama dari jangkauan navigasi.
- Perubahan besar pada layout dibatasi frekuensinya (mis. maksimal satu kali per sesi) agar tidak membingungkan.
- Pada MVP, mesin adaptasi berbasis aturan (rule-based) yang dapat dijelaskan; model machine learning dipertimbangkan setelah data cukup.

## 9. Alur Pengguna Utama

1. **Siswa baru:** buka aplikasi, onboarding (jenjang, mapel, preferensi tampilan, kebiasaan belajar), memasukkan kode kelas dari guru (dapat dilewati), tes penempatan, beranda.
2. **Sesi harian:** beranda, lanjutkan learning path, latihan soal, umpan balik dan XP, update streak, ringkasan sesi.
3. **Belajar malam:** dark mode otomatis, beranda menonjolkan rangkuman/konten ringan, latihan opsional.
4. **Berganti ukuran layar:** putar ponsel ke landscape atau buka website di laptop, navigasi dan layout bertransformasi, posisi belajar tetap sama.
5. **Mengubah adaptasi:** Pengaturan, Adaptasi, matikan salah satu jenis atau reset ke default.
6. **Guru memantau kelas:** masuk ke dashboard, buka kelas per mapel, generate kode kelas dan bagikan ke siswa (dapat generate ulang bila kode bocor), lihat ringkasan kelas, telusuri topik sulit dan detail siswa, beri penugasan, ekspor laporan.
7. **Orang tua memantau anak:** daftar/masuk, masukkan kode tautan dari anak (dilihat di profil siswa), lihat kartu ringkasan anak dan kartu per mapel, ganti anak lewat dropdown bila memiliki lebih dari satu anak.

## 10. Kebutuhan Non-Fungsional

| Aspek                    | Target                                                                                                                                                                        |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Performa                 | Waktu muat layar utama di bawah 2 detik pada jaringan 4G; transisi adaptasi tanpa berkedip                                                                                    |
| Aksesibilitas            | Kontras minimal WCAG AA, ukuran target sentuh yang memadai, dukungan skala teks sistem                                                                                        |
| Keterbacaan              | Skala teks minimal 3 tingkat; tidak ada informasi hanya lewat warna                                                                                                           |
| Privasi dan keamanan     | Kepatuhan UU Pelindungan Data Pribadi, data minimal, persetujuan orang tua/wali untuk pengguna di bawah umur, enkripsi data, pembatasan akses guru hanya ke siswa di kelasnya |
| Kualitas perangkat lunak | Mengacu ISO/IEC 25010 (kinerja, kompatibilitas, keandalan)                                                                                                                    |
| Offline                  | Dukungan terbatas lewat Progressive Web App (PWA), setelah MVP (P2)                                                                                                           |
| Kompatibilitas           | Browser modern (Chrome, Safari, Firefox, Edge) pada desktop, tablet, dan ponsel; tata letak responsif                                                                         |
| Bahasa                   | Bahasa Indonesia untuk versi awal                                                                                                                                             |

## 11. Metrik Keberhasilan

**Usability (mengacu ISO 9241-11), UI statis vs adaptif:**

- Efektivitas: persentase tugas selesai (mencari materi, membuka materi, menemukan latihan, mengubah tampilan, menemukan progres).
- Efisiensi: waktu penyelesaian tugas dan jumlah klik.
- Kepuasan: skor System Usability Scale (SUS) dan umpan balik kualitatif.

**Produk (MVP, ditetapkan targetnya setelah baseline):**

- Retensi D1, D7, D30.
- Rata-rata hari aktif per minggu dan panjang streak.
- Penyelesaian sesi latihan.
- Peningkatan akurasi pada topik remedial.
- Persentase pengguna yang mempertahankan adaptasi aktif (indikator penerimaan) dan yang mematikannya (indikator gangguan).

**Dashboard guru:**

- Jumlah guru aktif mingguan dan kelas yang dibuat.
- Frekuensi pemakaian ringkasan kelas dan fitur penugasan.
- Waktu yang dibutuhkan guru menemukan topik sulit (uji usability, SUS untuk guru).

**Dashboard orang tua:**

- Persentase orang tua yang berhasil menautkan kode pada percobaan pertama.
- Frekuensi kunjungan dashboard per minggu.
- Waktu orang tua menemukan nilai per mapel anak (uji usability).

## 12. Rencana Evaluasi Prototipe

- Metode: A/B testing antara beranda **default (kontrol)** dan **adaptif**, dengan skenario tugas yang sama.
- Peserta: siswa SMP dan SMA, ditambah beberapa guru dan orang tua untuk menguji dashboard masing-masing, dengan persetujuan partisipan dan perlindungan data pribadi.
- Skenario: pagi vs malam, portrait vs landscape, sesi singkat vs sesi panjang.
- Analisis: deskriptif untuk kelebihan, kendala, dan kebutuhan perbaikan; iterasi mengikuti Model Prototype.

## 13. Arsitektur MVP (Usulan Awal)

Bagian ini bersifat usulan dan dapat disesuaikan dengan keputusan tim.

- **Klien:** satu aplikasi web responsif (Next.js) untuk siswa, guru, dan orang tua, dengan design system berbasis token (warna, tipografi, spacing, ukuran komponen) dan breakpoint yang jelas agar tema dan layout mudah dimodifikasi. PWA dapat dipertimbangkan setelah MVP.
- **Mesin adaptasi:** modul rule-based yang menerima sinyal (preferensi, perangkat, progres, waktu) dan menghasilkan konfigurasi UI (profil layout) serta rekomendasi konten.
- **Backend:** layanan autentikasi dengan peran (siswa, guru, orang tua), manajemen kelas, kode kelas (dengan generate ulang), kode tautan orang tua per siswa, konten (materi dan soal buatan guru, diproses sistem agar tergamifikasi), progres dan gamifikasi (transaksi XP sebagai sumber tunggal untuk XP global dan XP mapel, level, streak, liga), penugasan, serta analitik dan pelaporan untuk dashboard guru dan orang tua.
- **Penyimpanan:** Supabase (PostgreSQL) dengan Supabase Auth dan Row Level Security (diperbarui dari rencana awal SQLite; skema di `supabase/migrations/0001_initial_schema.sql`). Isinya: profil pengguna, riwayat jawaban, konfigurasi adaptasi, event analitik. Satu database bersama dipakai ketiga peran (siswa, guru, orang tua) agar dashboard dapat membaca progres siswa.
- **Prinsip:** mesin adaptasi terpisah dari komponen UI, sehingga aturan dapat diuji dan dijelaskan. Akses data dibungkus dalam satu lapisan (data access layer) sehingga database dapat dipindah ke layanan cloud tanpa mengubah logika aplikasi.

## 14. Rencana Rilis (Roadmap)

| Tahap        | Isi                                                                                                                                                                     | Keluaran               |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 0. Riset     | Kuesioner/wawancara singkat siswa, finalisasi persona                                                                                                                   | Kebutuhan tervalidasi  |
| 1. Desain    | Wireframe, design system, alur onboarding, beranda default vs adaptif, dashboard guru dan orang tua                                                                     | Wireframe dan komponen |
| 2. Prototipe | Prototipe Figma high-fidelity (onboarding, beranda, materi, latihan, pengaturan adaptasi, tampilan ponsel/tablet/desktop, dashboard guru dan orang tua)                 | Prototipe interaktif   |
| 3. Uji       | A/B test, SUS, perbaikan iteratif                                                                                                                                       | Laporan evaluasi       |
| 4. MVP       | Akun, learning path, latihan adaptif, gamifikasi inti, UI adaptif rule-based, kelas dan kode kelas, penautan orang tua, dashboard guru dan orang tua, website responsif | MVP internal           |
| 5. Pilot     | Uji coba dengan sekelompok siswa/sekolah, ukur retensi                                                                                                                  | Keputusan lanjut       |

Cakupan mapel: prototipe memakai 3 mapel (Matematika, IPA, Bahasa Inggris), MVP ditambah Bahasa Indonesia, IPS, dan Informatika. Mapel dipilih karena jawabannya objektif dan mudah dibuat bertingkat sehingga cocok untuk XP, level, dan umpan balik instan.

## 15. Risiko dan Mitigasi

| Risiko                                                | Dampak                                          | Mitigasi                                                                                                                                                                                                   |
| ----------------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Adaptasi UI membingungkan pengguna                    | Penurunan usability                             | Perubahan halus, batas frekuensi, penjelasan, tombol reset                                                                                                                                                 |
| Salah menebak konteks (waktu/tempat)                  | Tampilan tidak relevan                          | Aktif default, tetapi dijelaskan saat onboarding dan mudah dimatikan; selalu bisa dikoreksi manual; sinyal ringan                                                                                          |
| Privasi data anak                                     | Risiko hukum dan kepercayaan                    | Data minimal, persetujuan orang tua, tidak memakai lokasi presisi                                                                                                                                          |
| Gamifikasi memicu kecanduan atau tekanan              | Dampak negatif pada siswa                       | Target harian fleksibel, tanpa dark pattern, liga opt-in                                                                                                                                                   |
| Konten tidak selaras kurikulum                        | Nilai edukasi rendah                            | Konten generate hanya untuk prototipe; konten MVP dibuat guru dengan acuan kurikulum nasional                                                                                                              |
| Kualitas soal buatan guru beragam                     | Gamifikasi dan adaptasi kesulitan kurang akurat | Template soal, validasi format, tingkat kesulitan dan topik wajib diisi                                                                                                                                    |
| Cakupan terlalu besar untuk tim kecil                 | Proyek terlambat                                | Fase bertahap, prioritas P0 untuk prototipe, fokus web saja tanpa app native                                                                                                                               |
| Data siswa terlihat guru secara berlebihan            | Risiko privasi                                  | Akses hanya ke kelas sendiri, data personalisasi UI tidak ditampilkan, log akses                                                                                                                           |
| Guru kesulitan memakai dashboard                      | Adopsi rendah                                   | Uji usability dengan guru, ringkasan visual sederhana, onboarding guru                                                                                                                                     |
| Kode kelas bocor ke pihak yang tidak berhak           | Orang asing masuk ke kelas                      | Guru dapat generate ulang kode kelas, kode lama tidak berlaku untuk pendaftaran baru, guru dapat mengeluarkan siswa                                                                                        |
| Kode tautan orang tua dipakai pihak yang tidak berhak | Kebocoran data siswa                            | Kode unik per siswa, satu anak hanya tertaut ke satu orang tua/wali, siswa dapat membuat kode baru dan mencabut tautan, log akses, dashboard hanya baca                                                    |
| Guru salah memberi label kesulitan pada soal          | Nilai berbobot kesulitan menjadi bias           | Panduan penentuan tingkat kesulitan berbasis tingkat kognitif di editor soal (NL-9), analitik soal (DG-5) untuk menandai soal yang tidak sesuai labelnya, bobot kesulitan tetap dan sama untuk semua kelas |
| Kurangnya data untuk personalisasi (cold start)       | Rekomendasi kurang akurat                       | Onboarding dan tes penempatan, aturan default yang aman                                                                                                                                                    |

## 16. Asumsi dan Pertanyaan Terbuka

**Asumsi dalam draf ini:**

- Bahasa Indonesia, mengacu pada kurikulum nasional Indonesia yang berlaku saat ini.
- Mesin adaptasi MVP berbasis aturan, bukan machine learning.
- Tidak ada pembayaran, tidak ada fitur sosial terbuka.
- Kode tautan orang tua dibuat otomatis per siswa dan ditampilkan di profil siswa.
- Kode kelas dan kode tautan tidak memiliki masa kedaluwarsa; hanya berganti saat guru men-generate ulang atau siswa membuat kode baru.
- Saat siswa membuat kode tautan baru, kode lama tidak berlaku lagi dan tautan yang sudah ada tetap aktif sampai dicabut.
- Saat guru men-generate ulang kode kelas, kode lama tidak berlaku untuk pendaftaran baru dan siswa yang sudah bergabung tetap di kelas.
- Siswa dapat belajar mandiri tanpa bergabung ke kelas.
- Konten dan soal prototipe di-generate hanya sebagai data contoh; konten MVP dibuat guru.
- Dashboard orang tua menampilkan data belajar anak secara lengkap; preferensi tampilan (tema, ukuran teks) anak tidak termasuk.
- Latihan, kuis, dan ujian adalah jenis aktivitas di dalam aplikasi (komponen nilai), bukan ujian resmi sekolah.
- Konten buatan guru bersifat privat per guru dan tidak dapat dibagikan.
- Satu semester berlangsung 6 bulan; bobot nilai dikunci selama satu semester.
- Batas XP level global dan level mapel adalah rancangan awal yang akan disetel setelah ada data penggunaan.
- Nilai komponen dihitung dengan bobot kesulitan (Easy 0,9, Medium 1,0, Hard 1,1) terhadap poin maksimum acuan tetap, nilai dibatasi maksimum 100 (lihat 7.11). Bobot ini adalah angka awal yang diuji lewat simulasi beberapa kombinasi soal sebelum dianggap final, lalu dapat disetel setelah ada data penggunaan.
- Pada versi awal, jawaban soal objektif dinilai benar penuh atau salah; esai/uraian dinilai guru dalam proporsi 0 sampai 1. Nilai sebagian untuk pilihan ganda kompleks dan menjodohkan direncanakan sebagai pengembangan berikutnya (NL-10).
- Keputusan teknis diperbarui: aplikasi memakai Supabase (PostgreSQL) sejak migrasi dari data mock; rencana awal SQLite tidak dipakai.
- Nilai aktivitas hanya memakai percobaan pertama; setiap aktivitas dalam satu komponen berbobot sama.

**Keputusan yang sudah diambil:**

1. Cara menghitung nilai tiap komponen (latihan, kuis, ujian) dari soal dengan kesulitan adaptif: **diberi bobot kesulitan**, agar siswa yang mendapat soal lebih sulit tidak dirugikan pada nilai akhir. Rumus, bobot, dan contoh ada di 7.11 (NL-1 sampai NL-10).
