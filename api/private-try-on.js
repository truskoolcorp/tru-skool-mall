const { createHmac, timingSafeEqual } = require('node:crypto');

const hoeTopReferences = new Map([
  [
    "hoe-0",
    "https://mall.truskool.net/assets/showrooms/hoe-0.jpg"
  ],
  [
    "hoe-1",
    "https://mall.truskool.net/assets/showrooms/hoe-1.jpg"
  ],
  [
    "hoe-2",
    "https://mall.truskool.net/assets/showrooms/hoe-2.jpg"
  ],
  [
    "hoe-3",
    "https://mall.truskool.net/assets/showrooms/hoe-3.jpg"
  ],
  [
    "hoe-tee-black",
    "https://www.hoeonline.us/images/hoe-premium-tee-black.jpg"
  ]
]);

const garmentReferences = new Map([
  ...hoeTopReferences,
  ['concrete-rose-cream', 'https://mall.truskool.net/assets/showrooms/cr-cream-corset-front.jpg'],
  ['concrete-rose-varsity', 'https://mall.truskool.net/assets/showrooms/cr-varsity-burgundy.webp'],
  ['concrete-rose-varsity-white', 'https://mall.truskool.net/assets/showrooms/cr-varsity-white.webp'],
  ['wanderlust-layover', 'https://mall.truskool.net/assets/showrooms/wl-capsule-0.jpg'],
]);

const sessionCookie = '__Host-mall-try-on';
const sessionSeconds = 8 * 60 * 60;

function equal(left, right) {
  const a = Buffer.from(left);
  const b = Buffer.from(right);
  return a.length === b.length && timingSafeEqual(a, b);
}

function signSession(expiry, pilot) {
  return createHmac('sha256', pilot).update('mall-fitting-room:' + expiry).digest('base64url');
}

function hasSession(req, pilot) {
  const cookie = (req.headers.cookie || '').split(';').map(value => value.trim())
    .find(value => value.startsWith(sessionCookie + '='));
  const [expiry, signature] = (cookie?.slice(sessionCookie.length + 1) || '').split('.');
  return /^\d{13}$/.test(expiry) && Number(expiry) > Date.now() &&
    Boolean(signature) && equal(signature, signSession(expiry, pilot));
}

const reserveQuota = `
  if tonumber(redis.call('GET', KEYS[1]) or '0') >= 3 or
     tonumber(redis.call('GET', KEYS[2]) or '0') >= 40 then
    return 0
  end
  for _, key in ipairs(KEYS) do
    if redis.call('INCR', key) == 1 then redis.call('EXPIRE', key, 86400) end
  end
  return 1
`;

