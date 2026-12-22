"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { api, ApiRequestError } from "./api-client";
import { useAuth } from "./auth-context";
import type {
  ActivityHistory,
  AdaptationSettings,
  AppSettings,
  Badge,
  HomeMode,
  LeaderboardEntry,
  OnboardingPayload,
  StudentClass,
  StudentProfile,
  StudentState,
  Subject,
  TextSize,
  Theme,
  ToastTone,
  WeeklyStreakDay,
} from "./types";

export type {
  AdaptationSettings,
  AppSettings,
  HomeMode,
  StudentProfile,
  TextSize,
  Theme,
  ToastTone,
  ActivityHistory,
};

type Toast = { id: number; message: string; tone: ToastTone };
type ActionResult = { ok: true } | { ok: false; error: string };

type AppContextValue = {
  /** Hydrasi klien selesai (aman membaca jam/tema). */
  mounted: boolean;
  /** true selama data siswa dari database belum selesai dimuat. */
  isLoading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  settings: AppSettings;
  profile: StudentProfile;
  xp: number;
  streak: number;
  todayMinutes: number;
  dailyGoal: number;
  completedActivities: number;
  subjectXp: Record<string, number>;
  joinedSubjects: string[];
  classes: StudentClass[];
  parentCode: string;
  history: ActivityHistory[];
  subjects: Subject[];
  badges: Badge[];
  leaderboard: LeaderboardEntry[];
  weeklyStreak: WeeklyStreakDay[];
  resolvedTheme: "light" | "dark";
  isNight: boolean;
  toast: Toast | null;
  setTheme: (theme: Theme) => void;
  setTextSize: (size: TextSize) => void;
  setHomeMode: (mode: HomeMode) => void;
  toggleAdaptation: (key: keyof AdaptationSettings) => void;
  setDailyGoal: (minutes: number) => void;
  resetSettings: () => void;
  completeOnboarding: (payload: OnboardingPayload) => Promise<ActionResult>;
  updateProfile: (patch: { name?: string; school?: string; goal?: string }) => Promise<ActionResult>;
  joinClass: (code: string) => Promise<{ ok: true; subject: string } | { ok: false; error: string }>;
  regenerateParentCode: () => Promise<void>;
  notify: (message: string, tone?: ToastTone) => void;
  clearToast: () => void;
};

const DEFAULT_SETTINGS: AppSettings = {
  theme: "light",
  textSize: "md",
  homeMode: "seimbang",
  adaptations: { theme: true, layout: true, content: true, context: true },
};

const EMPTY_PROFILE: StudentProfile = {
  name: "",
  school: "",
  level: "SMA",
  grade: "11",
  goal: "",
  interests: [],
  habit: "",
  onboarded: false,
};

// Hanya preferensi tampilan non-sensitif yang disimpan lokal (agar tidak berkedip sebelum render).
// Seluruh data bisnis (profil, XP, progres, dsb.) berasal dari database.
const THEME_CACHE_KEY = "pelajarin:v1";

const isDarkHour = (hour: number) => hour >= 18 || hour < 6;

function resolveTheme(theme: Theme, contextAdaptation: boolean, hour: number): "light" | "dark" {
  if (theme === "light" || theme === "dark") return theme;
  return contextAdaptation && isDarkHour(hour) ? "dark" : "light";
}

