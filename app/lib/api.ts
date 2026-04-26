/**
 * Central API fetch utility — H-10.
 * All loaders/actions must use this instead of raw fetch().
 * - Base URL from process.env.API_URL (server-side only, no VITE_ leak).
 * - Throws a typed Response on non-2xx so ErrorBoundaries get status codes.
 * - Add Authorization header here when real auth is wired up.
 */
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const base = process.env.API_URL;
  if (!base) throw new Error('API_URL environment variable is not set.');

  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });

  if (!res.ok) {
    throw new Response(res.statusText || 'API error', { status: res.status });
  }

  return res.json() as Promise<T>;
}
