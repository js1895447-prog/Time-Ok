// Tiny fetch wrapper used by the admin screens and public forms.
export async function api(url, { method = 'GET', body, formData } = {}) {
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: formData || (body ? JSON.stringify(body) : undefined),
    cache: 'no-store',
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }

  if (!res.ok) {
    if (res.status === 401 && typeof window !== 'undefined' && !url.startsWith('/api/auth/login')) {
      window.location.href = '/admin/login';
    }
    const err = new Error(data?.error || 'Request failed. Please try again.');
    err.fields = data?.fields || {};
    err.status = res.status;
    throw err;
  }
  return data;
}
