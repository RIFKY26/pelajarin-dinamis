// Tipe domain yang dipakai bersama oleh UI, API, dan lapisan database.
// File ini sengaja bebas dari API browser maupun server agar aman diimpor di mana saja.
import type { ActivityType, Difficulty } from "./gamification";

export type { ActivityType, Difficulty };

export type Role = "student" | "teacher" | "parent";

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

/* ---------- Auth & profil ---------- */

export type AuthUser = {
  id: string;
  role: Role;
  name: string;
  email: string;
};

export type Theme = "light" | "dark" | "auto";
export type TextSize = "sm" | "md" | "lg";
export type HomeMode = "seimbang" | "fokus" | "eksplorasi";
export type ToastTone = "success" | "info" | "warning";

export type AdaptationSettings = {
  theme: boolean;
  layout: boolean;
  content: boolean;
  context: boolean;
};

export type AppSettings = {
  theme: Theme;
  textSize: TextSize;
  homeMode: HomeMode;
  adaptations: AdaptationSettings;
};

export type StudentProfile = {
  name: string;
  school: string;
  level: "SMP" | "SMA";
  grade: string;
  goal: string;
  interests: string[];
  habit: string;
  onboarded: boolean;
};

export type OnboardingPayload = {
  name: string;
  school: string;
  level: "SMP" | "SMA";
  grade: string;
  goal: string;
  interests: string[];
  habit: string;
  theme: Theme;
  textSize: TextSize;
  dailyGoal: number;
};

/* ---------- Katalog ---------- */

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
  category: string;
  /** XP mapel milik siswa yang sedang login. */
  xp: number;
  progress: number;
  currentDifficulty: Difficulty;
  weeklyMinutes: number;
  weakTopics: string[];
  units: Unit[];
};

/** Soal seperti yang dilihat siswa SEBELUM submit: tanpa kunci jawaban dan pembahasan. */
export type PublicQuestion = {
  id: string;
  subject: string;
  topic: string;
  difficulty: Difficulty;
  type: "mc" | "tf";
  prompt: string;
  options: string[];
};

export type AnswerFeedback = {
  questionId: string;
  selected: number;
  correct: boolean;
  correctIndex: number;
  explanation: string;
};

/* ---------- Gamifikasi & aktivitas ---------- */

export type Badge = {
  id: string;
  name: string;
  description: string;
  icon: IconName;
  tone: string;
  earned: boolean;
  progress: number;
};

export type LeaderboardEntry = {
  rank: number;
  name: string;
  xp: number;
  trend: number;
  me?: boolean;
};

export type ActivityHistory = {
  id: string;
  subject: string;
  activity: string;
  date: string;
  xp: number;
  accuracy: number;
  difficulty: Difficulty;
};

export type WeeklyStreakDay = { day: string; active: boolean; minutes: number };

export type StudentClass = {
  id: string;
  subjectSlug: string;
  subject: string;
  grade: string;
  teacher: string;
  code: string;
  members: number;
  color: string;
};

export type StudentState = {
  profile: StudentProfile;
  settings: AppSettings;
  dailyGoal: number;
  xp: number;
  streak: number;
  todayMinutes: number;
  completedActivities: number;
  subjectXp: Record<string, number>;
  joinedSubjects: string[];
  classes: StudentClass[];
  parentCode: string;
  history: ActivityHistory[];
  badges: Badge[];
  leaderboard: LeaderboardEntry[];
  weeklyStreak: WeeklyStreakDay[];
};

export type PracticeSubmitResult = {
  attemptId: string;
  accuracy: number;
  correctCount: number;
  totalCount: number;
  score: number;
  countsForGrade: boolean;
  xp: {
    completion: number;
    answer: number;
    total: number;
    potentialTotal: number;
    perDifficulty: Record<Difficulty, { correct: number; total: number; xp: number }>;
  };
  xpBefore: number;
  xpAfter: number;
  levelBefore: number;
  levelAfter: number;
  subjectXpBefore: number;
  subjectXpAfter: number;
  subjectLevelBefore: number;
  subjectLevelAfter: number;
  streak: number;
  evaluation: { action: "naik" | "tetap" | "turun"; next: Difficulty; reason: string };
  newBadges: Array<{ id: string; name: string }>;
  answers: AnswerFeedback[];
};

/* ---------- Guru ---------- */

export type TeacherClass = {
  id: string;
  name: string;
  subject: string;
  subjectSlug: string;
  grade: string;
  code: string;
  students: number;
  active: number;
  avgProgress: number;
  avgScore: number | null;
  streak: number;
  color: string;
  weights: { latihan: number; kuis: number; ujian: number };
};

export type TeacherStudent = {
  id: string;
  name: string;
  initials: string;
  color: string;
  classId: string;
  className: string;
  progress: number;
  score: number | null;
  provisional: boolean;
  streak: number;
  lastActive: string;
  weakTopic: string;
  components: { latihan: number | null; kuis: number | null; ujian: number | null };
};

export type TopicStat = { name: string; errorRate: number; attempts: number };

export type TeacherAssignment = {
  id: string;
  classId: string;
  title: string;
  type: ActivityType;
  due: string;
  submitted: number;
  total: number;
  color: string;
};

export type TeacherOverview = {
  teacherName: string;
  classes: TeacherClass[];
  students: TeacherStudent[];
  topics: TopicStat[];
  totalAttempts: number;
  assignments: TeacherAssignment[];
};

/* ---------- Orang tua ---------- */

export type ParentSubject = {
  name: string;
  teacher: string;
  score: number | null;
  provisional: boolean;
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
  avg: number | null;
  streak: number;
  minutesWeek: number;
  subjects: ParentSubject[];
  weakTopics: string[];
};

export type ParentOverview = {
  parentName: string;
  children: ParentChild[];
};

/* ---------- Envelope API ---------- */

export type ApiError = { error: string; code?: string; details?: unknown };
