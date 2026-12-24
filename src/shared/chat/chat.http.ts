interface Envelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

const BASE = "/api/chat";

/** Calls the chat service through the app proxy and unwraps the envelope */
export async function chatCall<T>(
  path: string,
  init?: RequestInit,
  base = BASE,
): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    ...init,
    headers: { "content-type": "application/json", ...init?.headers },
  });
  const result = (await response
    .json()
    .catch(() => null)) as Envelope<T> | null;
  if (!response.ok || !result?.success)
    throw new Error(result?.message ?? "Request failed");

  return result.data as T;
}
