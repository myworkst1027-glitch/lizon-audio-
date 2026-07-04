/**
 * Extracts a YouTube video ID from common URL formats, or returns null
 * if the input does not look like a valid YouTube URL/ID.
 * Supported: watch?v=, youtu.be/, shorts/, embed/, and bare 11-char IDs.
 */
const YT_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export const extractYouTubeId = (input) => {
  if (!input || typeof input !== 'string') return null;
  const trimmed = input.trim();

  if (YT_ID_REGEX.test(trimmed)) return trimmed;

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace('www.', '');

    if (host === 'youtu.be') {
      const id = url.pathname.slice(1).split('/')[0];
      return YT_ID_REGEX.test(id) ? id : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'music.youtube.com') {
      if (url.pathname === '/watch') {
        const id = url.searchParams.get('v');
        return id && YT_ID_REGEX.test(id) ? id : null;
      }
      if (url.pathname.startsWith('/shorts/')) {
        const id = url.pathname.split('/')[2];
        return YT_ID_REGEX.test(id) ? id : null;
      }
      if (url.pathname.startsWith('/embed/')) {
        const id = url.pathname.split('/')[2];
        return YT_ID_REGEX.test(id) ? id : null;
      }
      if (url.pathname.startsWith('/live/')) {
        const id = url.pathname.split('/')[2];
        return YT_ID_REGEX.test(id) ? id : null;
      }
    }

    return null;
  } catch {
    return null;
  }
};

export const isValidYouTubeInput = (input) => extractYouTubeId(input) !== null;

/**
 * Fetches lightweight metadata (title, thumbnail, author) via YouTube's
 * public oEmbed endpoint. No API key required. Falls back gracefully.
 */
export const fetchYouTubeMetadata = async (videoId) => {
  const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error('oEmbed request failed');
    const data = await res.json();
    return {
      title: data.title || 'Untitled track',
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      author: data.author_name || 'Unknown',
    };
  } catch {
    return {
      title: 'Untitled track',
      thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
      author: 'Unknown',
    };
  }
};
