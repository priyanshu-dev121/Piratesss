const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

export async function fetchPublicJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        method: 'GET',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
        signal,
      });
      if (!res.ok) {
        if (res.status >= 500 && attempt === 0) {
          await new Promise((r) => setTimeout(r, 400));
          continue;
        }
        throw new Error(`API ${res.status}`);
      }
      return (await res.json()) as T;
    } catch (err) {
      if (signal?.aborted) throw err;
      lastError = err;
      if (attempt === 0) {
        await new Promise((r) => setTimeout(r, 400));
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Failed to fetch API');
}

export async function submitPublicApplication(payload: {
  fullName: string;
  ign: string;
  age: number;
  gameId: string;
  preferredRole: string;
  experience: string;
  socialMedia: string;
  gameplayLink: string;
  additionalInformation?: string;
  website: string; // honeypot
}): Promise<{ message: string; id: string }> {
  const res = await fetch(`${API_BASE}/public/applications`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || `Submission failed (${res.status})`);
  }
  return data as { message: string; id: string };
}
