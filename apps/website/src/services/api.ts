const API_BASE =
  (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ||
  'http://localhost:5000/api';

export async function fetchPublicJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'GET',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) {
    throw new Error(`API ${res.status}`);
  }
  return (await res.json()) as T;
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
