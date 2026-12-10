const artists = [
  { name: 'THE Verse Alkemist', ids: [1813711428, 1862061659] },
  { name: 'Ahnika Merlot', ids: [1862061655] },
  { name: 'Baaby Bluee', ids: [1842631074] },
];

const channelId = 'UCxm__KM9V9qFO2WN6NhkykA';
const localPreviews = {
  '8nGzCVdeVwM': { file: 'built-like-me.mp4', track: 'Built Like Me' },
  'ZYA0r9JM6eA': { file: 'hit-em.mp4', track: 'Hit Em (Sativa Mix)' },
  'YRx-qruG6SY': { file: 'blowin-in-the-breeze.mp4', track: 'Blowin in the Breeze (Tranqui Mix)' },
  'XzaJHXcl-ok': { file: 'beside-me-teaser.mp4', teaser: true },
  'Wa5JkaDX1Ww': { file: 'none-of-em.mp4', teaser: true, trackAliases: ["None of 'em (Alchemy MIX)", "None of 'em (Past Blaster MIX)", "None of 'em (Njp MIX)"] },
  '1trSWRb1CyA': { file: 'tapped-in.mp4', track: 'Tapped In' },
  'y-z4py7zZ1A': { file: 'bye-felicia.mp4', track: 'Bye Felicia', teaser: true },
  'G1LrFFrMJ2A': { file: 'no-soy-de-aqui-teaser.mp4', track: 'No Soy De Aquí Ni Soy De Allá', teaser: true },
};
const officialUploads = [
  ['fsZs_OSpxvg', 'WOEs'],
  ['8nGzCVdeVwM', 'Built Like Me'],
  ['ZYA0r9JM6eA', 'Hit Em (Official Music Video)'],
  ['zToK959Vwc8', 'Hold My Drink! (Official Music Video)'],
  ['1trSWRb1CyA', 'Tapped In (Official Music Video)'],
  ['YRx-qruG6SY', "Blowin in the Breeze @ Smokey’s"],
  ['XzaJHXcl-ok', 'Beside Me — Official MV Teaser'],
  ['y-z4py7zZ1A', 'Bye Felicia Music Video Teaser v2'],
  ['G1LrFFrMJ2A', 'No Soy De Aqui (Video Teaser)'],
];

const gallery = {
  fea: ['Fea After Midnight (Sativa Hybrid Mix)', 'dv-5ZbhS36Ht', 'uadgd9wh3s1eAZISIVATjN9zLf007OBM7bdTQKR0086zw'],
  fsZs_OSpxvg: ['WOEs (Write-Off Energy song)', 'dv-C2o7tT6Ny', '4zgVPY01Pwi9VJPXDz003dHp1401npjS9sySxzJPWfNTUw'],
  '8nGzCVdeVwM': ['Built Like Me', 'dv-Kn0A0zhY4', 'oX8Uhox6KSlhGgHJwpy012zUbmU3NRrV02K7qnyVoDwik'],
};

function galleryVideo(key, date = '', youtubeId) {
  const [title, page, stream] = gallery[key];
  const local = localPreviews[youtubeId];
  return { id: youtubeId ? 'youtube:' + youtubeId : page, title, date, artist: artists[0].name, youtubeId,
    cover: 'https://image.mux.com/' + stream + '/thumbnail.jpg?width=640&height=360&fit_mode=preserve',
    preview: local ? '/media/record-store/' + local.file : 'https://stream.mux.com/' + stream + '.m3u8',
    track: local?.track, url: 'https://distrokid.com/videos/watch/' + page };
}

function localVideo(name, title, trackAliases) {
  const file = '/media/record-store/' + name;
  return { id: 'local:' + name, title, date: '', artist: artists[0].name,
    preview: file + '.mp4', url: file + '.mp4', cover: file + '-poster.jpg', trackAliases };
}

function youtubeVideo(id, title, date = '') {
  if (Object.hasOwn(gallery, id)) return galleryVideo(id, date, id);
  const local = localPreviews[id];
  return { id: 'youtube:' + id, title, date, artist: artists[0].name, youtubeId: id,
    preview: local ? '/media/record-store/' + local.file : '', track: local?.track,
    trackAliases: local?.trackAliases,
    teaser: Boolean(local?.teaser), fullVideoUrl: local?.fullVideoUrl || '',
    url: 'https://www.youtube.com/watch?v=' + id };
}

function xmlText(value) {
  return value.replace(/&(amp|quot|apos|lt|gt|#39);/g, (entity) => ({
    '&amp;': '&', '&quot;': '"', '&apos;': "'", '&lt;': '<', '&gt;': '>', '&#39;': "'",
  })[entity]);
}

async function youtubeFeed() {
  const response = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + channelId,
    { signal: AbortSignal.timeout(4500) });
  if (!response.ok) throw new Error('YouTube feed unavailable');
  const xml = await response.text();
  if (!xml.includes('<yt:channelId>' + channelId + '</yt:channelId>')) throw new Error('Unexpected YouTube channel');
  const videos = [];
  for (const [, entry] of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
    const id = entry.match(/<yt:videoId>([\w-]{11})<\/yt:videoId>/)?.[1];
    const title = xmlText(entry.match(/<title>([^<]+)<\/title>/)?.[1] || '');
    // Keep channel promos and unrelated uploads out of the store.
    if (!id || !/\b(?:music video|lyric video|mv teaser|video teaser)\b/i.test(title)) continue;
    videos.push(youtubeVideo(id, title, entry.match(/<published>([^<]+)<\/published>/)?.[1]));
  }
  return videos;
}

