const elevenLabsVoices = new Map([
  ['moss_audio_15d1d287-2b81-11f1-9471-ba789c2c93f8', process.env.ELEVENLABS_VOICE_LAVICHE || 'oNYzGfXKQJfjG1yEuJe9'],
  ['moss_audio_9ea095c1-2b81-11f1-bc09-de09dc3c9ac4', process.env.ELEVENLABS_VOICE_AHNIKA || 'ZTp59GvWj2JAdhZtFpDn'],
  ['moss_audio_2d1fd811-2819-11f1-8a04-b60a20904c95', process.env.ELEVENLABS_VOICE_GINGER || 'hROPTUoViDvDwonZteKF'],
]);

const lavicheVoice = 'moss_audio_15d1d287-2b81-11f1-9471-ba789c2c93f8';

function hostSpeechPayload(text, voiceKey) {
  if (voiceKey !== lavicheVoice) return { text, model_id: 'eleven_multilingual_v2' };

  const dictionaryId = process.env.ELEVENLABS_LAVICHE_DICTIONARY_ID?.trim();
  const versionId = process.env.ELEVENLABS_LAVICHE_DICTIONARY_VERSION_ID?.trim();
  if (dictionaryId && versionId) {
    return {
      text,
      model_id: 'eleven_v4',
      pronunciation_dictionary_locators: [{
        pronunciation_dictionary_id: dictionaryId,
        version_id: versionId,
      }],
    };
  }

  return { text: text.replace(/\bLaviche\b/gi, 'Lah vee cheh'), model_id: 'eleven_v4' };
}

async function speakHost(text, voiceId, voiceKey, res) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: 'Showroom voice is not configured' });
  }

  const response = await fetch(
    'https://api.elevenlabs.io/v1/text-to-speech/' + encodeURIComponent(voiceId) +
      '?output_format=mp3_44100_128',
    {
      method: 'POST',
      signal: AbortSignal.timeout(12000),
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify(hostSpeechPayload(text, voiceKey)),
    },
  );

  if (!response.ok || !response.headers.get('content-type')?.startsWith('audio/mpeg')) {
    console.warn('ElevenLabs TTS failed', { httpStatus: response.status });
    return res.status(502).json({ error: 'Voice audio is temporarily unavailable' });
  }

  const audio = Buffer.from(await response.arrayBuffer());
  if (!audio.length) {
    return res.status(502).json({ error: 'Voice audio is temporarily unavailable' });
  }

  return res.status(200).json({ audio: audio.toString('hex') });
}

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { text, voice_id, speed, pitch, emotion } = req.body ?? {};

  if (typeof text !== 'string' || !text.trim() || text.length > 5000) {
    return res.status(400).json({ error: 'Text required (max 5000 chars)' });
  }

  try {
    const canonicalVoice = elevenLabsVoices.get(voice_id);
    if (canonicalVoice) {
      if (text.length > 2000) {
        return res.status(400).json({ error: 'Host voice accepts up to 2000 characters' });
      }
      return await speakHost(text, canonicalVoice, voice_id, res);
    }

    if (!process.env.MINIMAX_API_KEY) {
      return res.status(503).json({ error: 'Voice service is not configured' });
    }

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
