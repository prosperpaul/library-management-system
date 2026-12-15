import { clearSession } from "@/lib/session";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const getToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem("token");

async function request(method: string, endpoint: string, body?: Record<string, unknown>, auth = true) {
  const token = auth ? getToken() : null;
  const res = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers: {
      ...(body && { "Content-Type": "application/json" }),
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body && JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));

  if (res.status === 401 && token) {
    // Token expired or was signed by a different server: force a fresh login.
    clearSession();
    window.location.href = "/login?expired=1";
    throw new Error("Your session has expired. Please sign in again.");
  }
  if (!res.ok) {
    // Validation failures arrive as { errors: [{ msg }] }, everything else as { message }.
    throw new Error(data.message || data.errors?.[0]?.msg || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  get: (endpoint: string) => request("GET", endpoint),
  post: (endpoint: string, body: Record<string, unknown>, auth = true) => request("POST", endpoint, body, auth),
  put: (endpoint: string, body: Record<string, unknown>) => request("PUT", endpoint, body),
  patch: (endpoint: string, body: Record<string, unknown>) => request("PATCH", endpoint, body),
  delete: (endpoint: string) => request("DELETE", endpoint),
};

/** Nudge a sleeping server awake while someone is still typing their password. */
export function wakeServer() {
  fetch(`${API_URL}/`, { mode: "no-cors" }).catch(() => {});
}

export function errorMessage(e: unknown, fallback: string): string {
  if (e instanceof TypeError) return "Could not reach the server. Check your connection and try again.";
  return e instanceof Error && e.message ? e.message : fallback;
}
