import type { MetadataRoute } from 'next'
import { absoluteUrl } from '@/lib/env'

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: ['/', '/api/media/file/'], disallow: ['/admin', '/api/'] }, sitemap: absoluteUrl('/sitemap.xml') }
}
