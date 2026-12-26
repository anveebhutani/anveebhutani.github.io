import type { Metadata } from 'next'

/** Search and link-preview details for a page. */
export const pageMeta = (title: string, description: string, path: string, options: { noindex?: boolean } = {}): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: { title, description, url: path, type: 'website', siteName: 'Anvee Bhutani', images: [{ url: '/share.jpg', width: 1200, height: 630, alt: 'Anvee Bhutani' }] },
  twitter: { card: 'summary_large_image' },
  ...(options.noindex ? { robots: { index: false, follow: true } } : {}),
})

export const jsonLd = (data: object) => ({
  type: 'application/ld+json',
  dangerouslySetInnerHTML: { __html: JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c') },
})
