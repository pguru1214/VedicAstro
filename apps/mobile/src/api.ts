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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Cannot reach the API. Start the FastAPI server and check the API URL.");
  }

  const payload = (await response.json().catch(() => ({}))) as ApiError & T;
  if (!response.ok) {
    const detail = payload.detail;
    const message = typeof detail === "string" ? detail : detail?.message;
    throw new Error(message ?? `Request failed (${response.status}).`);
  }
  return payload;
}
