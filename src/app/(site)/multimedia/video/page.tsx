import { ClipCard } from '@/components/ClipCard'
import { MultimediaTabs } from '@/components/MultimediaTabs'
import { Pager } from '@/components/Pager'
import { getNetworks, getVideos, PAGE_SIZE, readFilters } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('TV & video', 'Television appearances, interviews and video segments featuring Anvee Bhutani.', '/multimedia/video')

export default async function VideoPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams
  const { page = 1, sort } = readFilters(params)
  const networks = await getNetworks()
  const network = networks.find((name) => name === params.network)
  const result = await getVideos(PAGE_SIZE, page, network, sort)
  return (
    <div className="wrap page">
      <h1>TV &amp; Video</h1>
      <MultimediaTabs current="/multimedia/video" />
      {networks.length > 0 && (
        <form action="/multimedia/video" className="filters">
          <label>
            Network or publication
            <select name="network" defaultValue={network || ''}>
              <option value="">All</option>
              {networks.map((name) => <option key={name}>{name}</option>)}
            </select>
          </label>
          <label>
            Order
            <select name="sort" defaultValue={sort}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <button type="submit" className="button">Show videos</button>
        </form>
      )}
      {result.docs.length
        ? <div className="clip-grid clip-grid-wide">{result.docs.map((clip) => <ClipCard key={clip.id} clip={clip} level={2} />)}</div>
        : <p className="empty">Television appearances and video segments will appear here.</p>}
      <Pager path="/multimedia/video" page={page} totalPages={result.totalPages} params={{ network, sort: sort === 'oldest' ? sort : undefined }} />
    </div>
  )
}
