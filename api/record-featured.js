const key = 'record-store:featured:v1';

async function redis(command) {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  if (!url || !token) throw new Error('Storage unavailable');
  const response = await fetch(url, {
    method: 'POST', headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    body: JSON.stringify(command), signal: AbortSignal.timeout(5000),
  });
  const result = await response.json();
  if (!response.ok || result.error) throw new Error('Storage unavailable');
  return result.result;
}

async function isAdmin(req) {
  const authorization = req.headers.authorization;
  if (!authorization?.startsWith('Bearer ')) return false;
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const apiKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !apiKey) return false;
  const response = await fetch(new URL('/auth/v1/user', url), {
    headers: { Authorization: authorization, apikey: apiKey }, signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) return false;
  const user = await response.json();
  return user.app_metadata?.role === 'admin' ||
    Boolean(user.email_confirmed_at && user.email?.toLowerCase() === 'truskoolcorp@truskool.net');
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    if (req.method === 'GET') {
      const editable = req.headers.authorization ? await isAdmin(req).catch(() => false) : false;
      const saved = await redis(['GET', key]);
      return res.json({ editable, featured: saved ? JSON.parse(saved) : {} });
    }
    if (req.method !== 'PUT') return res.status(405).json({ error: 'Method not allowed' });
    if (!await isAdmin(req)) return res.status(403).json({ error: 'Admin sign-in required' });
    const { covers, monitors } = req.body || {};
    const slotsValid = (slots, size, pattern) => Array.isArray(slots) && slots.length === size &&
      slots.every(id => typeof id === 'string' && (id === '' || pattern.test(id)));
    if (!slotsValid(covers, 3, /^\d{7,15}$/) ||
        !slotsValid(monitors, 2, /^(\d{7,15}|youtube:[\w-]{11}|dv-[\w-]{1,32})$/)) {
      return res.status(400).json({ error: 'Invalid display picks' });
    }
    await redis(['SET', key, JSON.stringify({ covers, monitors })]);
    return res.json({ featured: { covers, monitors } });
  } catch {
    return res.status(503).json({ error: 'Featured display settings are temporarily unavailable' });
  }
};
