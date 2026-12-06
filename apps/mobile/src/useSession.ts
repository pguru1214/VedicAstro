// Who is signed in: reads the saved session, checks it with the server, and tells the app whether to show login.
import { useCallback, useEffect, useState } from "react";
import { Platform } from "react-native";
import { type AuthConfig, type Session, fetchMe, getAuthConfig, loadSession, saveSession } from "./auth";

export type AuthState = {
  /** "loading" until the server answers; "offline" if it cannot be reached. */
  status: "loading" | "offline" | "disabled" | "signed_out" | "signed_in";
  config: AuthConfig | null;
  session: Session | null;
  setSession: (session: Session | null) => void;
  retry: () => void;
};

export function useSession(): AuthState {
  const web = Platform.OS === "web";
  const [config, setConfig] = useState<AuthConfig | null | undefined>(undefined);
  const [session, setSessionState] = useState<Session | null>(() => (web ? loadSession() : null));
  const [checked, setChecked] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const setSession = useCallback((next: Session | null) => {
    saveSession(next);
    setSessionState(next);
  }, []);

  useEffect(() => {
    if (!web) return;
    let alive = true;
    setConfig(undefined);
    getAuthConfig().then((c) => alive && setConfig(c)).catch(() => alive && setConfig(null));
    const saved = loadSession();
    if (!saved) { setChecked(true); return () => { alive = false; }; }
    fetchMe(saved.token)
      .then(({ user }) => alive && setSession({ ...saved, user }))
      .catch((e: Error & { status?: number }) => { if (alive && e.status === 401) setSession(null); })
      .finally(() => alive && setChecked(true));
    return () => { alive = false; };
  }, [web, attempt, setSession]);

  let status: AuthState["status"];
  if (!web) status = "disabled"; // Android sign-in comes later
  else if (config === undefined || !checked) status = "loading";
  else if (config === null) status = "offline";
  else if (!config.enabled) status = "disabled";
  else status = session ? "signed_in" : "signed_out";

  return { status, config: config ?? null, session, setSession, retry: () => setAttempt((n) => n + 1) };
}
