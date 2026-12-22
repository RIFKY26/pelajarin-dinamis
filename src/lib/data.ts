import type { Difficulty } from "./gamification";

export type IconName =
  | "sigma"
  | "flask"
  | "languages"
  | "book"
  | "globe"
  | "code"
  | "sparkles"
  | "target"
  | "flame"
  | "trophy"
  | "zap"
  | "rocket"
  | "brain"
  | "shield"
  | "crown"
  | "compass";

export type LessonStatus = "done" | "current" | "locked";
export type LessonKind = "Materi" | "Latihan" | "Kuis";

export type Lesson = {
  id: string;
  title: string;
  kind: LessonKind;
  status: LessonStatus;
  xp: number;
  minutes: number;
};

export type Unit = {
  id: string;
  title: string;
  subtitle: string;
  status: LessonStatus;
  lessons: Lesson[];
};

export type Subject = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  color: string;
  soft: string;
  icon: IconName;
  xp: number;
  progress: number;
  currentDifficulty: Difficulty;
  weeklyMinutes: number;
  units: Unit[];
};

export type Question = {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  type: "mc" | "tf";
  prompt: string;
  options: string[];
  answer: number;
  explanation: string;
};

const lesson = (
  id: string,
  title: string,
  kind: LessonKind,
  status: LessonStatus,
  xp: number,
  minutes: number
): Lesson => ({ id, title, kind, status, xp, minutes });

const unitsFor = (slug: string, topics: Array<[string, string]>): Unit[] =>
  topics.map(([title, subtitle], unitIndex) => {
    const state: LessonStatus = unitIndex === 0 ? "current" : "locked";
    return {
      id: `${slug}-u${unitIndex + 1}`,
      title,
      subtitle,
      status: state,
      lessons: [
        lesson(
          `${slug}-u${unitIndex + 1}-l1`,
          "Rangkuman konsep",
          "Materi",
          unitIndex === 0 ? "done" : "locked",
          5,
          6
        ),
        lesson(
          `${slug}-u${unitIndex + 1}-l2`,
          "Latihan terbimbing",
          "Latihan",
          state,
          18,
          8
        ),
        lesson(
          `${slug}-u${unitIndex + 1}-l3`,
          "Kuis unit",
          "Kuis",
          "locked",
          26,
          10
        ),
      ],
    };
  });

