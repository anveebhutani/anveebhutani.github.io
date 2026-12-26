import Link from 'next/link'
import type { Story } from '@/lib/data'
import { Filtered } from './Filtered'
import { StoryCard } from './StoryCard'

export function Archive({ stories }: { stories: Story[] }) {
  if (!stories.length) return <p className="empty">Nothing published here yet. <Link href="/archive">See all stories</Link></p>
  return (
    <Filtered
      search
      noun={['story', 'stories']}
      sourceLabel="Publication"
      gridClass="story-grid"
      items={stories.map((story) => ({
        id: story.id, text: `${story.headline} ${story.description}`, source: story.publication, date: story.date, card: <StoryCard story={story} />,
      }))}
    />
  )
}
