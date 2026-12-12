const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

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

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && !path.startsWith('/auth/login') && typeof window !== 'undefined') {
      localStorage.removeItem('craftleads_access_token');
      sessionStorage.clear();
      document.cookie = 'craftleads_token=; path=/; max-age=0';
      document.cookie = 'craftleads_role=; path=/; max-age=0';
      window.location.href = '/login';
    }
    const err = await res.json().catch(() => ({ detail: 'Request failed' }));
    throw new Error(err.detail || 'Request failed');
  }
  return res.json();
}
