import type { MetadataRoute } from 'next'
import { getCategories, getReadingList } from '@/lib/data'
import { absoluteUrl } from '@/lib/env'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const categories = getCategories()
  const reading = getReadingList()
  return [
    '/', ...categories.map(({ slug }) => `/${slug}`), '/archive', '/map', '/multimedia', '/multimedia/social', '/multimedia/video', '/about',
    ...(reading.length ? ['/reading'] : []), '/privacy',
  ].map((path) => ({ url: absoluteUrl(path === '/' ? path : `${path}/`) }))
}
