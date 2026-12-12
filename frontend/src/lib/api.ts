const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

function toFriendlyError(raw: string): string {
  const lower = (raw || '').toLowerCase();
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'You appear to be offline or the server is waking up. Showing saved data if available.';
  }
  if (lower.includes('inactive') || lower.includes('blocked')) {
    return 'Your account has been blocked by the administrator.';
  }
  if (lower.includes('invalid credentials') || lower.includes('incorrect')) {
    return 'Incorrect email/username or password. Please check and try again.';
  }
  if (lower.includes('value too long') || lower.includes('truncation')) {
    return 'Some external listing text was too long and has been skipped.';
  }
  return raw || 'Something went wrong. Please try again.';
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('craftleads_access_token') : null;

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res: Response;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000);
  try {
    res = await fetch(`${API_URL}${path}`, {
      ...options,
      headers,
      credentials: 'include',
      signal: controller.signal,
    });
  } catch {
    throw new Error(toFriendlyError('Failed to fetch'));
  } finally {
    clearTimeout(timeoutId);
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    const detail = String(err.detail || 'Request failed');
    // Only auto-logout when blocked (403) or explicitly unauthorized on /auth/me
    if (
      typeof window !== 'undefined' &&
      !path.startsWith('/auth/login') &&
      (res.status === 403 || (res.status === 401 && path === '/auth/me'))
    ) {
      localStorage.removeItem('craftleads_access_token');
      document.cookie = 'craftleads_token=; path=/; max-age=0';
      document.cookie = 'craftleads_role=; path=/; max-age=0';
      window.location.href = '/login';
    }
    throw new Error(toFriendlyError(detail));
  }
  return res.json();
}
