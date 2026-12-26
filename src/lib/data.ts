import config from '@payload-config'
import { getPayload, type Where } from 'payload'
import { cache } from 'react'
import type { Article, Category, Media, SocialPost, Video } from '@/payload-types'
import { getInstagramEmbed, getVideoEmbed } from './embeds'

export const PAGE_SIZE = 12

export const payloadClient = () => getPayload({ config })

// Every public query runs with visitor permissions, so drafts can never leak.
const asVisitor = { overrideAccess: false } as const

export const getProfile = cache(async () => (await payloadClient()).findGlobal({ slug: 'profile', ...asVisitor }))
export const getAbout = cache(async () => (await payloadClient()).findGlobal({ slug: 'about', ...asVisitor }))

export const getCategories = cache(async () => {
  const payload = await payloadClient()
  return (await payload.find({ collection: 'categories', sort: 'order', pagination: false, ...asVisitor })).docs
})

export const getReadingList = cache(async () => {
  const payload = await payloadClient()
  return (await payload.find({ collection: 'reading-list', sort: '-createdAt', pagination: false, ...asVisitor })).docs
})

export type Filters = { q?: string; publication?: string; sort?: 'newest' | 'oldest'; page?: number }
type SearchParams = Record<string, string | string[] | undefined>

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || undefined

export function readFilters(params: SearchParams): Filters {
  const publication = one(params.publication)
  return {
    q: one(params.q)?.slice(0, 100),
    publication: publication && /^\d{1,9}$/.test(publication) ? publication : undefined,
    sort: one(params.sort) === 'oldest' ? 'oldest' : 'newest',
    page: Math.min(Math.max(parseInt(one(params.page) || '1', 10) || 1, 1), 10_000),
  }
}

export async function findArticles(filters: Filters = {}, categoryId?: number) {
  const payload = await payloadClient()
  const and: Where[] = []
  if (categoryId) and.push({ categories: { in: [categoryId] } })
  if (filters.publication) and.push({ publication: { equals: Number(filters.publication) } })
  for (const word of filters.q?.split(/\s+/).slice(0, 8) || []) {
    and.push({ or: [{ headline: { like: word } }, { description: { like: word } }] })
  }
  return payload.find({
    collection: 'articles',
    where: { and },
    sort: filters.sort === 'oldest' ? 'publishedAt' : '-publishedAt',
    limit: PAGE_SIZE,
    page: filters.page,
    ...asVisitor,
  })
}

/** Publications with at least one visible story, for the filter menu. */
export async function getPublications(categoryId?: number) {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'articles',
    where: categoryId ? { categories: { in: [categoryId] } } : {},
    select: { publication: true },
    pagination: false,
    depth: 1,
    ...asVisitor,
  })
  const names = new Map<number, string>()
  for (const { publication } of docs) if (typeof publication === 'object') names.set(publication.id, publication.name)
  return [...names].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name))
}

export async function getFeatured() {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'articles', where: { featured: { equals: true } }, sort: '-publishedAt', limit: 5, ...asVisitor,
  })
  return docs
}

const nameOf = (value: number | { name: string }) => (typeof value === 'object' ? value.name : '')
export const imageUrl = (media: number | Media | null | undefined) =>
  media && typeof media === 'object' ? { src: media.sizes?.card?.url || media.url || '', alt: media.alt } : null

export function toStory(article: Article) {
  const uploaded = imageUrl(article.image)
  return {
    id: article.id,
    headline: article.headline,
    description: article.description,
    url: article.url,
    publication: nameOf(article.publication),
    logo: typeof article.publication === 'object' ? imageUrl(article.publication.logo)?.src || null : null,
    date: article.publishedAt,
    dateLabel: formatDate(article.publishedAt, article.monthOnly),
    image: uploaded || (article.imageUrl ? { src: article.imageUrl, alt: '' } : null),
  }
}
export type Story = ReturnType<typeof toStory>

export function formatDate(value: string, monthOnly?: boolean | null) {
  return new Date(value).toLocaleDateString('en-US', {
    month: 'long', year: 'numeric', timeZone: 'UTC', ...(monthOnly ? {} : { day: 'numeric' }),
  })
}

const platformNames = { instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn', other: 'the original site' }
const kindNames = { tv: 'TV appearance', online: 'Online video', panel: 'Panel or event' }

export type Clip = {
  id: string; title: string; url: string; date: string; dateLabel: string; source: string; shape: 'tall' | 'wide'
  embed: string | null; thumbnail: { src: string; alt: string } | null; description?: string; duration?: string; kind?: string
}

export const socialToClip = (post: SocialPost): Clip => ({
  id: `social-${post.id}`,
  title: post.title,
  url: post.url,
  date: post.publishedAt,
  dateLabel: formatDate(post.publishedAt),
  source: platformNames[post.platform],
  shape: 'tall',
  embed: post.platform === 'instagram' ? getInstagramEmbed(post.url)?.src || null : null,
  thumbnail: imageUrl(post.thumbnail),
})

export function videoToClip(video: Video): Clip {
  const embed = getVideoEmbed(video.url)
  return {
    id: `video-${video.id}`,
    title: video.title,
    url: video.url,
    date: video.publishedAt,
    dateLabel: formatDate(video.publishedAt),
    source: video.network,
    shape: 'wide',
    embed: embed?.src || null,
    thumbnail: imageUrl(video.thumbnail) || (embed?.thumbnail ? { src: embed.thumbnail, alt: '' } : null),
    description: video.description,
    duration: video.duration || undefined,
    kind: kindNames[video.kind],
  }
}

export async function getSocial(limit = PAGE_SIZE, page = 1) {
  const payload = await payloadClient()
  const result = await payload.find({ collection: 'social-posts', sort: '-publishedAt', limit, page, ...asVisitor })
  return { ...result, docs: result.docs.map(socialToClip) }
}

export async function getVideos(limit = PAGE_SIZE, page = 1, network?: string, sort?: string) {
  const payload = await payloadClient()
  const result = await payload.find({
    collection: 'videos',
    where: network ? { network: { equals: network } } : {},
    sort: sort === 'oldest' ? 'publishedAt' : '-publishedAt',
    limit,
    page,
    ...asVisitor,
  })
  return { ...result, docs: result.docs.map(videoToClip) }
}

export async function getNetworks() {
  const payload = await payloadClient()
  const { docs } = await payload.find({ collection: 'videos', select: { network: true }, pagination: false, ...asVisitor })
  return [...new Set(docs.map((video) => video.network))].sort()
}

export type MapPlace = { id: number; name: string; longitude: number; latitude: number; stories: (Story & { categories: number[] })[] }

export async function getMapPlaces(): Promise<MapPlace[]> {
  const payload = await payloadClient()
  const { docs } = await payload.find({
    collection: 'articles', where: { locations: { exists: true } }, sort: '-publishedAt', pagination: false, ...asVisitor,
  })
  const places = new Map<number, MapPlace>()
  for (const article of docs) {
    for (const location of article.locations || []) {
      if (typeof location !== 'object') continue
      const place = places.get(location.id) || { ...location, stories: [] }
      place.stories.push({
        ...toStory(article),
        categories: article.categories.map((category: number | Category) => (typeof category === 'object' ? category.id : category)),
      })
      places.set(location.id, { id: place.id, name: place.name, longitude: place.longitude, latitude: place.latitude, stories: place.stories })
    }
  }
  return [...places.values()]
}
