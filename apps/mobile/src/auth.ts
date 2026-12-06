// Google sign-in (web): talks to the API's /auth endpoints and keeps the session in this browser.
import { API_BASE_URL } from "./config";

export type User = { id: number; email: string; name: string; picture: string; created_at: string };
export type Session = { token: string; expires_at: string; user: User };
export type AuthConfig = { enabled: boolean; google_client_id: string | null };

const KEY = "jyotish.session";

async function call<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new Error("NETWORK");
  }
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(body?.detail?.code ?? `HTTP_${response.status}`) as Error & { status?: number };
    error.status = response.status;
    throw error;
  }
  return body as T;
}

export const getAuthConfig = () => call<AuthConfig>("/auth/config");
export const exchangeGoogleCredential = (credential: string) =>
  call<Session>("/auth/google", { method: "POST", body: JSON.stringify({ credential }) });
export const fetchMe = (token: string) => call<{ user: User }>("/auth/me", {}, token);
export const logout = (token: string) => call<{ ok: boolean }>("/auth/logout", { method: "POST" }, token);
export const deleteAccount = (token: string) => call<{ ok: boolean }>("/auth/account", { method: "DELETE" }, token);

// The session lives in this browser's localStorage until sign-out or expiry.
export function loadSession(): Session | null {
  try {
    const raw = typeof localStorage !== "undefined" ? localStorage.getItem(KEY) : null;
    const session = raw ? (JSON.parse(raw) as Session) : null;
    return session && new Date(session.expires_at).getTime() > Date.now() ? session : null;
  } catch {
    return null;
  }
}

export function saveSession(session: Session | null) {
  if (typeof localStorage === "undefined") return;
  if (session) localStorage.setItem(KEY, JSON.stringify(session));
  else localStorage.removeItem(KEY);
}

/** Header for API calls that need the signed-in user (used later for AI limits and saved history). */
export function authHeader(): Record<string, string> {
  const session = loadSession();
  return session ? { Authorization: `Bearer ${session.token}` } : {};
}
