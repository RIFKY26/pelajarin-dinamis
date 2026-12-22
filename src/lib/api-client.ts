// Pembungkus fetch untuk memanggil Route Handler dari komponen client.
export class ApiRequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string
  ) {
    super(message);
  }
}

export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  const response = await fetch(path, {
    method: init?.method ?? (init?.body !== undefined ? "POST" : "GET"),
    headers: init?.body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    // body kosong / bukan JSON
  }
  if (!response.ok) {
    const body = (payload ?? {}) as { error?: string; code?: string };
    throw new ApiRequestError(response.status, body.error ?? "Terjadi kesalahan. Coba lagi.", body.code);
  }
  return payload as T;
}
