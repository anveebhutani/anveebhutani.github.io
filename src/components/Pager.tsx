import Link from 'next/link'

type Props = { path: string; page: number; totalPages: number; params?: Record<string, string | undefined> }

export function Pager({ path, page, totalPages, params = {} }: Props) {
  if (totalPages < 2) return null
  const href = (target: number) => {
    const query = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) if (value) query.set(key, value)
    if (target > 1) query.set('page', String(target))
    return query.size ? `${path}?${query}` : path
  }
  return (
    <nav className="pager" aria-label="Pages">
      {page > 1 ? <Link href={href(page - 1)} rel="prev">Previous</Link> : <span />}
      <span>Page {page} of {totalPages}</span>
      {page < totalPages ? <Link href={href(page + 1)} rel="next">Next</Link> : <span />}
    </nav>
  )
}