export const SUBJECTS: Subject[] = [
  {
    slug: "matematika",
    name: "Matematika",
    tagline: "Aljabar, fungsi & logika",
    description: "Bangun fondasi aljabar dan fungsi lewat latihan bertingkat yang menyesuaikan caramu belajar.",
    color: "#6d5dfc",
    soft: "#ece9ff",
    icon: "sigma",
    xp: 620,
    progress: 68,
    currentDifficulty: "Medium",
    weeklyMinutes: 94,
    units: unitsFor("matematika", [
      ["Fungsi & Persamaan", "Membaca pola, relasi, dan persamaan linear"],
      ["Aljabar Lanjut", "Faktorisasi, kuadrat, dan sistem persamaan"],
      ["Trigonometri", "Rasio sudut dan penerapannya di dunia nyata"],
    ]),
  },
  {
    slug: "ipa",
    name: "IPA",
    tagline: "Fisika, biologi & bumi",
    description: "Eksperimen kecil, konsep besar. Pahami tata surya, gaya, dan ekosistem dengan cara yang visual.",
    color: "#2fa77c",
    soft: "#dcf7ec",
    icon: "flask",
    xp: 380,
    progress: 52,
    currentDifficulty: "Easy",
    weeklyMinutes: 66,
    units: unitsFor("ipa", [
      ["Tata Surya", "Planet, gravitasi, dan gerak benda langit"],
      ["Gaya & Gerak", "Hukum Newton dan pengaruhnya di sekitar kita"],
      ["Ekosistem", "Rantai makanan, keseimbangan, dan perubahan iklim"],
    ]),
  },
  {
    slug: "bahasa-inggris",
    name: "Bahasa Inggris",
    tagline: "Grammar & reading",
    description: "Latihan tata bahasa dan membaca dengan konteks sehari-hari, plus umpan balik instan.",
    color: "#d9542f",
    soft: "#ffe7df",
    icon: "languages",
    xp: 300,
    progress: 41,
    currentDifficulty: "Medium",
    weeklyMinutes: 48,
    units: unitsFor("bahasa-inggris", [
      ["Tenses in Action", "Kapan pakai present, past, dan future"],
      ["Reading Between Lines", "Menemukan ide pokok dan inferensi"],
      ["Writing Clinic", "Kalimat efektif dan paragraf runtut"],
    ]),
  },
  {
    slug: "bahasa-indonesia",
    name: "Bahasa Indonesia",
    tagline: "Teks & sastra",
    description: "Dari teks argumentasi sampai majas, semua dibedah dengan contoh yang dekat dengan siswa.",
    color: "#b07800",
    soft: "#fff2cf",
    icon: "book",
    xp: 170,
    progress: 30,
    currentDifficulty: "Easy",
    weeklyMinutes: 32,
    units: unitsFor("bahasa-indonesia", [
      ["Teks Argumentasi", "Tesis, argumen, dan penegasan ulang"],
      ["Sastra & Majas", "Membaca rasa di balik kata"],
      ["Karya Ilmiah", "Menulis rapi, logis, dan bisa dipercaya"],
    ]),
  },
  {
    slug: "ips",
    name: "IPS",
    tagline: "Sejarah & sosial",
    description: "Cerita di balik peristiwa dan cara masyarakat bekerja, disusun sebagai petualangan kronologis.",
    color: "#1f7fa8",
    soft: "#ddf2ff",
    icon: "globe",
    xp: 110,
    progress: 18,
    currentDifficulty: "Easy",
    weeklyMinutes: 20,
    units: unitsFor("ips", [
      ["Indonesia Merdeka", "Jalan panjang menuju 17 Agustus 1945"],
      ["Interaksi Sosial", "Asosiatif, disosiatif, dan kehidupan bersama"],
      ["Ekonomi Kreatif", "Dari ide menjadi usaha"],
    ]),
  },
  {
    slug: "informatika",
    name: "Informatika",
    tagline: "Logika & koding",
    description: "Berpikir komputasional tanpa takut salah. Setiap langkah diberi umpan balik yang jelas.",
    color: "#7c5bd6",
    soft: "#f0e9ff",
    icon: "code",
    xp: 60,
    progress: 12,
    currentDifficulty: "Easy",
    weeklyMinutes: 12,
    units: unitsFor("informatika", [
      ["Berpikir Komputasional", "Dekomposisi, pola, dan algoritma"],
      ["Dasar Coding", "Percabangan, perulangan, dan logika"],
      ["Data & Privasi", "Jejak digital dan keamanan data"],
    ]),
  },
];

export const getSubject = (slug: string) => SUBJECTS.find((subject) => subject.slug === slug);

const q = (
  id: string,
  subject: string,
  topic: string,
  difficulty: Difficulty,
  prompt: string,
  options: string[],
  answer: number,
  explanation: string
): Question => ({ id, subject, topic, difficulty, type: "mc", prompt, options, answer, explanation });