async function reservePublicTryOn(ip, redisUrl, redisToken) {
  const visitor = createHmac('sha256', redisToken).update(ip).digest('hex');
  const response = await fetch(redisUrl, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + redisToken, 'Content-Type': 'application/json' },
    body: JSON.stringify(['EVAL', reserveQuota, 2, 'mall:try-on:visitor:' + visitor, 'mall:try-on:total']),
    signal: AbortSignal.timeout(2500),
  });
  const data = await response.json();
  if (!response.ok || (data.result !== 0 && data.result !== 1)) throw new Error('Try-on quota unavailable');
  return data.result === 1;
}

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST' && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST');
    return res.status(405).json({ error: 'Use GET or POST.' });
  }
  const { FASHN_API_KEY: key, TRY_ON_PILOT_CODE: pilot, TRY_ON_DRESS_IMAGE_URL: jerseyDress } = process.env;
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  const hasUpstashConfig = Boolean(upstashUrl && upstashToken);
  const redisUrl = hasUpstashConfig ? upstashUrl : process.env.KV_REST_API_URL;
  const redisToken = hasUpstashConfig ? upstashToken : process.env.KV_REST_API_TOKEN;
  const publicAccess = process.env.TRY_ON_PUBLIC === 'true' && Boolean(redisUrl && redisToken);
  if (!key || !jerseyDress || (!publicAccess && (!pilot || pilot.length < 24))) {
    return res.status(503).json({ error: 'The private try-on pilot is not configured.' });
  }
  const unlocked = publicAccess || hasSession(req, pilot);
  if (req.method === 'GET') return res.status(200).json({ unlocked, publicAccess });

  const supplied = req.headers['x-try-on-code'];
  const validCode = !unlocked && typeof supplied === 'string' && equal(supplied, pilot);
  if (!unlocked && !validCode) return res.status(403).json({ error: 'Enter the private pilot code to unlock try-ons.' });
  if (!unlocked) {
    const expiry = String(Date.now() + sessionSeconds * 1000);
    const token = expiry + '.' + signSession(expiry, pilot);
    res.setHeader('Set-Cookie', sessionCookie + '=' + token + '; Path=/; Max-Age=' +
      sessionSeconds + '; Secure; HttpOnly; SameSite=Strict');
  }
  if (req.body?.action === 'unlock') return res.status(200).json({ unlocked: true });

  const { photo, consent, garmentId = 'faithfully-faded-jersey' } = req.body || {};
  const garment = garmentId === 'faithfully-faded-jersey' ? jerseyDress : garmentReferences.get(garmentId);
  if (!garment) return res.status(400).json({ error: 'Choose a garment from the pilot.' });
  if (consent !== true || typeof photo !== 'string' || photo.length > 2000000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) {
    return res.status(400).json({ error: 'Consent and a JPEG photo under 1.5 MB are required.' });
  }

  if (publicAccess) {
    if (req.headers.origin !== 'https://mall.truskool.net' || req.headers.host !== 'mall.truskool.net') {
      return res.status(403).json({ error: 'Open the fitting room from Tru Skool Mall.' });
    }
    const ip = req.headers['x-vercel-forwarded-for'];
    if (typeof ip !== 'string' || !ip) return res.status(503).json({ error: 'Try-ons are temporarily unavailable.' });
    try {
      if (!await reservePublicTryOn(ip, redisUrl, redisToken)) {
        return res.status(429).json({ error: 'The free try-on limit was reached. Please try again later.' });
      }
    } catch {
      return res.status(503).json({ error: 'Try-ons are temporarily unavailable. Please try again later.' });
    }
  }

  const isVarsity = garmentId === 'concrete-rose-varsity' || garmentId === 'concrete-rose-varsity-white';
  const isCreamCorset = garmentId === 'concrete-rose-cream';
  const useTryOnMax = isVarsity || isCreamCorset;
  const varsityColor = garmentId === 'concrete-rose-varsity-white'
    ? 'white jacket body, dark brown sleeves and burgundy skirt'
    : 'deep burgundy velvet jacket body, dark brown sleeves and dark brown skirt with a burgundy waistband';
  const inputs = useTryOnMax ? {
    model_image: photo, product_image: garment,
    prompt: isCreamCorset
      ? 'Replace the original outfit with only the exact strapless ivory Concrete Rose corset mini dress in the product photo. Remove the black top, sleeves, shoulder covering, and any original bottoms. Show bare shoulders and arms from shoulder to wrist. Preserve the sweetheart neckline, warm gold zipper and seams, the rose appliqués, and the tan band near the hem. Letter that band exactly CONCRETE ROSE, in the same capitalization, spacing, and placement as the reference. Preserve the person, face, hair, pose, and background.'
      : 'Replace the original jacket, bottoms and leggings with the exact reference jacket and skirt. Leave legs bare below the skirt. Preserve the person, pose, face and background. Match these colors: ' + varsityColor +
      '. Preserve the CR chest patch, rose sleeve embroidery and any legible Concrete Rose waistband branding as shown. Keep velvet and leather visibly distinct.',
    resolution: '1k', generation_mode: 'quality', output_format: 'jpeg', return_base64: true, num_images: 1,
  } : {
    model_image: photo, garment_image: garment, category: hoeTopReferences.has(garmentId) ? 'tops' : 'one-pieces',
    mode: 'balanced', output_format: 'jpeg', return_base64: true, num_samples: 1,
  };
  const signal = AbortSignal.timeout(useTryOnMax ? 85000 : 42000);
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  try {
    const job = await fetch('https://api.fashn.ai/v1/run', {
      method: 'POST', headers, signal,
      body: JSON.stringify({
        model_name: useTryOnMax ? 'tryon-max' : 'tryon-v1.6',
        inputs,
      }),
    });
    const data = await job.json();
    if (!job.ok || typeof data.id !== 'string') throw new Error('Try-on request failed');
    while (!signal.aborted) {
      await new Promise(resolve => setTimeout(resolve, 1250));
      const response = await fetch('https://api.fashn.ai/v1/status/' + encodeURIComponent(data.id), { headers, signal });
      if (!response.ok) throw new Error('Try-on status unavailable');
      const status = await response.json();
      if (status.status === 'completed') {
        const image = status.output?.[0];
        if (typeof image !== 'string' || !image.startsWith('data:image/jpeg;base64,')) {
          throw new Error('Unexpected image response');
        }
        return res.status(200).json({ image });
      }
      if (status.status === 'failed' || status.status === 'canceled') throw new Error('Try-on did not complete');
    }
    return res.status(504).json({ error: 'The preview timed out. Please try again later.' });
  } catch {
    return res.status(signal.aborted ? 504 : 502).json({ error: 'The preview is temporarily unavailable.' });
  }
};
