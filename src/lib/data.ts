import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { cache } from 'react'
import { getInstagramEmbed, getVideoEmbed } from './embeds'

/*
 * Reads everything in /content while the site is being built. A mistake in a file stops
 * the build with a message that names the file, and the live site stays as it was.
 */

type Entry = Record<string, unknown>
export type Category = { slug: string; name: string; description: string }
type Publication = { name: string; logo?: string }
type Location = { name: string; latitude: number; longitude: number }
type Article = {
  id: string; headline: string; url: string; description?: string; publication: string; date: string; monthOnly?: boolean
  categories?: string[]; locations?: string[]; image?: string; imageUrl?: string; featured?: boolean; published?: boolean
}
type Video = { id: string; title: string; url: string; network: string; date: string; kind: string; description?: string; duration?: string; thumbnail?: string; imageUrl?: string }
type Social = { id: string; title: string; url: string; platform: string; date: string; thumbnail?: string }
type Reading = { id: string; title: string; author: string; publisher?: string; url: string; note?: string }
type Fact = { title: string; detail?: string }
type Profile = { name: string; role: string; intro: string; photo: string; photoDescription: string; email: string; links?: { label: string; url: string }[] }
type About = {
  biography: string; experience?: Fact[]; education?: Fact[]; languages?: Fact[]; regions?: string; awards?: Fact[]
  bookHeading?: string; bookText?: string
}

const root = path.join(process.cwd(), 'content')
const RESERVED = ['about', 'archive', 'home', 'map', 'multimedia', 'privacy', 'reading', 'uploads', '404']

export function checkEntry(file: string, entry: Entry, required: string[]) {
  const fail = (message: string): never => {
    throw new Error(`content/${file}: ${message}`)
  }
  for (const key of required) {
    const value = entry[key]
    if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) fail(`“${key}” is empty`)
  }
  for (const key of ['url', 'imageUrl']) {
    const value = entry[key]
    if (value && !/^https?:\/\/[^\s/]+/i.test(String(value))) fail(`“${key}” must be a full web address that starts with https://`)
  }
  if (required.includes('date') && (!/^\d{4}-\d{2}-\d{2}$/.test(String(entry.date)) || Number.isNaN(Date.parse(String(entry.date)))))
    fail('“date” must look like 2026-03-31')
  return fail
}

function read<T>(file: string): T {
  try {
    return JSON.parse(readFileSync(path.join(root, file), 'utf8')) as T
  } catch (error) {
    throw new Error(`content/${file} can’t be read: ${error instanceof Error ? error.message : error}`)
  }
}

function readFolder<T extends { id: string; date?: string }>(folder: string, required: string[]): T[] {
  const entries = readdirSync(path.join(root, folder))
    .filter((name) => name.endsWith('.json'))
    .map((name) => {
      const entry = read<Entry>(`${folder}/${name}`)
      checkEntry(`${folder}/${name}`, entry, required)
      return { ...entry, id: name.replace(/\.json$/, '') } as unknown as T
    })
  return entries.sort((a, b) => (b.date || '').localeCompare(a.date || '') || a.id.localeCompare(b.id))
}

export const getProfile = cache(() => {
  const profile = read<Profile>('profile.json')
  checkEntry('profile.json', profile, ['name', 'role', 'intro', 'photo', 'photoDescription', 'email'])
  profile.links?.forEach((link) => checkEntry('profile.json', link, ['label', 'url']))
  return profile
})
export const getAbout = cache(() => {
  const about = read<About>('about.json')
  checkEntry('about.json', about, ['biography'])
  return about
})
export const getCategories = cache(() => {
  const categories = read<Category[]>('categories.json')
  for (const category of categories) {
    const fail = checkEntry('categories.json', category, ['slug', 'name', 'description'])
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(category.slug) || RESERVED.includes(category.slug)) fail(`“${category.slug}” can’t be used as a web address`)
  }
  return categories
})
export const getReadingList = cache(() => readFolder<Reading>('reading', ['title', 'author', 'url']))

