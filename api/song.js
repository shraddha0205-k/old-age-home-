// api/song.js - YouTube search endpoint for SAATHI Voice-Activated Music Assistant

async function searchYouTube(query) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9',
    },
  });
  if (!res.ok) return [];

  const html = await res.text();
  const match = html.match(/var ytInitialData = (\{.+?\});<\/script>/);
  if (match) {
    try {
      const data = JSON.parse(match[1]);
      const contents =
        data?.contents?.twoColumnSearchResultsRenderer?.primaryContents?.sectionListRenderer?.contents?.[0]
          ?.itemSectionRenderer?.contents || [];

      const videos = contents
        .map((c) => c.videoRenderer)
        .filter((v) => v && v.videoId)
        .slice(0, 6)
        .map((v) => ({
          id: `yt-${v.videoId}`,
          title: v.title?.runs?.map((r) => r.text).join('') || query,
          channel: v.ownerText?.runs?.map((r) => r.text).join('').trim() || 'YouTube',
          duration: v.lengthText?.simpleText || '',
          artwork:
            v.thumbnail?.thumbnails?.slice(-1)?.[0]?.url ||
            `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
          youtubeId: v.videoId,
          source: 'YouTube',
          sourceUrl: `https://www.youtube.com/watch?v=${v.videoId}`,
        }));

      if (videos.length > 0) return videos;
    } catch (err) {
      console.warn('YouTube ytInitialData parse warning:', err);
    }
  }

  // Regex fallback if ytInitialData structure changes
  const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)];
  const uniqueIds = [...new Set(matches.map((m) => m[1]))].slice(0, 5);

  return uniqueIds.map((videoId, idx) => ({
    id: `yt-${videoId}`,
    title: idx === 0 ? query : `${query} (${idx + 1})`,
    channel: 'YouTube',
    duration: '',
    artwork: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    youtubeId: videoId,
    source: 'YouTube',
    sourceUrl: `https://www.youtube.com/watch?v=${videoId}`,
  }));
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,POST');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version'
  );

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    let query = '';
    if (req.method === 'GET') {
      const urlObj = new URL(req.url, 'http://localhost');
      query = (urlObj.searchParams.get('q') || '').trim();
    } else if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      query = (body.query || body.song || '').trim();
    } else {
      return res.status(405).json({ error: 'Method not allowed' });
    }

    if (!query) {
      return res.status(400).json({ error: 'Please provide a song or music query.' });
    }

    const results = await searchYouTube(query);

    if (results.length === 0) {
      return res.status(200).json({
        found: false,
        query,
        topTrack: null,
        results: [],
        message: `Could not find YouTube results for "${query}". Please try another song or music request.`,
      });
    }

    return res.status(200).json({
      found: true,
      query,
      topTrack: results[0],
      results,
    });
  } catch (error) {
    console.error('Song endpoint error:', error);
    return res.status(500).json({
      found: false,
      error: 'Failed to search YouTube.',
    });
  }
}
