// Everything the app keeps in localStorage about the signed-in person.
import { clearCache } from "@/lib/cache";

export type Role = "admin" | "attendant" | "member";
export const isStaff = (user: User | null | undefined) => user?.role === "admin" || user?.role === "attendant";

export interface User { id: string; name: string; email: string; role: Role }
export interface Session { token: string; user: User }

const listeners = new Set<() => void>();
let current: Session | null | undefined; // undefined = not read yet

function isExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/")));
    return typeof payload.exp === "number" && payload.exp * 1000 < Date.now();
  } catch {
    return true; // malformed token
  }
}

function read(): Session | null {
  try {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");
    if (token && user && !isExpired(token)) return { token, user: JSON.parse(user) };
    if (token || user) wipe();
  } catch { /* storage blocked or corrupt: treat as signed out */ }
  return null;
}

function wipe() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  clearCache();
}

export function getSession(): Session | null {
  if (current === undefined) current = read();
  return current;
}

export function saveSession(session: Session) {
  clearCache(); // never show one person's saved data to the next
  localStorage.setItem("token", session.token);
  localStorage.setItem("user", JSON.stringify(session.user));
  current = session;
  listeners.forEach((l) => l());
}

export function clearSession() {
  wipe();
  current = null;
  listeners.forEach((l) => l());
}

export function subscribeSession(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
