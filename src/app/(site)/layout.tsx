import '@fontsource-variable/libre-caslon-condensed/wght.css'
import '@fontsource-variable/schibsted-grotesk/wght.css'
import './site.css'
import type { Metadata, Viewport } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Nav } from '@/components/Nav'
import { Tracking } from '@/components/Tracking'
import { getCategories, getProfile, getReadingList } from '@/lib/data'
import { siteUrl } from '@/lib/env'

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Anvee Bhutani', template: '%s | Anvee Bhutani' },
}
export const viewport: Viewport = { themeColor: '#401510' }

export default async function Layout({ children }: { children: ReactNode }) {
  const [profile, categories, reading] = await Promise.all([getProfile(), getCategories(), getReadingList()])
  const items = [
    { href: '/', label: 'Home' },
    ...categories.filter((category) => category.showInNav).map(({ slug, name }) => ({ href: `/${slug}`, label: name })),
    { href: '/multimedia', label: 'Multimedia' },
    { href: '/about', label: 'About' },
  ]
  return (
    <html lang="en">
      <body>
        <a href="#content" className="skip">Skip to content</a>
        <header className="site-header">
          <div className="wrap site-header-inner">
            <Link href="/" className="site-name">{profile.name}</Link>
            <Nav items={items} />
          </div>
        </header>
        <main id="content" tabIndex={-1}>{children}</main>
        <footer className="site-footer" id="contact">
          <div className="wrap site-footer-inner">
            <div>
              <h2>Get in touch</h2>
              <a href={`mailto:${profile.email}`} className="footer-email">{profile.email}</a>
            </div>
            <ul aria-label="Profiles">
              {profile.links?.map((link) => (
                <li key={link.id}><a href={link.url} target="_blank" rel="me noopener">{link.label}</a></li>
              ))}
            </ul>
            <ul aria-label="More pages">
              <li><Link href="/archive">All stories</Link></li>
              <li><Link href="/map">Reporting map</Link></li>
              {reading.length > 0 && <li><Link href="/reading">Reading list</Link></li>}
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
        </footer>
        <Tracking />
      </body>
    </html>
  )
}
