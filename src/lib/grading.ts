// Perhitungan nilai akademik (PRD 7.11). Murni, tanpa API browser/server.
export type ComponentKey = "latihan" | "kuis" | "ujian";
export type ComponentScores = Record<ComponentKey, number | null>;
export type ComponentWeights = Record<ComponentKey, number>;

export const COMPONENT_KEYS: ComponentKey[] = ["latihan", "kuis", "ujian"];

export function activityTypeToComponent(type: string): ComponentKey | null {
  const normalized = type.toLowerCase();
  return normalized === "latihan" || normalized === "kuis" || normalized === "ujian" ? normalized : null;
}

export function round1(value: number): number {
  return Math.round(value * 10) / 10;
}

export function average(values: number[]): number | null {
  if (!values.length) return null;
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

/**
 * Nilai akhir berbobot. Bila ada komponen yang belum memiliki nilai, bobot komponen yang ada
 * dinormalisasi menjadi 100% dan hasilnya ditandai sementara (NL-5). Bila semua kosong: null.
 */
export function finalGrade(
  components: ComponentScores,
  weights: ComponentWeights
): { score: number | null; provisional: boolean } {
  let weighted = 0;
  let totalWeight = 0;
  let missing = 0;
  for (const key of COMPONENT_KEYS) {
    const value = components[key];
    if (value === null || value === undefined) {
      missing += 1;
      continue;
    }
    weighted += value * weights[key];
    totalWeight += weights[key];
  }
  if (totalWeight === 0) return { score: null, provisional: false };
  return { score: round1(weighted / totalWeight), provisional: missing > 0 };
}

export function gradeStatus(score: number | null): "Aman" | "Perlu perhatian" | "Belum ada nilai" {
  if (score === null) return "Belum ada nilai";
  return score >= 75 ? "Aman" : "Perlu perhatian";
}
