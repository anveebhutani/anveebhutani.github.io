import { ClipCard } from '@/components/ClipCard'
import { MultimediaTabs } from '@/components/MultimediaTabs'
import { getSocial } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('Social media', 'Instagram Reels and other social media reporting by Anvee Bhutani.', '/multimedia/social')

export default function Social() {
  const clips = getSocial()
  return (
    <div className="wrap page">
      <h1>Social Media</h1>
      <MultimediaTabs current="/multimedia/social" />
      {clips.length
        ? <div className="clip-grid clip-grid-tall">{clips.map((clip) => <ClipCard key={clip.id} clip={clip} level={2} />)}</div>
        : <p className="empty">Reels and posts will appear here.</p>}
    </div>
  )
}
