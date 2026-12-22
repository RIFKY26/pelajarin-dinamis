export type Difficulty = "Easy" | "Medium" | "Hard";
export type ActivityType = "Latihan" | "Kuis" | "Ujian";

export const DIFFICULTY_META: Record<
  Difficulty,
  { label: string; color: string; soft: string; weight: number; guide: string }
> = {
  Easy: {
    label: "Easy",
    color: "#2f8f6b",
    soft: "#dcf7ec",
    weight: 0.9,
    guide: "Mengingat & memahami konsep dasar",
  },
  Medium: {
    label: "Medium",
    color: "#b07800",
    soft: "#fff2cf",
    weight: 1,
    guide: "Menerapkan & menghubungkan konsep",
  },
  Hard: {
    label: "Hard",
    color: "#c2417a",
    soft: "#ffe3ee",
    weight: 1.1,
    guide: "Menganalisis & mengevaluasi",
  },
};

const GLOBAL_TABLE: Array<[number, number, string]> = [
  [1, 0, "Beginner"],
  [2, 50, "Beginner"],
  [3, 120, "Beginner"],
  [4, 210, "Beginner"],
  [5, 340, "Beginner"],
  [6, 500, "Explorer"],
  [7, 650, "Explorer"],
  [8, 830, "Explorer"],
  [9, 1040, "Explorer"],
  [10, 1260, "Explorer"],
  [11, 1500, "Achiever"],
  [12, 1770, "Achiever"],
  [13, 2060, "Achiever"],
  [14, 2360, "Achiever"],
  [15, 2670, "Achiever"],
  [16, 3000, "Expert"],
  [17, 3360, "Expert"],
  [18, 3740, "Expert"],
  [19, 4140, "Expert"],
  [20, 4560, "Expert"],
  [21, 5000, "Master"],
  [22, 5460, "Master"],
  [23, 5940, "Master"],
  [24, 6440, "Master"],
  [25, 6960, "Master"],
  [26, 7500, "Grandmaster"],
];

const SUBJECT_TABLE: Array<[number, number, string]> = [
  [1, 0, "Pemula"],
  [2, 40, "Pemula"],
  [3, 90, "Pemula"],
  [4, 150, "Berkembang"],
  [5, 230, "Berkembang"],
  [6, 330, "Berkembang"],
  [7, 450, "Menengah"],
  [8, 590, "Menengah"],
  [9, 750, "Menengah"],
  [10, 930, "Mahir"],
  [11, 1130, "Mahir"],
];

export type LevelInfo = {
  level: number;
  rank: string;
  currentFloor: number;
  nextFloor: number;
  progress: number;
  intoLevel: number;
  needed: number;
  isMax: boolean;
};

function resolveLevel(table: Array<[number, number, string]>, xp: number, stepAfterMax: number): LevelInfo {
  let row = table[0];
  for (const entry of table) {
    if (xp >= entry[1]) row = entry;
  }
  const isMax = row[0] === table[table.length - 1][0];
  const nextFloor = isMax ? row[1] + stepAfterMax : table[row[0]][1];
  const intoLevel = xp - row[1];
  const needed = Math.max(1, nextFloor - row[1]);
  return {
    level: isMax ? row[0] + Math.floor(intoLevel / stepAfterMax) : row[0],
    rank: row[2],
    currentFloor: row[1],
    nextFloor,
    progress: Math.min(100, Math.round((intoLevel / needed) * 100)),
    intoLevel,
    needed,
    isMax,
  };
}

export function getGlobalLevel(xp: number): LevelInfo {
  return resolveLevel(GLOBAL_TABLE, xp, 600);
}

export function getSubjectLevel(xp: number): LevelInfo {
  return resolveLevel(SUBJECT_TABLE, xp, 300);
}

export const COMPLETION_XP: Record<ActivityType, number> = {
  Latihan: 5,
  Kuis: 10,
  Ujian: 20,
};

export const ANSWER_XP: Record<ActivityType, Record<Difficulty, number>> = {
  Latihan: { Easy: 2, Medium: 4, Hard: 6 },
  Kuis: { Easy: 4, Medium: 6, Hard: 8 },
  Ujian: { Easy: 8, Medium: 12, Hard: 16 },
};

export type XpBreakdown = {
  completion: number;
  perDifficulty: Record<Difficulty, { correct: number; total: number; xp: number }>;
  answerXp: number;
  total: number;
  correctCount: number;
  accuracy: number;
};

export function calculateXp(
  activity: ActivityType,
  answers: Array<{ difficulty: Difficulty; correct: boolean }>
): XpBreakdown {
  const perDifficulty: XpBreakdown["perDifficulty"] = {
    Easy: { correct: 0, total: 0, xp: 0 },
    Medium: { correct: 0, total: 0, xp: 0 },
    Hard: { correct: 0, total: 0, xp: 0 },
  };

  for (const answer of answers) {
    const bucket = perDifficulty[answer.difficulty];
    bucket.total += 1;
    if (answer.correct) {
      bucket.correct += 1;
      bucket.xp += ANSWER_XP[activity][answer.difficulty];
    }
  }

  const answerXp = Object.values(perDifficulty).reduce((sum, item) => sum + item.xp, 0);
  const correctCount = answers.filter((answer) => answer.correct).length;

  return {
    completion: COMPLETION_XP[activity],
    perDifficulty,
    answerXp,
    total: COMPLETION_XP[activity] + answerXp,
    correctCount,
    accuracy: answers.length ? Math.round((correctCount / answers.length) * 100) : 0,
  };
}

export function evaluateDifficulty(accuracy: number): {
  action: "naik" | "tetap" | "turun";
  next: Difficulty;
  reason: string;
} {
  if (accuracy >= 80) {
    return {
      action: "naik",
      next: "Hard",
      reason: "Akurasi 5 soal terakhirmu 80% atau lebih, jadi tantangannya dinaikkan.",
    };
  }
  if (accuracy >= 50) {
    return {
      action: "tetap",
      next: "Medium",
      reason: "Akurasi 5 soal terakhirmu stabil di 50–79%, level tantangan dipertahankan.",
    };
  }
  return {
    action: "turun",
    next: "Easy",
    reason: "Akurasi 5 soal terakhirmu di bawah 50%, kami turunkan dulu agar fondasinya kuat.",
  };
}

export function scoreActivity(answers: Array<{ difficulty: Difficulty; correct: boolean }>): number {
  if (!answers.length) return 0;
  const points = answers.reduce(
    (sum, answer) => sum + (answer.correct ? DIFFICULTY_META[answer.difficulty].weight : 0),
    0
  );
  // PRD NL-2: nilai ditampilkan dengan satu angka desimal. Harus sinkron dengan fungsi SQL submit_practice_attempt.
  return Math.min(100, Math.round((points / answers.length) * 1000) / 10);
}

/** Tabel acuan untuk memastikan fungsi SQL gamifikasi tetap sinkron dengan TypeScript. */
export const GLOBAL_LEVEL_FLOORS = GLOBAL_TABLE.map(([level, floor]) => ({ level, floor }));
export const SUBJECT_LEVEL_FLOORS = SUBJECT_TABLE.map(([level, floor]) => ({ level, floor }));
