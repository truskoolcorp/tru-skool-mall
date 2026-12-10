const artists = [
  { name: 'THE Verse Alkemist', ids: [1813711428, 1862061659] },
  { name: 'Ahnika Merlot', ids: [1862061655] },
  { name: 'Baaby Bluee', ids: [1842631074] },
];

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
    const feeds = await Promise.allSettled(artists.flatMap(({ name, ids }) =>
      ids.flatMap(id => ['album', 'musicVideo'].map(async entity => ({
        entity, name, entries: await lookup(String(id), entity),
      })))));
    if (feeds.every(feed => feed.status === 'rejected')) throw new Error('All feeds unavailable');
    const releases = [];
    const videos = [];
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
        if (entity === 'musicVideo' && item.kind === 'music-video' && item.trackId) {
          videos.push({ id: String(item.trackId), title: item.trackName, artist: item.artistName || name, date,
            preview: item.previewUrl || '', url: item.trackViewUrl, cover: item.artworkUrl100?.replace('100x100bb', '300x300bb') || '' });
        }
      }
    }
    const partial = feeds.some(feed => feed.status === 'rejected');
    res.setHeader('Cache-Control', partial ? 'no-store' : 'public, s-maxage=60, stale-while-revalidate=120');
    return res.json({ artists: artists.map(artist => artist.name), releases: unique(releases), videos: unique(videos), partial });
  } catch {
    return res.status(503).json({ error: 'Music catalog is temporarily unavailable' });
  }
};