export const QUESTIONS: Question[] = [
  q("mtk-1", "matematika", "Persamaan linear", "Easy", "Jika 2x + 5 = 17, berapa nilai x?", ["4", "6", "8", "12"], 1, "Kurangi 5 dari kedua sisi menjadi 2x = 12, lalu bagi 2 sehingga x = 6."),
  q("mtk-2", "matematika", "Fungsi", "Easy", "Diketahui f(x) = 3x − 4. Berapa nilai f(5)?", ["9", "10", "11", "15"], 2, "Substitusi x = 5: 3(5) − 4 = 15 − 4 = 11."),
  q("mtk-3", "matematika", "Gradien", "Medium", "Gradien garis yang melalui titik (2, 3) dan (4, 7) adalah…", ["1", "2", "3", "4"], 1, "Gradien = (y₂ − y₁) / (x₂ − x₁) = (7 − 3) / (4 − 2) = 2."),
  q("mtk-4", "matematika", "Persamaan kuadrat", "Medium", "Akar-akar dari x² − 5x + 6 = 0 adalah…", ["1 dan 6", "2 dan 3", "−2 dan −3", "1 dan −6"], 1, "Faktorkan menjadi (x − 2)(x − 3) = 0, sehingga x = 2 atau x = 3."),
  q("mtk-5", "matematika", "Komposisi fungsi", "Hard", "Jika f(x) = 2x + 1 dan g(x) = x², berapa nilai (g ∘ f)(1)?", ["4", "6", "9", "16"], 2, "Hitung f(1) = 3, lalu masukkan ke g: g(3) = 3² = 9."),
  q("ipa-1", "ipa", "Tata surya", "Easy", "Planet yang paling dekat dengan Matahari adalah…", ["Venus", "Merkurius", "Bumi", "Mars"], 1, "Merkurius adalah planet terdekat dengan Matahari, dengan jarak rata-rata sekitar 58 juta km."),
  q("ipa-2", "ipa", "Gaya", "Easy", "Satuan gaya dalam Sistem Internasional adalah…", ["Joule", "Newton", "Watt", "Pascal"], 1, "Gaya diukur dalam Newton (N), diambil dari nama Isaac Newton."),
  q("ipa-3", "ipa", "Fotosintesis", "Medium", "Hasil utama fotosintesis pada tumbuhan adalah…", ["Karbon dioksida dan air", "Glukosa dan oksigen", "Protein dan lemak", "Air dan oksigen"], 1, "Fotosintesis mengubah CO₂ dan air menjadi glukosa sebagai makanan dan oksigen yang dilepas ke udara."),
  q("ipa-4", "ipa", "Hukum Newton", "Medium", "Benda bermassa 4 kg dipercepat 3 m/s². Berapa gaya yang bekerja?", ["7 N", "10 N", "12 N", "16 N"], 2, "Hukum Newton II: F = m × a = 4 × 3 = 12 N."),
  q("ipa-5", "ipa", "Gravitasi", "Hard", "Jika jarak dua benda dijadikan dua kali semula, gaya gravitasinya menjadi…", ["2 kali lebih besar", "Tetap", "Setengah", "Seperempat"], 3, "Gaya gravitasi berbanding terbalik dengan kuadrat jarak, sehingga (1/2)² = 1/4 dari semula."),
  q("eng-1", "bahasa-inggris", "Simple present", "Easy", "She ___ to school every day.", ["go", "goes", "going", "gone"], 1, "Subjek orang ketiga tunggal (she) memakai bentuk goes pada simple present."),
  q("eng-2", "bahasa-inggris", "Vocabulary", "Easy", "The opposite of “expensive” is…", ["cheap", "rich", "costly", "valuable"], 0, "Expensive berarti mahal, antonim yang tepat adalah cheap (murah)."),
  q("eng-3", "bahasa-inggris", "Conditional", "Medium", "If I ___ more, I would pass the test.", ["study", "studied", "studying", "will study"], 1, "Second conditional memakai past tense pada klausa if: If I studied more, I would pass."),
  q("eng-4", "bahasa-inggris", "Passive voice", "Medium", "The book ___ by J.K. Rowling.", ["wrote", "was written", "is writing", "has wrote"], 1, "Buku menerima aksi, jadi gunakan pasif: The book was written by J.K. Rowling."),
  q("eng-5", "bahasa-inggris", "Aloud", "Hard", "Despite ___ tired, she finished the project.", ["be", "being", "she was", "was"], 1, "Setelah despite gunakan kata benda atau gerund. Being tired adalah gerund phrase yang tepat."),
  q("ind-1", "bahasa-indonesia", "Jenis teks", "Easy", "Teks yang bertujuan mengajak pembaca melakukan sesuatu disebut teks…", ["narasi", "persuasi", "deskripsi", "laporan"], 1, "Teks persuasi berisi ajakan atau bujukan agar pembaca melakukan sesuatu."),
  q("ind-2", "bahasa-indonesia", "Kalimat baku", "Easy", "Kalimat yang menggunakan bahasa baku adalah…", ["Para siswa lagi belajar.", "Para siswa sedang belajar.", "Murid-murid pada belajar.", "Semua siswa ngikutin pelajaran."], 1, "“Para siswa sedang belajar” memakai kata baku dan struktur kalimat yang tepat."),
  q("ind-3", "bahasa-indonesia", "Majas", "Medium", "“Wajahnya seperti bulan” menggunakan majas…", ["metafora", "simile", "personifikasi", "hiperbola"], 1, "Simile membandingkan dua hal secara langsung dengan kata seperti atau bagai."),
  q("ind-4", "bahasa-indonesia", "Teks eksposisi", "Medium", "Struktur teks eksposisi yang tepat adalah…", ["orientasi, komplikasi, resolusi", "tesis, argumen, penegasan ulang", "abstraksi, krisis, koda", "pembuka, isi, penutup"], 1, "Teks eksposisi dibangun dari tesis, rangkaian argumen, lalu penegasan ulang."),
  q("ind-5", "bahasa-indonesia", "Konjungsi", "Hard", "Kalimat yang menggunakan konjungsi kausalitas adalah…", ["Dia rajin, sedangkan adiknya santai.", "Karena hujan deras, acara dibatalkan.", "Meskipun lelah, ia tetap datang.", "Ia belajar agar lulus."], 1, "Konjungsi kausalitas menyatakan sebab-akibat, seperti karena, sebab, atau sehingga."),
  q("ips-1", "ips", "Sejarah", "Easy", "Proklamasi kemerdekaan Indonesia dibacakan pada…", ["17 Agustus 1945", "1 Juni 1945", "28 Oktober 1928", "10 November 1945"], 0, "Proklamasi dibacakan oleh Soekarno pada 17 Agustus 1945 di Jalan Pegangsaan Timur 56, Jakarta."),
  q("ips-2", "ips", "Lembaga negara", "Easy", "Lembaga yang berwenang membentuk undang-undang bersama presiden adalah…", ["MPR", "DPR", "BPK", "MA"], 1, "DPR memiliki fungsi legislasi dan membentuk undang-undang bersama presiden."),
  q("ips-3", "ips", "Interaksi sosial", "Medium", "Contoh interaksi sosial asosiatif adalah…", ["tawuran antarsekolah", "gotong royong warga", "konflik lahan", "persaingan tidak sehat"], 1, "Gotong royong adalah bentuk kerja sama yang mengarah pada persatuan atau asosiatif."),
  q("ips-4", "ips", "Geografi", "Medium", "Secara astronomis, Indonesia terletak pada…", ["6°LU–11°LS dan 95°–141°BT", "11°LU–6°LS dan 95°–141°BT", "6°LU–11°LS dan 141°–95°BT", "0°–6°LU dan 95°–141°BB"], 0, "Indonesia berada di 6°LU–11°LS dan 95°–141°BT, memengaruhi iklim tropis dan zona waktunya."),
  q("ips-5", "ips", "Kerajaan Nusantara", "Hard", "Faktor utama kemajuan perdagangan Kerajaan Sriwijaya adalah…", ["hasil tambang emas", "letak strategis di jalur pelayaran", "sistem irigasi yang maju", "penggunaan uang kertas"], 1, "Sriwijaya berada di jalur perdagangan maritim antara India dan Tiongkok, sehingga menjadi pelabuhan penting."),
  q("inf-1", "informatika", "Perangkat", "Easy", "Contoh perangkat masukan (input) adalah…", ["monitor", "keyboard", "printer", "speaker"], 1, "Keyboard memasukkan data ke komputer, sedangkan monitor, printer, dan speaker adalah perangkat keluaran."),
  q("inf-2", "informatika", "Data", "Easy", "Satu byte terdiri dari…", ["4 bit", "8 bit", "16 bit", "32 bit"], 1, "Satu byte sama dengan 8 bit, misalnya 01001000."),
  q("inf-3", "informatika", "Algoritma", "Medium", "Struktur kontrol yang memilih salah satu jalur berdasarkan kondisi disebut…", ["perulangan", "percabangan", "fungsi", "variabel"], 1, "Percabangan seperti if-else menjalankan blok berbeda sesuai kondisi yang dipenuhi."),
  q("inf-4", "informatika", "HTML", "Medium", "Tag HTML untuk judul paling besar adalah…", ["<p>", "<h1>", "<h6>", "<title>"], 1, "<h1> menandai heading level 1, hierarki paling tinggi dalam struktur judul halaman."),
  q("inf-5", "informatika", "Kompleksitas", "Hard", "Pencarian biner (binary search) pada data terurut memiliki kompleksitas waktu…", ["O(n)", "O(n²)", "O(log n)", "O(1)"], 2, "Binary search membagi ruang pencarian menjadi dua setiap langkah, sehingga kompleksitasnya O(log n)."),
];