async function lookup(id, entity) {
  const url = new URL('https://itunes.apple.com/lookup');
  url.search = new URLSearchParams({ id, entity, country: 'us', limit: '200' });
  const response = await fetch(url, { signal: AbortSignal.timeout(7000) });
  if (!response.ok) throw new Error('Music catalog upstream unavailable');
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error('Invalid music catalog response');
  return data.results;
}

function unique(entries) {
  return [...new Map(entries.sort((a, b) => b.date.localeCompare(a.date)).map(item => [item.id, item])).values()];
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });
  try {
    if (req.query.release !== undefined) {
      const id = req.query.release;
      if (typeof id !== 'string' || !/^\d{7,15}$/.test(id)) return res.status(400).json({ error: 'Invalid release ID' });
      const tracks = (await lookup(id, 'song'))
        .filter(item => item.kind === 'song' && String(item.collectionId) === id)
        .map(item => [item.trackName, item.previewUrl || '']);
      res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=120');
      return res.json({ tracks });
    }
    const channelRequest = youtubeFeed().catch(() => null);
    const feeds = await Promise.allSettled(artists.flatMap(({ name, ids }) =>
      ids.flatMap(id => ['album', 'song', 'musicVideo'].map(async entity => ({
        entity, name, entries: await lookup(String(id), entity),
      })))));
    const channelVideos = await channelRequest;
    const releases = [];
    const tracks = [];
    const videos = [...new Map([...officialUploads.map(([id, title]) => youtubeVideo(id, title)),
      ...(channelVideos || [])].map(video => [video.id, video])).values()];
    videos.push(galleryVideo('fea', '2026-09-15'));
    videos.push(localVideo('wanderlust', 'Wanderlust™ Music Video', ['Wanderlust']));
    videos.push(localVideo('not-steve', 'Not Steve: The Guy Everyone Keeps Mistaking!', [
      'Not Steve (Alchemy MIX)', 'Not Steve (Down Home MIX)', 'Not Steve (Brisket & Beans MIX)',
      'Not Steve (Beer & Horseshoes MIX)', 'Not Steve (Bouncey & Bbq MIX)',
      'Not Steve (Check the Tag MIX)', 'Not Steve (2-Step & Slide MIX)',
    ]));
    for (const feed of feeds) {
      if (feed.status !== 'fulfilled') continue;
      const { entity, name, entries } = feed.value;
      for (const item of entries) {
        const date = item.releaseDate || '';
        if (date && Date.parse(date) > Date.now()) continue;
        if (entity === 'album' && item.collectionType === 'Album' && item.collectionId) {
          releases.push({ id: String(item.collectionId), title: item.collectionName, artist: item.artistName || name, rosterArtist: name, date,
            cover: item.artworkUrl100?.replace('100x100bb', '300x300bb') || '' });
        }
        if (entity === 'song' && item.kind === 'song' && item.trackId && item.collectionId) {
          tracks.push({ id: String(item.trackId), title: item.trackName, artist: item.artistName || name,
            rosterArtist: name, releaseId: String(item.collectionId), date,
            preview: item.previewUrl || '', cover: item.artworkUrl100?.replace('100x100bb', '300x300bb') || '' });
        }
        if (entity === 'musicVideo' && item.kind === 'music-video' && item.trackId) {
          videos.push({ id: String(item.trackId), title: item.trackName, artist: item.artistName || name, date,
            preview: item.previewUrl || '', url: item.trackViewUrl, cover: item.artworkUrl100?.replace('100x100bb', '300x300bb') || '' });
        }
      }
    }
    const partial = feeds.some(feed => feed.status === 'rejected');
    for (const [slug, mix] of [
      ['mellow-man', 'Mellow Man Mix'], ['alchemy-bounce', 'Alchemy Bounce Mix'],
      ['juke-joint', 'Juke Joint Mix'], ['outside-bounce', 'Outside Bounce Mix'],
      ['midnight-shuffle', 'Midnight Shuffle Mix'], ['90s-drift', '90s Drift Mix'],
      ['missing-link', 'Missing Link Mix'], ['late-night-lie', 'Late Night Lie Mix'],
    ]) tracks.push({ id: 'local:wyd-' + slug, title: 'W.Y.D. (' + mix + ')', artist: artists[0].name,
      rosterArtist: artists[0].name, releaseId: '', date: '2025-01-01',
      preview: '/media/record-store/wyd-' + slug + '-preview.mp3', cover: '',
      url: 'https://www.versealkemist.net/music' });
    tracks.push({ id: 'site:shades-of-grey', title: 'Shades of Grey (The Safe Word)',
      artist: artists[0].name, rosterArtist: artists[0].name, releaseId: '', date: '2025-01-01',
      preview: '', cover: '', url: 'https://www.versealkemist.net/music' });
    res.setHeader('Cache-Control', partial ? 'no-store' : 'public, s-maxage=60, stale-while-revalidate=120');
    return res.json({ artists: artists.map(artist => artist.name), releases: unique(releases),
      tracks: unique(tracks), videos: unique(videos), youtubeLive: channelVideos !== null, partial });
  } catch {
    return res.status(503).json({ error: 'Music catalog is temporarily unavailable' });
  }
};
