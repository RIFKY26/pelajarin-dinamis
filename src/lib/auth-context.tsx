"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { api, ApiRequestError } from "./api-client";
import type { AuthUser, Role } from "./types";

export type { AuthUser, Role };

type Result = { ok: true; user: AuthUser } | { ok: false; error: string };

type AuthContextValue = {
  user: AuthUser | null;
  /** true setelah pengecekan sesi awal ke server selesai. */
  mounted: boolean;
  login: (role: Role | undefined, email: string, password: string) => Promise<Result>;
  register: (input: { role: Role; name: string; email: string; password: string }) => Promise<Result>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<AuthUser | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const messageOf = (error: unknown) =>
  error instanceof ApiRequestError ? error.message : "Tidak dapat terhubung ke server. Periksa koneksimu.";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [mounted, setMounted] = useState(false);

  const refreshUser = useCallback(async () => {
    try {
      const { user: next } = await api<{ user: AuthUser }>("/api/auth/me");
      setUser(next);
      return next;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setMounted(true));
  }, [refreshUser]);

  const login = useCallback<AuthContextValue["login"]>(async (role, email, password) => {
    if (!email.trim() || !password) return { ok: false, error: "Email dan password wajib diisi." };
    try {
      const { user: next } = await api<{ user: AuthUser }>("/api/auth/login", { body: { email, password, role } });
      setUser(next);
      return { ok: true, user: next };
    } catch (error) {
      return { ok: false, error: messageOf(error) };
    }
  }, []);

  const register = useCallback<AuthContextValue["register"]>(async (input) => {
    try {
      const { user: next } = await api<{ user: AuthUser }>("/api/auth/register", { body: input });
      setUser(next);
      return { ok: true, user: next };
    } catch (error) {
      return { ok: false, error: messageOf(error) };
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/api/auth/logout", { method: "POST", body: {} });
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo(
    () => ({ user, mounted, login, register, logout, refreshUser }),
    [user, mounted, login, register, logout, refreshUser]
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