export const getQuestions = (slug: string) => QUESTIONS.filter((question) => question.subject === slug);

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  tone: string;
  earned: boolean;
  progress: number;
};

export const BADGES: Badge[] = [
  { id: "streak-7", name: "Api Menyala", description: "Streak 7 hari berturut-turut", icon: "flame", tone: "coral", earned: true, progress: 100 },
  { id: "accuracy-90", name: "Presisi", description: "Akurasi 90% dalam satu latihan", icon: "target", tone: "mint", earned: true, progress: 100 },
  { id: "ten-lessons", name: "Sepuluh Langkah", description: "Selesaikan 10 latihan", icon: "rocket", tone: "brand", earned: true, progress: 100 },
  { id: "exam-perfect", name: "Tanpa Cela", description: "Ujian tanpa kesalahan", icon: "crown", tone: "sun", earned: false, progress: 64 },
  { id: "night-owl", name: "Cahaya Malam", description: "Belajar 5 malam dalam sepekan", icon: "sparkles", tone: "grape", earned: false, progress: 40 },
  { id: "explorer", name: "Penjelajah", description: "Coba semua mapel yang tersedia", icon: "compass", tone: "sky", earned: false, progress: 50 },
];

export const LEADERBOARD = [
  { rank: 1, name: "BintangJatuh", xp: 2890, trend: 2 },
  { rank: 2, name: "KopiPagi", xp: 2740, trend: 0 },
  { rank: 3, name: "Raka", xp: 2280, trend: 1, me: true },
  { rank: 4, name: "PenaBiru", xp: 2140, trend: -2 },
  { rank: 5, name: "Semesta", xp: 1990, trend: 3 },
  { rank: 6, name: "HujanSore", xp: 1820, trend: 1 },
];

