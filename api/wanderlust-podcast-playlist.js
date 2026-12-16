'use strict';

// The one curated, public Off the Map playlist. Never accept a URL or playlist from a request.
const PLAYLIST = 'PL40t7vW7dTLMqFzUR1Dcp2E5i-bpPXjwm';
const OWNER = 'UCs6WrDux71WtAZlPVHXboNg';
const FEED = 'https://www.youtube.com/feeds/videos.xml?playlist_id=' + PLAYLIST;
const MAX_SIZE = 256 * 1024;
const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

function plainText(value) {
  return value.replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (whole, key) => {
    if (key[0] !== '#') return ENTITIES[key] ?? whole;
    const hex = key[1].toLowerCase() === 'x';
    const number = Number.parseInt(key.slice(hex ? 2 : 1), hex ? 16 : 10);
    return number > 0 && number <= 0x10ffff && !(number >= 0xd800 && number <= 0xdfff)
      ? String.fromCodePoint(number) : whole;
  }).replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, 220);
}

function parsePlaylist(xml) {
  // Parse only the simple text fields in YouTube's public Atom schema; never resolve XML entities.
  const header = xml.split('<entry>', 1)[0];
  if (!header.includes('<yt:playlistId>' + PLAYLIST + '</yt:playlistId>') ||
      !header.includes('<yt:channelId>' + OWNER + '</yt:channelId>')) return [];
  const seen = new Set();
  const episodes = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([A-Za-z0-9_-]{11})<\/yt:videoId>/)?.[1];
    const title = plainText(entry.match(/<title>([^<]*)<\/title>/)?.[1] || '');
    const time = Date.parse(entry.match(/<published>([^<]+)<\/published>/)?.[1] || '');
    if (!id || !title || seen.has(id)) continue;
    seen.add(id);
    episodes.push({ id, title, time: Number.isFinite(time) ? time : 0 });
  }
  return episodes.sort((a, b) => b.time - a.time).slice(0, 15).map(({ id, title }) => ({ id, title }));
}

async function bodyText(body) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let xml = '';
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return xml + decoder.decode();
      total += value.byteLength;
      if (total > MAX_SIZE) throw new Error('Feed too large');
      xml += decoder.decode(value, { stream: true });
    }
  } finally {
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

async function handler(req, res) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const upstream = await fetch(FEED, { redirect: 'error', signal: AbortSignal.timeout(4500) });
    if (!upstream.ok || !upstream.body) throw new Error('Missing playlist');
    const episodes = parsePlaylist(await bodyText(upstream.body));
    if (!episodes.length) throw new Error('Empty playlist');
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=120, stale-while-revalidate=600');
    return res.status(200).json({ playlistId: PLAYLIST, episodes });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(503).json({ error: 'Podcast playlist temporarily unavailable' });
  }
}

module.exports = handler;
module.exports.parsePlaylist = parsePlaylist;
