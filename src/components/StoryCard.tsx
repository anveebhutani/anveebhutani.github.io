import type { Story } from '@/lib/data'
import { Picture } from './Picture'

export function Source({ story }: { story: Story }) {
  return (
    <p className="source">
      {story.logo ? <img src={story.logo} alt={story.publication} className="source-logo" loading="lazy" /> : <span>{story.publication}</span>}
      <time dateTime={story.date.slice(0, 10)}>{story.dateLabel}</time>
      {story.liveUpdate && <span className="live-update">Live coverage</span>}
    </p>
  )
}

export function StoryCard({ story, level = 2, lead }: { story: Story; level?: 2 | 3; lead?: boolean }) {
  const Heading = `h${level}` as const
  return (
    <article className={lead ? 'story story-lead' : 'story'}>
      {story.image && (
        <div className="story-picture">
          <Picture src={story.image} eager={lead} />
        </div>
      )}
      <div className="story-text">
        <Heading className="story-headline">
          <a href={story.url} target="_blank" rel="noopener">
            {story.headline}
            <span className="sr-only"> (opens {story.publication} in a new tab)</span>
          </a>
        </Heading>
        {story.description && <p>{story.description}</p>}
        <Source story={story} />
      </div>
    </article>
  )
}
