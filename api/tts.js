module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { text, voice_id, speed, pitch, emotion } = req.body;

  if (!text || text.length > 5000) {
    return res.status(400).json({ error: 'Text required (max 5000 chars)' });
  }

  if (!process.env.MINIMAX_API_KEY) {
    return res.status(503).json({ error: 'Voice service is not configured' });
  }

  try {
    const response = await fetch('https://api.minimax.io/v1/t2a_v2', {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + process.env.MINIMAX_API_KEY,
      },
      body: JSON.stringify({
        model: 'speech-2.8-turbo',
        stream: false,
        output_format: 'hex',
        text: text,
        voice_setting: {
          voice_id: voice_id || 'Calm_Woman',
          speed: speed || 0.95,
          pitch: pitch || 0,
          emotion: emotion || 'happy',
          vol: 1.0,
        },
        audio_setting: {
          format: 'mp3',
          sample_rate: 24000,
        },
      }),
    });

    const data = await response.json().catch(() => null);
    const providerCode = data?.base_resp?.status_code;
    const audio = data?.data?.audio;

    if (!response.ok || (Number.isInteger(providerCode) && providerCode !== 0) ||
        typeof audio !== 'string' || !/^(?:[0-9a-f]{2})+$/i.test(audio)) {
      console.warn('MiniMax TTS failed', {
        httpStatus: response.status,
        providerCode: Number.isInteger(providerCode) ? providerCode : null,
      });
      return res.status(502).json({
        error: 'Voice audio is temporarily unavailable',
        ...(Number.isInteger(providerCode) && providerCode !== 0 ? { providerCode } : {}),
      });
    }

    return res.status(200).json({ audio });

  } catch (err) {
    console.error('TTS proxy error:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
};
