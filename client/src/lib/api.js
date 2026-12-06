export async function getToken() {
  const res = await fetch('/api/token', { cache: 'no-store' });
  if (!res.ok) throw new Error('Please sign in to continue');
  return (await res.json()).token;
}
export async function api(path, options = {}) {
  const token = options.public ? null : await getToken();
  const headers = { ...(options.body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}), ...options.headers };
  const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api'}${path}`, { ...options, headers, body: options.body ? JSON.stringify(options.body) : undefined, cache: 'no-store' });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}
