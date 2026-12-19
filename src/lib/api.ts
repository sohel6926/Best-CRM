export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

let accessTokenMemory: string | null = null;
let refreshTokenMemory: string | null = null;

export function setAuthTokens(accessToken: string | null, refreshToken?: string | null) {
  accessTokenMemory = accessToken;
  if (refreshToken !== undefined) {
    refreshTokenMemory = refreshToken;
  }
}

export function getAccessToken(): string | null {
  return accessTokenMemory;
}

export function clearAuthTokens() {
  accessTokenMemory = null;
  refreshTokenMemory = null;
}

async function refreshSession(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(refreshTokenMemory ? { refreshToken: refreshTokenMemory } : {}),
    });
    if (!res.ok) return null;
    const data = await res.json();
    if (data.accessToken) {
      setAuthTokens(data.accessToken, data.refreshToken);
      return data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export interface ApiRequestOptions extends RequestInit {
  idempotencyKey?: string;
  skipAuth?: boolean;
}

export async function apiRequest<T = unknown>(
  path: string,
  options: ApiRequestOptions = {}
): Promise<T> {
  const { idempotencyKey, skipAuth, headers, ...rest } = options;
  const reqHeaders = new Headers(headers);

  if (!(rest.body instanceof FormData) && !reqHeaders.has('Content-Type')) {
    reqHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth && accessTokenMemory) {
    reqHeaders.set('Authorization', `Bearer ${accessTokenMemory}`);
  }

  if (idempotencyKey) {
    reqHeaders.set('Idempotency-Key', idempotencyKey);
  }

  let response = await fetch(`${API_BASE_URL}${path}`, {
    ...rest,
    headers: reqHeaders,
    credentials: 'include',
  });

  if (response.status === 401 && !skipAuth) {
    const nextToken = await refreshSession();
    if (nextToken) {
      reqHeaders.set('Authorization', `Bearer ${nextToken}`);
      response = await fetch(`${API_BASE_URL}${path}`, {
        ...rest,
        headers: reqHeaders,
        credentials: 'include',
      });
    }
  }

  const contentType = response.headers.get('content-type') || '';
  const payload = contentType.includes('application/json')
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const message =
      typeof payload === 'object' && payload && 'error' in payload
        ? String((payload as { error: unknown }).error)
        : `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload as T;
}
