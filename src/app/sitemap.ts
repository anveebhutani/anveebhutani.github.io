import type { MetadataRoute } from 'next'
import { getCategories, getReadingList } from '@/lib/data'
import { absoluteUrl } from '@/lib/env'

export const revalidate = 3600

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [categories, reading] = await Promise.all([getCategories(), getReadingList()])
  return [
    '/', ...categories.map(({ slug }) => `/${slug}`), '/archive', '/map', '/multimedia', '/multimedia/social', '/multimedia/video', '/about',
    ...(reading.length ? ['/reading'] : []), '/privacy',
  ].map((path) => ({ url: absoluteUrl(path) }))
}