export type ActivityHistory = {
  id: string;
  subject: string;
  activity: string;
  date: string;
  xp: number;
  accuracy: number;
  difficulty: Difficulty;
};

export const ACTIVITY_HISTORY: ActivityHistory[] = [
  { id: "h1", subject: "Matematika", activity: "Latihan Fungsi & Persamaan", date: "Hari ini, 19.42", xp: 19, accuracy: 80, difficulty: "Medium" },
  { id: "h2", subject: "IPA", activity: "Kuis Tata Surya", date: "Kemarin, 07.15", xp: 28, accuracy: 60, difficulty: "Easy" },
  { id: "h3", subject: "Bahasa Inggris", activity: "Latihan Tenses", date: "Kemarin, 20.05", xp: 16, accuracy: 80, difficulty: "Medium" },
  { id: "h4", subject: "Matematika", activity: "Latihan Gradien", date: "2 hari lalu", xp: 22, accuracy: 100, difficulty: "Medium" },
  { id: "h5", subject: "IPS", activity: "Materi Indonesia Merdeka", date: "3 hari lalu", xp: 5, accuracy: 100, difficulty: "Easy" },
];

export const WEEKLY_STREAK = [
  { day: "Sen", active: true, minutes: 18 },
  { day: "Sel", active: true, minutes: 12 },
  { day: "Rab", active: true, minutes: 24 },
  { day: "Kam", active: true, minutes: 9 },
  { day: "Jum", active: true, minutes: 15 },
  { day: "Sab", active: false, minutes: 0 },
  { day: "Min", active: true, minutes: 11 },
];

export type DemoClass = {
  id: string;
  subject: string;
  grade: string;
  teacher: string;
  code: string;
  joined: boolean;
  members: number;
  color: string;
};

export const DEMO_CLASSES: DemoClass[] = [
  { id: "c1", subject: "Matematika", grade: "SMA 11", teacher: "Bu Rina", code: "MTK11-RAKA", joined: true, members: 32, color: "#6d5dfc" },
  { id: "c2", subject: "IPA", grade: "SMA 11", teacher: "Pak Dimas", code: "IPA11-RAKA", joined: true, members: 30, color: "#2fa77c" },
  { id: "c3", subject: "Bahasa Inggris", grade: "SMA 11", teacher: "Miss Ayu", code: "ENG11-RAKA", joined: false, members: 31, color: "#d9542f" },
];

export const VALID_CLASS_CODES: Record<string, { subject: string; teacher: string; grade: string }> = {
  "MTK11-XYZ": { subject: "Matematika", teacher: "Bu Rina", grade: "SMA 11" },
  "IPA11-XYZ": { subject: "IPA", teacher: "Pak Dimas", grade: "SMA 11" },
  "ENG11-XYZ": { subject: "Bahasa Inggris", teacher: "Miss Ayu", grade: "SMA 11" },
};

export type TeacherClass = {
  id: string;
  name: string;
  subject: string;
  grade: string;
  code: string;
  students: number;
  active: number;
  avgProgress: number;
  avgScore: number;
  streak: number;
  color: string;
};

