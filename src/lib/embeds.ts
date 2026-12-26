export type Embed = { provider: 'youtube' | 'vimeo' | 'instagram'; src: string; thumbnail?: string }

const hostOf = (url: URL) => url.hostname.replace(/^(www|m|music)\./, '')

/** Works out how to play a video page inside the site. Null means "link to the original instead". */
export function getVideoEmbed(value: string): Embed | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  const host = hostOf(url)
  const parts = url.pathname.split('/').filter(Boolean)

  let youtubeId: string | null | undefined
  if (host === 'youtu.be') youtubeId = parts[0]
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    youtubeId = parts[0] === 'watch' ? url.searchParams.get('v') : ['embed', 'shorts', 'live'].includes(parts[0]) ? parts[1] : null
  }
  if (youtubeId && /^[\w-]{11}$/.test(youtubeId)) {
    const start = parseInt(url.searchParams.get('t') || url.searchParams.get('start') || '', 10)
    return {
      provider: 'youtube',
      src: `https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0${start > 0 ? `&start=${start}` : ''}`,
      thumbnail: `https://i.ytimg.com/vi/${youtubeId}/hqdefault.jpg`,
    }
  }

  if (host === 'vimeo.com' && /^\d+$/.test(parts[0] || '')) {
    return { provider: 'vimeo', src: `https://player.vimeo.com/video/${parts[0]}?dnt=1` }
  }
  return null
}

/** Accepts instagram.com/reel/…, /reels/…, /p/… and /tv/…, with or without a username in front. */
export function getInstagramEmbed(value: string): Embed | null {
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return null
  }
  if (hostOf(url) !== 'instagram.com') return null
  const match = url.pathname.match(/\/(reels?|p|tv)\/([\w-]+)/)
  if (!match) return null
  const kind = match[1] === 'reels' ? 'reel' : match[1]
  return { provider: 'instagram', src: `https://www.instagram.com/${kind}/${match[2]}/embed/` }
}
