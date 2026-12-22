import { z } from "zod";

const text = (max: number) => z.string().trim().min(1).max(max);

export const registerSchema = z.object({
  role: z.enum(["student", "parent", "teacher"]),
  name: text(80).refine((v) => v.length >= 2, "Nama minimal 2 karakter"),
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(8, "Password minimal 8 karakter").max(72),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email().max(254),
  password: z.string().min(1).max(72),
  role: z.enum(["student", "parent", "teacher"]).optional(),
});

export const settingsSchema = z
  .object({
    theme: z.enum(["light", "dark", "auto"]),
    textSize: z.enum(["sm", "md", "lg"]),
    homeMode: z.enum(["seimbang", "fokus", "eksplorasi"]),
    dailyGoal: z.number().int().min(5).max(120),
    adaptations: z.object({
      theme: z.boolean(),
      layout: z.boolean(),
      content: z.boolean(),
      context: z.boolean(),
    }),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Minimal satu pengaturan harus dikirim");

export const profilePatchSchema = z
  .object({
    name: text(80),
    school: z.string().trim().max(120),
    goal: z.string().trim().max(80),
    alias: z.string().trim().min(2).max(24).nullable(),
    leaderboardOptIn: z.boolean(),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Minimal satu field harus dikirim");

export const onboardingSchema = z.object({
  name: z.string().trim().max(80),
  school: z.string().trim().max(120),
  level: z.enum(["SMP", "SMA"]),
  grade: z.enum(["7", "8", "9", "10", "11", "12"]),
  goal: text(80),
  interests: z.array(text(40)).max(10),
  habit: text(80),
  theme: z.enum(["light", "dark", "auto"]),
  textSize: z.enum(["sm", "md", "lg"]),
  dailyGoal: z.number().int().min(5).max(120),
});

export const lessonCompleteSchema = z.object({ lessonId: text(80) });

export const checkAnswerSchema = z.object({
  questionId: text(40),
  selected: z.number().int().min(0).max(10),
});

export const submitSchema = z.object({
  activityType: z.enum(["Latihan", "Kuis", "Ujian"]).default("Latihan"),
  minutes: z.number().int().min(1).max(30).default(8),
  answers: z
    .array(z.object({ questionId: text(40), selected: z.number().int().min(0).max(10) }))
    .min(1)
    .max(50),
});

export const joinClassSchema = z.object({ code: z.string().trim().min(3).max(40) });
export const linkStudentSchema = z.object({ code: z.string().trim().min(6).max(40) });

export const createClassSchema = z.object({
  name: text(80),
  subject: z.string().trim().regex(/^[a-z0-9-]+$/).max(40),
  grade: text(20),
  weights: z
    .object({ latihan: z.number().int().min(0).max(100), kuis: z.number().int().min(0).max(100), ujian: z.number().int().min(0).max(100) })
    .refine((w) => w.latihan + w.kuis + w.ujian === 100, "Total bobot harus 100")
    .default({ latihan: 20, kuis: 30, ujian: 50 }),
});

export const updateClassSchema = z
  .object({
    name: text(80),
    grade: text(20),
    weights: z
      .object({ latihan: z.number().int().min(0).max(100), kuis: z.number().int().min(0).max(100), ujian: z.number().int().min(0).max(100) })
      .refine((w) => w.latihan + w.kuis + w.ujian === 100, "Total bobot harus 100"),
  })
  .partial()
  .refine((value) => Object.keys(value).length > 0, "Minimal satu field harus dikirim");

export const createAssignmentSchema = z.object({
  classId: z.string().uuid(),
  title: text(120),
  type: z.enum(["Latihan", "Kuis", "Ujian"]),
  due: z.string().trim().max(60).optional(),
});

export const uuidSchema = z.string().uuid();
