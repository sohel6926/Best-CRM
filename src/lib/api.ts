export const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:5000'
).replace(/\/+$/, '');

const ACCESS_TOKEN_KEY = 'bestcrm_access_token';
const REFRESH_TOKEN_KEY = 'bestcrm_refresh_token';

let accessTokenMemory: string | null = null;
let refreshTokenMemory: string | null = null;

function readStorage(key: string): string | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage.getItem(key) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null) {
  try {
    if (typeof window === 'undefined') return;
    if (value) {
      window.localStorage.setItem(key, value);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // ignore storage quota/private mode errors
  }
}

export function setAuthTokens(accessToken: string | null, refreshToken?: string | null) {
  accessTokenMemory = accessToken;
  writeStorage(ACCESS_TOKEN_KEY, accessToken);
  if (refreshToken !== undefined) {
    refreshTokenMemory = refreshToken;
    writeStorage(REFRESH_TOKEN_KEY, refreshToken);
  }
}

export function getAccessToken(): string | null {
  if (!accessTokenMemory) {
    accessTokenMemory = readStorage(ACCESS_TOKEN_KEY);
  }
  return accessTokenMemory;
}

export function getRefreshToken(): string | null {
  if (!refreshTokenMemory) {
    refreshTokenMemory = readStorage(REFRESH_TOKEN_KEY);
  }
  return refreshTokenMemory;
}

export function clearAuthTokens() {
  accessTokenMemory = null;
  refreshTokenMemory = null;
  writeStorage(ACCESS_TOKEN_KEY, null);
  writeStorage(REFRESH_TOKEN_KEY, null);
}

async function refreshSession(): Promise<string | null> {
  try {
    const storedRefresh = getRefreshToken();
    const res = await fetch(`${API_BASE_URL}/api/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(storedRefresh ? { refreshToken: storedRefresh } : {}),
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

  const activeToken = getAccessToken();
  if (!skipAuth && activeToken) {
    reqHeaders.set('Authorization', `Bearer ${activeToken}`);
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