export const TEACHER_CLASSES: TeacherClass[] = [
  { id: "tc1", name: "Matematika 11A", subject: "Matematika", grade: "SMA 11", code: "MTK11A-9K2", students: 32, active: 28, avgProgress: 72, avgScore: 84.6, streak: 9, color: "#6d5dfc" },
  { id: "tc2", name: "Matematika 11B", subject: "Matematika", grade: "SMA 11", code: "MTK11B-4F7", students: 30, active: 24, avgProgress: 64, avgScore: 78.2, streak: 6, color: "#6d5dfc" },
  { id: "tc3", name: "Matematika 10C", subject: "Matematika", grade: "SMA 10", code: "MTK10C-1QX", students: 34, active: 31, avgProgress: 81, avgScore: 88.1, streak: 12, color: "#6d5dfc" },
];

export type TeacherStudent = {
  id: string;
  name: string;
  initials: string;
  color: string;
  progress: number;
  score: number;
  streak: number;
  lastActive: string;
  weakTopic: string;
  components: { latihan: number; kuis: number; ujian: number };
};

export const TEACHER_STUDENTS: TeacherStudent[] = [
  { id: "s1", name: "Raka Pratama", initials: "RP", color: "#6d5dfc", progress: 68, score: 85.7, streak: 6, lastActive: "3 menit lalu", weakTopic: "Trigonometri", components: { latihan: 76, kuis: 85, ujian: 90 } },
  { id: "s2", name: "Nadia Putri", initials: "NP", color: "#ff77a8", progress: 92, score: 92.4, streak: 14, lastActive: "12 menit lalu", weakTopic: "Persamaan kuadrat", components: { latihan: 90, kuis: 93, ujian: 94 } },
  { id: "s3", name: "Bima Saputra", initials: "BS", color: "#57c4ff", progress: 45, score: 71.8, streak: 0, lastActive: "2 hari lalu", weakTopic: "Fungsi komposisi", components: { latihan: 66, kuis: 72, ujian: 75 } },
  { id: "s4", name: "Sari Wulandari", initials: "SW", color: "#59d9a5", progress: 77, score: 88.9, streak: 9, lastActive: "1 jam lalu", weakTopic: "Gradien", components: { latihan: 84, kuis: 89, ujian: 91 } },
  { id: "s5", name: "Dimas Prakoso", initials: "DP", color: "#ffc94d", progress: 58, score: 79.3, streak: 3, lastActive: "Kemarin", weakTopic: "Sistem persamaan", components: { latihan: 74, kuis: 80, ujian: 82 } },
  { id: "s6", name: "Alya Rahma", initials: "AR", color: "#b18cff", progress: 86, score: 90.2, streak: 11, lastActive: "25 menit lalu", weakTopic: "Faktorisasi", components: { latihan: 88, kuis: 90, ujian: 92 } },
];

export const TOPIC_ANALYTICS = [
  { name: "Trigonometri", errorRate: 58, attempts: 284 },
  { name: "Fungsi komposisi", errorRate: 47, attempts: 312 },
  { name: "Persamaan kuadrat", errorRate: 39, attempts: 401 },
  { name: "Gradien garis", errorRate: 26, attempts: 356 },
  { name: "Persamaan linear", errorRate: 14, attempts: 488 },
];

export const TEACHER_ASSIGNMENTS = [
  { id: "a1", title: "Latihan Trigonometri Dasar", type: "Latihan", due: "Besok, 21.00", submitted: 24, total: 32, color: "#6d5dfc" },
  { id: "a2", title: "Kuis Fungsi Komposisi", type: "Kuis", due: "Jumat, 23.59", submitted: 11, total: 32, color: "#ff7a59" },
  { id: "a3", title: "Ujian Tengah Semester", type: "Ujian", due: "Senin depan", submitted: 0, total: 32, color: "#59d9a5" },
];

export type ParentSubject = {
  name: string;
  teacher: string;
  score: number | null;
  status: "Aman" | "Perlu perhatian" | "Belum ada nilai";
  progress: number;
  lastActivity: string;
  components: { latihan: number | null; kuis: number | null; ujian: number | null };
  weights: { latihan: number; kuis: number; ujian: number };
  trend: number[];
  weak: string[];
  strong: string[];
  color: string;
};

export type ParentChild = {
  id: string;
  name: string;
  initials: string;
  grade: string;
  school: string;
  avg: number;
  streak: number;
  minutesWeek: number;
  subjects: ParentSubject[];
  weakTopics: string[];
};

