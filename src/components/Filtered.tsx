'use client'

import { type ReactNode, useState } from 'react'

export type FilterItem = { id: string; text: string; source: string; date: string; card: ReactNode }
type Props = { items: FilterItem[]; noun: [one: string, many: string]; sourceLabel: string; search?: boolean; gridClass: string }

const PAGE_SIZE = 24

/** A grid with search, a source menu, sorting and "Load more". Every card is in the page, so search engines see them all. */
export function Filtered({ items, noun, sourceLabel, search, gridClass }: Props) {
  const [query, setQuery] = useState('')
  const [source, setSource] = useState('')
  const [sort, setSort] = useState('newest')
  const [limit, setLimit] = useState(PAGE_SIZE)

  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const matches = new Set(
    items.filter((item) => (!source || item.source === source) && words.every((word) => item.text.toLowerCase().includes(word))).map(({ id }) => id),
  )
  const ordered = sort === 'oldest' ? [...items].reverse() : items
  const visible = new Set(ordered.filter(({ id }) => matches.has(id)).slice(0, limit).map(({ id }) => id))
  const sources = [...new Set(items.map((item) => item.source))].sort((a, b) => a.localeCompare(b))
  const filtered = Boolean(words.length || source)
  const change = (set: (value: string) => void) => (event: { target: { value: string } }) => {
    set(event.target.value)
    setLimit(PAGE_SIZE)
  }

  return (
    <>
      <form className="filters" role="search" onSubmit={(event) => event.preventDefault()}>
        {search && (
          <label className="filter-search">
            Search<input type="search" value={query} onChange={change(setQuery)} placeholder="Headline or keyword" />
          </label>
        )}
        <label>
          {sourceLabel}
          <select value={source} onChange={change(setSource)}>
            <option value="">All</option>
            {sources.map((name) => <option key={name}>{name}</option>)}
          </select>
        </label>
        <label>
          Order
          <select value={sort} onChange={change(setSort)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </label>
      </form>
      <p className="result-count" role="status">
        {matches.size} {noun[matches.size === 1 ? 0 : 1]}{filtered && ' found'}
      </p>
      {!matches.size && <p className="empty">Try a shorter keyword or another choice.</p>}
      <div className={gridClass}>
        {ordered.map(({ id, card }) => <div key={id} className="cell" hidden={!visible.has(id)}>{card}</div>)}
      </div>
      {matches.size > limit && (
        <button type="button" className="button load-more" onClick={() => setLimit(limit + PAGE_SIZE)}>Load more</button>
      )}
    </>
  )
}
