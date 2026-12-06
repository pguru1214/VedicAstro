// Google Identity Services (the official "Sign in with Google" button), loaded once from Google's CDN. Web only.
type Gis = {
  accounts: { id: {
    initialize: (o: { client_id: string; callback: (r: { credential?: string }) => void; auto_select?: boolean; itp_support?: boolean }) => void;
    renderButton: (el: HTMLElement, o: Record<string, unknown>) => void;
    disableAutoSelect: () => void;
  } };
};

const gis = () => (globalThis as unknown as { google?: Gis }).google;
let scriptPromise: Promise<void> | null = null;
let initializedFor = "";
let handler: (credential: string | null) => void = () => undefined;

export function loadGis(): Promise<void> {
  if (gis()?.accounts?.id) return Promise.resolve();
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://accounts.google.com/gsi/client";
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () => { scriptPromise = null; reject(new Error("GIS")); };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
}

/** Draw Google's button into `el`. `onCredential` gets the ID token, or null if Google returned none. */
export async function renderGoogleButton(el: HTMLElement, clientId: string, locale: string,
  onCredential: (credential: string | null) => void, look: Record<string, unknown> = {}) {
  await loadGis();
  const id = gis()?.accounts.id;
  if (!id) throw new Error("GIS");
  handler = onCredential;
  if (initializedFor !== clientId) {
    id.initialize({ client_id: clientId, callback: ({ credential }) => handler(credential ?? null), itp_support: true });
    initializedFor = clientId;
  }
  el.innerHTML = "";
  id.renderButton(el, { type: "standard", theme: "filled_black", size: "large", shape: "pill", text: "continue_with",
    logo_alignment: "left", locale, ...look });
}

/** After sign-out, stop Google from silently picking the same account next time. */
export function forgetGoogleChoice() {
  gis()?.accounts.id.disableAutoSelect();
}
