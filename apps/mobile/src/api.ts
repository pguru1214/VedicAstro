import { authHeader } from "./auth";
import { API_BASE_URL } from "./config";

export type Locale = "en" | "te" | "ta";

export type ApiError = {
  detail?: { code?: string; message?: string } | string;
};


export async function postJson<T>(path: string, body: unknown): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method: "POST",
      // The session token lets the server count the daily AI allowance; other endpoints ignore it.
      headers: { "Content-Type": "application/json", ...authHeader() },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the API. Start the FastAPI server and check the API URL.");
  }

  const payload = (await response.json().catch(() => ({}))) as ApiError & T;
  if (!response.ok) {
    const detail = payload.detail;
    const message = typeof detail === "string" ? detail : detail?.message;
    const failure = new Error(message ?? `Request failed (${response.status}).`) as Error & { code?: string };
    if (typeof detail === "object" && detail?.code) failure.code = detail.code;
    throw failure;
  }
  return payload;
}
