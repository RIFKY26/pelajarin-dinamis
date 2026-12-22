// Petunjuk akun demo untuk UI. TIDAK memuat password: password demo = SEED_DEMO_PASSWORD di .env.local.
import type { Role } from "./types";

export const DEMO_ACCOUNTS: Record<Role, { role: Role; name: string; email: string; label: string; detail: string }> = {
  student: { role: "student", name: "Raka Pratama", email: "raka@pelajarin.id", label: "Siswa", detail: "SMA 11 · 2 kelas · Level 10" },
  teacher: { role: "teacher", name: "Bu Rina", email: "rina@pelajarin.id", label: "Guru Matematika", detail: "SMA 11 · 3 kelas" },
  parent: { role: "parent", name: "Pak Andi", email: "andi@pelajarin.id", label: "Orang tua", detail: "2 anak tertaut · Raka & Nadia" },
};
