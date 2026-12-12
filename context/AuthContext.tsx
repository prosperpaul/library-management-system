"use client";

import { createContext, useContext, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { api, errorMessage } from "@/lib/api";
import { clearSession, getSession, saveSession, subscribeSession, type Session, type User } from "@/lib/session";

interface AuthContextType {
  user: User | null;
  token: string | null;
  /** True until the browser has been checked for a saved session. */
  loading: boolean;
  login: (email: string, password: string) => Promise<string | null>;
  register: (name: string, email: string, password: string) => Promise<string | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Calls an auth endpoint and, on success, stores the session.
// Returns null on success or an error message to show the user.
async function authenticate(endpoint: string, body: Record<string, unknown>, fallback: string): Promise<string | null> {
  try {
    const data = await api.post(endpoint, body, false);
    if (!data.token) return data.message || fallback;
    saveSession({
      token: data.token,
      user: { id: data._id, name: data.name, email: data.email, role: data.role || "attendant" },
    });
    return null;
  } catch (e) {
    return errorMessage(e, fallback);
  }
}

const login = (email: string, password: string) =>
  authenticate("/auth/login", { email, password }, "Email or password is incorrect.");

const register = (name: string, email: string, password: string) =>
  authenticate("/auth/register", { name, email, password }, "Could not create the account. Try again.");

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore<Session | null | undefined>(subscribeSession, getSession, () => undefined);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    loading: session === undefined,
    login, register, logout: clearSession,
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
