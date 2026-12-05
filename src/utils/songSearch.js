// Utility for understanding voice music requests and searching YouTube via /api/song

const SONG_TRIGGER_REGEX =
  /\b(play|sing|listen|put on|song|songs|music|bhajan|bhajans|devotional|melody|classical|geet|gaana|haadu|pattu|youtube)\b|ಹಾಡು|ಭಜನೆ|ಸಂಗೀತ|गाना|भजन|गीत|संगीत/i;

export function extractSongQuery(input = '') {
  const trimmed = input.trim();
  if (!trimmed) return null;
  if (!SONG_TRIGGER_REGEX.test(trimmed)) return null;

  // Preserve meaningful qualifiers like "Kannada devotional songs", "old Hindi songs", "relaxing music", "Arijit Singh"
  let cleaned = trimmed
    .replace(/^(please\s+)?(can you\s+|could you\s+|saathi\s+)?(please\s+)?(play|sing|put on|search youtube for|search for|find|listen to)\s+/i, '')
    .replace(/^(a\s+)?song\s+by\s+/i, '$1songs by ')
    .replace(/\b(in original voice|original voice|on youtube|please)\b/gi, '')
    .replace(/[?.!]+$/g, '')
    .trim();

  if (!cleaned || /^(a|some|any)$/i.test(cleaned)) {
    cleaned = 'soothing devotional songs';
  }

  return cleaned;
}

export async function searchYouTubeSongs(query) {
  const res = await fetch(`/api/song?q=${encodeURIComponent(query)}`);
  if (!res.ok) {
    throw new Error('Failed to search YouTube');
  }
  return res.json();
}
