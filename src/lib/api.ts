/** Server address, from EXPO_PUBLIC_API_URL in .env. Without it the app works on this phone only. */
const BASE = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '') ?? '';
export const online = !!BASE;
/** The link a cook opens to join and see today's menu in any browser. */
export const inviteLink = (code: string) => `${BASE}/c/${code}`;

export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export async function api<T = unknown>(method: string, path: string, body?: unknown, token?: string): Promise<T> {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'content-type': 'application/json', ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, (data as { error?: string }).error ?? `HTTP ${res.status}`);
  return data as T;
}
