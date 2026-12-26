import { getReadingList } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('Reading list', 'Articles, books and research recommended by Anvee Bhutani.', '/reading')

export default async function Reading() {
  const entries = await getReadingList()
  return (
    <div className="wrap page">
      <h1>Reading list</h1>
      {entries.length ? (
        <ul className="reading">
          {entries.map((entry) => (
            <li key={entry.id}>
              <h2><a href={entry.url} target="_blank" rel="noopener">{entry.title}</a></h2>
              <p className="source"><span>{entry.author}</span>{entry.publisher && <span>{entry.publisher}</span>}</p>
              {entry.note && <p>{entry.note}</p>}
            </li>
          ))}
        </ul>
      ) : <p className="empty">Recommendations will appear here.</p>}
    </div>
  )
}
