"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import { api, errorMessage } from "@/lib/api";
import { clearSession, getSession, saveSession, subscribeSession, type Session, type User } from "@/lib/session";

interface AuthContextType {
  user: User | null;
  token: string | null;
  /** True until the browser has been checked for a saved session. */
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthResult>;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  verifyCode: (challenge: string, code: string, remember: boolean) => Promise<AuthResult>;
  resendCode: (challenge: string) => Promise<AuthResult>;
  logout: () => void;
}

/** When sign-in needs the emailed code: what to show and send back. */
export interface CodeCheck { challenge: string; email: string }
/** Exactly one of these is set, unless signing in simply worked. */
export interface AuthResult { error?: string; check?: CodeCheck }

// Remembered after "Don't ask again on this device", and kept after signing out.
const DEVICE_KEY = "trusted-device";
const device = () => { try { return localStorage.getItem(DEVICE_KEY) ?? undefined; } catch { return undefined; } };

const AuthContext = createContext<AuthContextType>({} as AuthContextType);

// Calls an auth endpoint and stores the session, or passes on the request for a code.
async function authenticate(endpoint: string, body: Record<string, unknown>, fallback: string): Promise<AuthResult> {
  try {
    const data = await api.post(endpoint, body, false);
    if (data.verify) return { check: { challenge: data.challenge, email: data.email } };
    if (!data.token) return { error: data.message || fallback };
    if (data.device) localStorage.setItem(DEVICE_KEY, data.device);
    saveSession({
      token: data.token,
      user: { id: data._id, name: data.name, email: data.email, role: data.role || "member" },
    });
    return {};
  } catch (e) {
    return { error: errorMessage(e, fallback) };
  }
}

const login = (email: string, password: string) =>
  authenticate("/auth/login", { email, password, device: device() }, "Email or password is incorrect.");

const register = (name: string, email: string, password: string) =>
  authenticate("/auth/register", { name, email, password }, "Could not create the account. Try again.");

const verifyCode = (challenge: string, code: string, remember: boolean) =>
  authenticate("/auth/verify-login", { challenge, code, remember }, "That code did not work. Try again.");

const resendCode = (challenge: string) =>
  authenticate("/auth/resend-code", { challenge }, "A new code was not sent. Try again.");

export function AuthProvider({ children }: { children: ReactNode }) {
  const session = useSyncExternalStore<Session | null | undefined>(subscribeSession, getSession, () => undefined);

  // The admin may have changed this person's role since they signed in.
  const token = session?.token;
  useEffect(() => {
    if (!token) return;
    api.get("/auth/me").then((me) => {
      const now = getSession();
      if (!now || now.token !== token) return;
      if (me.role !== now.user.role || me.name !== now.user.name) {
        saveSession({ token, user: { ...now.user, name: me.name, role: me.role } });
      }
    }).catch(() => { /* offline or asleep: keep the saved copy */ });
  }, [token]);

  const value = useMemo(() => ({
    user: session?.user ?? null,
    token: session?.token ?? null,
    loading: session === undefined,
    login, register, verifyCode, resendCode, logout: clearSession,
  }), [session]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
