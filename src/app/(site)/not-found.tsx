import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="wrap page page-short">
      <h1>Page not found</h1>
      <p>The address may be old or mistyped.</p>
      <Link href="/archive" className="text-link">Search all stories</Link>
    </div>
  )
}
