const { timingSafeEqual } = require('node:crypto');

const garmentReferences = new Map([
  ['concrete-rose-cream', 'https://mall.truskool.net/assets/showrooms/cr-0.jpg'],
  ['concrete-rose-varsity', 'https://mall.truskool.net/assets/showrooms/cr-varsity-burgundy.webp'],
  ['concrete-rose-varsity-white', 'https://mall.truskool.net/assets/showrooms/cr-varsity-white.webp'],
  ['wanderlust-layover', 'https://mall.truskool.net/assets/showrooms/wl-capsule-0.jpg'],
]);

module.exports = async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Use POST.' });
  }
  const { FASHN_API_KEY: key, TRY_ON_PILOT_CODE: pilot, TRY_ON_DRESS_IMAGE_URL: jerseyDress } = process.env;
  if (!key || !pilot || !jerseyDress || pilot.length < 24) {
    return res.status(503).json({ error: 'The private try-on pilot is not configured.' });
  }
  const supplied = Buffer.from(req.headers['x-try-on-code'] || '');
  const expected = Buffer.from(pilot);
  if (supplied.length !== expected.length || !timingSafeEqual(supplied, expected)) {
    return res.status(403).json({ error: 'The pilot code is invalid.' });
  }

  const { photo, consent, garmentId = 'faithfully-faded-jersey' } = req.body || {};
  const garment = garmentId === 'faithfully-faded-jersey' ? jerseyDress : garmentReferences.get(garmentId);
  if (!garment) return res.status(400).json({ error: 'Choose a garment from the pilot.' });
  if (consent !== true || typeof photo !== 'string' || photo.length > 2000000 ||
      !/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(photo)) {
    return res.status(400).json({ error: 'Consent and a JPEG photo under 1.5 MB are required.' });
  }

  const isVarsity = garmentId === 'concrete-rose-varsity' || garmentId === 'concrete-rose-varsity-white';
  const category = isVarsity ? 'auto' : 'one-pieces';
  const signal = AbortSignal.timeout(42000);
  const headers = { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' };
  try {
    const job = await fetch('https://api.fashn.ai/v1/run', {
      method: 'POST', headers, signal,
      body: JSON.stringify({
        model_name: 'tryon-v1.6',
        inputs: {
          model_image: photo, garment_image: garment, category,
          mode: 'balanced', output_format: 'jpeg', return_base64: true, num_samples: 1,
        },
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
