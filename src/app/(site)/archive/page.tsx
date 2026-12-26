import { Archive } from '@/components/Archive'
import { getStories } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('All stories', 'Every published story by Anvee Bhutani, searchable by keyword and publication.', '/archive')

export default function ArchivePage() {
  return (
    <div className="wrap page">
      <h1>All stories</h1>
      <Archive stories={getStories()} />
    </div>
  )
}
