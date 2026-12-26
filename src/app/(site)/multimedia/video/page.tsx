import { ClipCard } from '@/components/ClipCard'
import { Filtered } from '@/components/Filtered'
import { MultimediaTabs } from '@/components/MultimediaTabs'
import { getVideos } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('TV & video', 'Television appearances, interviews and video segments featuring Anvee Bhutani.', '/multimedia/video')

export default function VideoPage() {
  const clips = getVideos()
  return (
    <div className="wrap page">
      <h1>TV &amp; Video</h1>
      <MultimediaTabs current="/multimedia/video" />
      {clips.length ? (
        <Filtered
          noun={['video', 'videos']}
          sourceLabel="Network or publication"
          gridClass="clip-grid clip-grid-wide"
          items={clips.map((clip) => ({ id: clip.id, text: clip.title, source: clip.source, date: clip.date, card: <ClipCard clip={clip} level={2} /> }))}
        />
      ) : <p className="empty">Television appearances and video segments will appear here.</p>}
    </div>
  )
}
