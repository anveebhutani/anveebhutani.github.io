'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

export function Nav({ items }: { items: { href: string; label: string }[] }) {
  const pathname = usePathname().replace(/(.)\/$/, '$1')
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  return (
    <nav aria-label="Main">
      <button type="button" className="nav-toggle" aria-expanded={open} aria-controls="main-menu" onClick={() => setOpen(!open)}>
        {open ? 'Close' : 'Menu'}
      </button>
      <ul id="main-menu" className={open ? 'nav-list is-open' : 'nav-list'}>
        {items.map(({ href, label }) => (
          <li key={href}>
            <Link href={href} aria-current={pathname === href || (href !== '/' && pathname.startsWith(`${href}/`)) ? 'page' : undefined}>
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  )
}