const errorMessage = (error: unknown) =>
  error instanceof ApiRequestError ? error.message : "Tidak dapat terhubung ke server. Periksa koneksimu.";

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const { user, mounted: authReady } = useAuth();
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [dailyGoal, setDailyGoalState] = useState(15);
  const [student, setStudent] = useState<StudentState | null>(null);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [hour, setHour] = useState(10);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Cache tema lokal.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(THEME_CACHE_KEY);
      const cached = raw ? (JSON.parse(raw) as { settings?: Partial<AppSettings> }).settings : null;
      if (cached) {
        setSettings((current) => ({
          ...current,
          theme: cached.theme ?? current.theme,
          textSize: cached.textSize ?? current.textSize,
          adaptations: { ...current.adaptations, ...(cached.adaptations ?? {}) },
        }));
      }
    } catch {
      // abaikan
    }
    setHour(new Date().getHours());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    try {
      window.localStorage.setItem(THEME_CACHE_KEY, JSON.stringify({ settings }));
    } catch {
      // abaikan
    }
  }, [settings, mounted]);

  useEffect(() => {
    const resolved = resolveTheme(settings.theme, settings.adaptations.context, hour);
    document.documentElement.dataset.theme = resolved;
    document.documentElement.dataset.text = settings.textSize;
  }, [settings.theme, settings.textSize, settings.adaptations.context, hour]);

  const load = useCallback(async () => {
    if (!user) return;
    setError(null);
    try {
      if (user.role === "student") {
        const [state, catalog] = await Promise.all([
          api<StudentState>("/api/dashboard"),
          api<{ subjects: Subject[] }>("/api/subjects"),
        ]);
        setStudent(state);
        setSubjects(catalog.subjects);
        setSettings(state.settings);
        setDailyGoalState(state.dailyGoal);
      } else {
        const result = await api<{ settings: AppSettings; dailyGoal: number }>("/api/settings");
        setSettings(result.settings);
        setDailyGoalState(result.dailyGoal);
      }
      setLoadedFor(user.id);
    } catch (caught) {
      setError(errorMessage(caught));
      setLoadedFor(user.id);
    }
  }, [user]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      setStudent(null);
      setSubjects([]);
      setLoadedFor(null);
      setError(null);
      return;
    }
    if (loadedFor !== user.id) void load();
  }, [authReady, user, loadedFor, load]);

  const isLoading = Boolean(user && user.role === "student" && loadedFor !== user.id);

  const notify = useCallback((message: string, tone: ToastTone = "success") => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = setTimeout(() => setToast(null), 4200);
  }, []);

  // Simpan ke database (optimistic: UI langsung berubah, gagal -> toast & muat ulang).
  const persistSettings = useCallback(
    (body: Record<string, unknown>) => {
      if (!user) return;
      api("/api/settings", { method: "PATCH", body }).catch(() => {
        notify("Pengaturan belum tersimpan di server. Coba lagi.", "warning");
        void load();
      });
    },
    [user, notify, load]
  );

  const setTheme = useCallback((theme: Theme) => {
    setSettings((current) => ({ ...current, theme }));
    persistSettings({ theme });
  }, [persistSettings]);

  const setTextSize = useCallback((textSize: TextSize) => {
    setSettings((current) => ({ ...current, textSize }));
    persistSettings({ textSize });
  }, [persistSettings]);

  const setHomeMode = useCallback((homeMode: HomeMode) => {
    setSettings((current) => ({ ...current, homeMode }));
    persistSettings({ homeMode });
  }, [persistSettings]);

  const toggleAdaptation = useCallback(
    (key: keyof AdaptationSettings) => {
      const next = { ...settings.adaptations, [key]: !settings.adaptations[key] };
      setSettings((current) => ({ ...current, adaptations: next }));
      persistSettings({ adaptations: next });
    },
    [settings.adaptations, persistSettings]
  );

  const setDailyGoal = useCallback(
    (minutes: number) => {
      setDailyGoalState(minutes);
      persistSettings({ dailyGoal: minutes });
      notify(`Target harian diatur ke ${minutes} menit.`, "info");
    },
    [persistSettings, notify]
  );

  const resetSettings = useCallback(() => {
    setSettings(DEFAULT_SETTINGS);
    persistSettings({
      theme: DEFAULT_SETTINGS.theme,
      textSize: DEFAULT_SETTINGS.textSize,
      homeMode: DEFAULT_SETTINGS.homeMode,
      adaptations: DEFAULT_SETTINGS.adaptations,
    });
    notify("Tampilan dikembalikan ke pengaturan awal.", "info");
  }, [persistSettings, notify]);

  const completeOnboarding = useCallback<AppContextValue["completeOnboarding"]>(
    async (payload) => {
      try {
        await api("/api/onboarding", { body: payload });
        setLoadedFor(null); // paksa muat ulang dari database
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: errorMessage(caught) };
      }
    },
    []
  );

  const updateProfile = useCallback<AppContextValue["updateProfile"]>(
    async (patch) => {
      try {
        await api("/api/profile", { method: "PATCH", body: patch });
        await load();
        return { ok: true };
      } catch (caught) {
        return { ok: false, error: errorMessage(caught) };
      }
    },
    [load]
  );

  const joinClass = useCallback<AppContextValue["joinClass"]>(
    async (code) => {
      try {
        const result = await api<{ joined: { name: string; subjectSlug: string } }>("/api/classes", { body: { code } });
        await load();
        return { ok: true, subject: result.joined.name };
      } catch (caught) {
        return { ok: false, error: errorMessage(caught) };
      }
    },
    [load]
  );

  const regenerateParentCode = useCallback(async () => {
    try {
      await api("/api/profile/parent-code", { method: "POST", body: {} });
      await load();
      notify("Kode tautan orang tua baru dibuat. Kode lama tidak berlaku lagi.", "success");
    } catch (caught) {
      notify(errorMessage(caught), "warning");
    }
  }, [load, notify]);

  const clearToast = useCallback(() => setToast(null), []);

  const resolvedTheme = resolveTheme(settings.theme, settings.adaptations.context, hour);

  const value = useMemo<AppContextValue>(
    () => ({
      mounted,
      isLoading,
      error,
      refresh: load,
      settings,
      profile: student?.profile ?? EMPTY_PROFILE,
      xp: student?.xp ?? 0,
      streak: student?.streak ?? 0,
      todayMinutes: student?.todayMinutes ?? 0,
      dailyGoal,
      completedActivities: student?.completedActivities ?? 0,
      subjectXp: student?.subjectXp ?? {},
      joinedSubjects: student?.joinedSubjects ?? [],
      classes: student?.classes ?? [],
      parentCode: student?.parentCode ?? "",
      history: student?.history ?? [],
      subjects,
      badges: student?.badges ?? [],
      leaderboard: student?.leaderboard ?? [],
      weeklyStreak: student?.weeklyStreak ?? [],
      resolvedTheme,
      isNight: isDarkHour(hour),
      toast,
      setTheme,
      setTextSize,
      setHomeMode,
      toggleAdaptation,
      setDailyGoal,
      resetSettings,
      completeOnboarding,
      updateProfile,
      joinClass,
      regenerateParentCode,
      notify,
      clearToast,
    }),
    [
      mounted, isLoading, error, load, settings, student, dailyGoal, subjects, resolvedTheme, hour, toast,
      setTheme, setTextSize, setHomeMode, toggleAdaptation, setDailyGoal, resetSettings, completeOnboarding,
      updateProfile, joinClass, regenerateParentCode, notify, clearToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error("useApp must be used inside AppProvider");
  return context;
}

export { DEFAULT_SETTINGS };