const getPublications = cache(() => new Map(read<Publication[]>('publications.json').map((item) => [item.name, item])))
const getLocations = cache(() => new Map(read<Location[]>('locations.json').map((item) => [item.name, item])))

const getArticles = cache(() => {
  const slugs = new Set(getCategories().map(({ slug }) => slug))
  const seen = new Map<string, string>()
  const articles = readFolder<Article>('articles', ['headline', 'url', 'publication', 'date'])
  for (const article of articles) {
    const file = `articles/${article.id}.json`
    const fail = checkEntry(file, article, [])
    if (article.published !== false && !article.categories?.length) fail('“categories” is empty')
    if (!getPublications().has(article.publication)) fail(`“${article.publication}” isn’t in the list of publications`)
    for (const slug of article.categories || []) if (!slugs.has(slug)) fail(`“${slug}” isn’t in the list of subjects`)
    for (const name of article.locations || []) if (!getLocations().has(name)) fail(`“${name}” isn’t in the list of places`)
    if (seen.has(article.url)) fail(`has the same link as ${seen.get(article.url)}`)
    seen.set(article.url, file)
  }
  return articles.filter((article) => article.published !== false)
})

export const formatDate = (value: string, monthOnly?: boolean) =>
  new Date(value).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC', ...(monthOnly ? {} : { day: 'numeric' }) })

const toStory = (article: Article) => ({
  id: article.id,
  headline: article.headline,
  description: article.description || '',
  url: article.url,
  publication: article.publication,
  logo: getPublications().get(article.publication)?.logo || null,
  date: article.date,
  dateLabel: formatDate(article.date, article.monthOnly),
  image: article.image || article.imageUrl || null,
  categories: article.categories || [],
})
export type Story = ReturnType<typeof toStory>

export const getStories = (category?: string) =>
  getArticles().filter((article) => !category || article.categories?.includes(category)).map(toStory)
export const getFeatured = () => getArticles().filter((article) => article.featured).slice(0, 5).map(toStory)

export type MapPlace = Location & { id: number; stories: Story[] }
export const getMapPlaces = (): MapPlace[] =>
  [...getLocations().values()]
    .map((location, id) => ({ ...location, id, stories: getArticles().filter((article) => article.locations?.includes(location.name)).map(toStory) }))
    .filter((place) => place.stories.length)

export type Clip = {
  id: string; title: string; url: string; date: string; dateLabel: string; source: string; shape: 'tall' | 'wide'
  embed: string | null; thumbnail: string | null; description?: string; duration?: string; kind?: string
}

export const getSocial = cache((): Clip[] =>
  readFolder<Social>('social', ['title', 'url', 'platform', 'date']).map((post) => {
    const embed = post.platform === 'Instagram' ? getInstagramEmbed(post.url) : null
    if (post.platform === 'Instagram' && !embed)
      throw new Error(`content/social/${post.id}.json: use the link to one Reel or post, like https://www.instagram.com/reel/ABC123/`)
    return {
      id: post.id, title: post.title, url: post.url, date: post.date, dateLabel: formatDate(post.date),
      source: post.platform === 'Other' ? 'the original site' : post.platform,
      shape: 'tall', embed: embed?.src || null, thumbnail: post.thumbnail || null,
    }
  }),
)

export const getVideos = cache((): Clip[] =>
  readFolder<Video>('videos', ['title', 'url', 'network', 'date']).map((video) => {
    const embed = getVideoEmbed(video.url)
    return {
      id: video.id, title: video.title, url: video.url, date: video.date, dateLabel: formatDate(video.date), source: video.network,
      shape: 'wide', embed: embed?.src || null, thumbnail: video.thumbnail || video.imageUrl || embed?.thumbnail || null,
      description: video.description, duration: video.duration || undefined, kind: video.kind,
    }
  }),
)
