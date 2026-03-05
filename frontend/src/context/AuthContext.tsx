"use client";

import { authApi, type LoginResponse, type RegisterResponse } from "@/lib/api";
import { STORAGE_KEYS } from "@/lib/constants";
import type { AuthUser, LoginPayload, UserRole } from "@/types";
import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

// ─── Types ───────────────────────────────────────────────────────────────────

interface RegisterPayload {
  organizationName: string;
  mobile: string;
  email?: string;
  password: string;
  firstName: string;
  lastName: string;
}

interface AuthState {
  user: AuthUser | null;
  loading: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
  hasRole: (...roles: UserRole[]) => boolean;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthState | undefined>(undefined);

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // On mount check for stored user (cookie-based auth means server validates)
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.USER);
    if (stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem(STORAGE_KEYS.USER);
      }
    }
    setLoading(false);
  }, []);

  const login = useCallback(async (payload: LoginPayload) => {
    const data = (await authApi.login(payload)) as LoginResponse;
    const authUser: AuthUser = data.user;
    setUser(authUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authUser));
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
  }, []);

  const register = useCallback(async (payload: RegisterPayload) => {
    const data = (await authApi.register(payload)) as RegisterResponse;
    const authUser: AuthUser = data.user;
    setUser(authUser);
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(authUser));
    localStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Silently fail - user is logging out anyway
    }
    setUser(null);
    localStorage.removeItem(STORAGE_KEYS.USER);
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  }, []);

  const hasRole = useCallback(
    (...roles: UserRole[]) => {
      if (!user) return false;
      return roles.includes(user.role);
    },
    [user]
  );

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
