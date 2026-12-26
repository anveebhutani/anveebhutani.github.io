import Link from 'next/link'
import { findArticles, getPublications, type Filters, toStory } from '@/lib/data'
import { Pager } from './Pager'
import { StoryCard } from './StoryCard'

export async function Archive({ path, filters, categoryId }: { path: string; filters: Filters; categoryId?: number }) {
  const [result, publications] = await Promise.all([findArticles(filters, categoryId), getPublications(categoryId)])
  const filtered = Boolean(filters.q || filters.publication)
  return (
    <>
      {(publications.length > 0 || filtered) && (
        <form action={path} className="filters" role="search">
          <label className="filter-search">Search<input type="search" name="q" defaultValue={filters.q} placeholder="Headline or keyword" /></label>
          <label>
            Publication
            <select name="publication" defaultValue={filters.publication || ''}>
              <option value="">All publications</option>
              {publications.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
            </select>
          </label>
          <label>
            Order
            <select name="sort" defaultValue={filters.sort}>
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
            </select>
          </label>
          <button type="submit" className="button">Show stories</button>
        </form>
      )}
      <p className="result-count" role="status">
        {result.totalDocs} {result.totalDocs === 1 ? 'story' : 'stories'}{filtered && <> match. <Link href={path}>Clear search</Link></>}
      </p>
      {result.docs.length ? (
        <div className="story-grid">{result.docs.map((article) => <StoryCard key={article.id} story={toStory(article)} />)}</div>
      ) : (
        <p className="empty">
          {filtered ? 'Try a shorter keyword or another publication.' : 'Nothing published here yet.'} <Link href="/archive">See all stories</Link>
        </p>
      )}
      <Pager path={path} page={result.page || 1} totalPages={result.totalPages} params={{ q: filters.q, publication: filters.publication, sort: filters.sort === 'oldest' ? 'oldest' : undefined }} />
    </>
  )
}