export const PARENT_CHILDREN: ParentChild[] = [
  {
    id: "p1",
    name: "Raka Pratama",
    initials: "RP",
    grade: "SMA Kelas 11",
    school: "SMAN 3 Bandung",
    avg: 85.7,
    streak: 6,
    minutesWeek: 172,
    weakTopics: ["Trigonometri", "Fungsi komposisi"],
    subjects: [
      {
        name: "Matematika",
        teacher: "Bu Rina",
        score: 85.7,
        status: "Aman",
        progress: 68,
        lastActivity: "Hari ini, 19.42",
        components: { latihan: 76, kuis: 85, ujian: 90 },
        weights: { latihan: 20, kuis: 30, ujian: 50 },
        trend: [72, 78, 74, 81, 84, 86],
        weak: ["Trigonometri", "Fungsi komposisi"],
        strong: ["Persamaan linear", "Gradien"],
        color: "#6d5dfc",
      },
      {
        name: "IPA",
        teacher: "Pak Dimas",
        score: 82.4,
        status: "Aman",
        progress: 52,
        lastActivity: "Kemarin, 07.15",
        components: { latihan: 80, kuis: 79, ujian: 86 },
        weights: { latihan: 30, kuis: 30, ujian: 40 },
        trend: [70, 74, 77, 75, 80, 82],
        weak: ["Gaya & Gerak"],
        strong: ["Tata Surya", "Fotosintesis"],
        color: "#2fa77c",
      },
      {
        name: "Bahasa Inggris",
        teacher: "Miss Ayu",
        score: null,
        status: "Belum ada nilai",
        progress: 41,
        lastActivity: "Kemarin, 20.05",
        components: { latihan: 78, kuis: null, ujian: null },
        weights: { latihan: 30, kuis: 30, ujian: 40 },
        trend: [60, 64, 68, 71, 74, 78],
        weak: ["Passive voice"],
        strong: ["Vocabulary"],
        color: "#d9542f",
      },
    ],
  },
  {
    id: "p2",
    name: "Nadia Putri",
    initials: "NP",
    grade: "SMP Kelas 8",
    school: "SMPN 5 Bandung",
    avg: 90.1,
    streak: 12,
    minutesWeek: 214,
    weakTopics: ["Persamaan kuadrat"],
    subjects: [
      {
        name: "Matematika",
        teacher: "Pak Hendra",
        score: 90.1,
        status: "Aman",
        progress: 84,
        lastActivity: "Hari ini, 16.20",
        components: { latihan: 88, kuis: 90, ujian: 92 },
        weights: { latihan: 20, kuis: 30, ujian: 50 },
        trend: [80, 83, 86, 88, 89, 90],
        weak: ["Persamaan kuadrat"],
        strong: ["Aljabar dasar", "Perbandingan"],
        color: "#ff77a8",
      },
      {
        name: "IPA",
        teacher: "Bu Sinta",
        score: 89.6,
        status: "Aman",
        progress: 76,
        lastActivity: "Kemarin, 18.55",
        components: { latihan: 86, kuis: 90, ujian: 92 },
        weights: { latihan: 30, kuis: 30, ujian: 40 },
        trend: [76, 80, 82, 85, 88, 90],
        weak: ["Klasifikasi makhluk hidup"],
        strong: ["Sistem pencernaan"],
        color: "#2fa77c",
      },
      {
        name: "Bahasa Indonesia",
        teacher: "Bu Ratna",
        score: 91.2,
        status: "Aman",
        progress: 88,
        lastActivity: "Hari ini, 07.40",
        components: { latihan: 90, kuis: 91, ujian: 92 },
        weights: { latihan: 40, kuis: 30, ujian: 30 },
        trend: [84, 86, 87, 89, 90, 91],
        weak: ["Teks persuasi"],
        strong: ["Puisi", "Majas"],
        color: "#b07800",
      },
    ],
  },
];

export const SUBJECT_ICON_MAP: Record<IconName, string> = {
  sigma: "Σ",
  flask: "⚗",
  languages: "Aa",
  book: "¶",
  globe: "◎",
  code: "</>",
  sparkles: "✦",
  target: "◎",
  flame: "▲",
  trophy: "★",
  zap: "ϟ",
  rocket: "↗",
  brain: "◉",
  shield: "◆",
  crown: "♛",
  compass: "✧",
};
