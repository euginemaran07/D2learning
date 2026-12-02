import type { ApiErrorShape } from '@shared/types/domain';

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie
    .split('; ')
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split('=').slice(1).join('=')) : null;
}

let csrfPromise: Promise<string> | null = null;

export async function ensureCsrfToken(): Promise<string> {
  const existing = getCookie('d2_csrf');
  if (existing) return existing;
  if (!csrfPromise) {
    csrfPromise = fetch('/api/v1/auth/csrf', { credentials: 'include' })
      .then((res) => res.json() as Promise<{ csrfToken: string }>)
      .then((data) => data.csrfToken)
      .finally(() => {
        csrfPromise = null;
      });
  }
  return csrfPromise;
}

async function performFetch<T>(
  path: string,
  init: RequestInit = {},
  allowRefresh = true
): Promise<T> {
  const method = (init.method ?? 'GET').toUpperCase();
  const headers = new Headers(init.headers ?? {});

  if (
    init.body &&
    !(init.body instanceof FormData) &&
    !headers.has('Content-Type')
  ) {
    headers.set('Content-Type', 'application/json');
  }

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrf = await ensureCsrfToken();
    headers.set('X-CSRF-Token', csrf);
  }

  const response = await fetch(`/api/v1${path}`, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (
    response.status === 401 &&
    allowRefresh &&
    !path.startsWith('/auth/login') &&
    !path.startsWith('/auth/refresh') &&
    !path.startsWith('/auth/register')
  ) {
    const csrf = await ensureCsrfToken();
    const refreshRes = await fetch('/api/v1/auth/refresh', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-CSRF-Token': csrf },
    });
    if (refreshRes.ok) {
      return performFetch<T>(path, init, false);
    }
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get('content-type') ?? '';
  if (!contentType.includes('application/json')) {
    if (!response.ok) {
      throw new ApiError(response.status, 'HTTP_ERROR', `Request failed (${response.status})`);
    }
    return (await response.text()) as unknown as T;
  }

  const json = (await response.json()) as unknown;
  if (!response.ok) {
    const errShape = json as Partial<ApiErrorShape>;
    throw new ApiError(
      response.status,
      errShape.error?.code ?? 'API_ERROR',
      errShape.error?.message ?? 'Request failed',
      errShape.error?.details
    );
  }

  return json as T;
}

export function getErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof Error) return err.message;
  return 'Something went wrong. Please try again.';
}

export const api = {
  get: <T>(path: string) => performFetch<T>(path, { method: 'GET' }),
  post: <T>(path: string, body?: unknown) =>
    performFetch<T>(path, {
      method: 'POST',
      body:
        body === undefined
          ? undefined
          : body instanceof FormData
          ? body
          : JSON.stringify(body),
    }),
  patch: <T>(path: string, body?: unknown) =>
    performFetch<T>(path, {
      method: 'PATCH',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  put: <T>(path: string, body?: unknown) =>
    performFetch<T>(path, {
      method: 'PUT',
      body: body === undefined ? undefined : JSON.stringify(body),
    }),
  delete: <T = void>(path: string) => performFetch<T>(path, { method: 'DELETE' }),
};
