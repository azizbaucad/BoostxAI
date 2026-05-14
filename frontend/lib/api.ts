const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/v1';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;
  const authHeader: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json; charset=utf-8', ...authHeader, ...init?.headers },
      credentials: 'include',
    });
  } catch {
    throw new ApiError(0, 'Problème de réseau — vérifiez votre connexion internet.');
  }

  const body = res.status !== 204 ? await res.json().catch(() => undefined) : undefined;
  if (!res.ok) {
    const raw = body?.message;
    const message =
      res.status >= 500
        ? 'Erreur serveur — réessayez dans quelques instants.'
        : typeof raw === 'string'
        ? raw
        : Array.isArray(raw)
        ? raw.join(', ')
        : 'Requête échouée.';
    throw new ApiError(res.status, message);
  }
  return body as T;
}

export const api = {
  get: <T>(path: string, headers?: HeadersInit) =>
    apiFetch<T>(path, { method: 'GET', headers }),
  post: <T>(path: string, data?: unknown, headers?: HeadersInit) =>
    apiFetch<T>(path, { method: 'POST', body: JSON.stringify(data), headers }),
  patch: <T>(path: string, data?: unknown) =>
    apiFetch<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
  put: <T>(path: string, data?: unknown) =>
    apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(data) }),
  delete: <T>(path: string) =>
    apiFetch<T>(path, { method: 'DELETE' }),
};
