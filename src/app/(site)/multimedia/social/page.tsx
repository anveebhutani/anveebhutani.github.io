import { ClipCard } from '@/components/ClipCard'
import { MultimediaTabs } from '@/components/MultimediaTabs'
import { Pager } from '@/components/Pager'
import { getSocial, PAGE_SIZE, readFilters } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('Social media', 'Instagram Reels and other social media reporting by Anvee Bhutani.', '/multimedia/social')

export default async function Social({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { page = 1 } = readFilters(await searchParams)
  const result = await getSocial(PAGE_SIZE, page)
  return (
    <div className="wrap page">
      <h1>Social Media</h1>
      <MultimediaTabs current="/multimedia/social" />
      {result.docs.length
        ? <div className="clip-grid clip-grid-tall">{result.docs.map((clip) => <ClipCard key={clip.id} clip={clip} level={2} />)}</div>
        : <p className="empty">Reels and posts will appear here.</p>}
      <Pager path="/multimedia/social" page={page} totalPages={result.totalPages} />
    </div>
  )
}
