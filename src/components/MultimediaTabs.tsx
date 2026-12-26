import Link from 'next/link'

const tabs = [
  { href: '/multimedia', label: 'Latest' },
  { href: '/multimedia/social', label: 'Social Media' },
  { href: '/multimedia/video', label: 'TV & Video' },
]

export function MultimediaTabs({ current }: { current: string }) {
  return (
    <nav aria-label="Multimedia sections" className="tabs">
      {tabs.map(({ href, label }) => <Link key={href} href={href} aria-current={href === current ? 'page' : undefined}>{label}</Link>)}
    </nav>
  )
}
