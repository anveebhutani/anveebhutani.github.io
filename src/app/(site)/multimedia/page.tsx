import Link from 'next/link'
import { ClipCard } from '@/components/ClipCard'
import { MultimediaTabs } from '@/components/MultimediaTabs'
import { getSocial, getVideos } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('Multimedia', 'Television appearances, video segments and social media reporting by Anvee Bhutani.', '/multimedia')

export default async function Multimedia() {
  const [social, videos] = await Promise.all([getSocial(4), getVideos(3)])
  return (
    <div className="wrap page">
      <h1>Multimedia</h1>
      <MultimediaTabs current="/multimedia" />
      <section aria-labelledby="social" className="clip-section">
        <h2 id="social">Social Media</h2>
        {social.docs.length ? (
          <>
            <div className="clip-grid clip-grid-tall">{social.docs.map((clip) => <ClipCard key={clip.id} clip={clip} />)}</div>
            <Link href="/multimedia/social" className="text-link">See all social media</Link>
          </>
        ) : <p className="empty">Reels and posts will appear here.</p>}
      </section>
      <section aria-labelledby="video" className="clip-section">
        <h2 id="video">TV &amp; Video</h2>
        {videos.docs.length ? (
          <>
            <div className="clip-grid clip-grid-wide">{videos.docs.map((clip) => <ClipCard key={clip.id} clip={clip} />)}</div>
            <Link href="/multimedia/video" className="text-link">See all TV &amp; video</Link>
          </>
        ) : <p className="empty">Television appearances and video segments will appear here.</p>}
      </section>
    </div>
  )
}
