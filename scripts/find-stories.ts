/*
 * Looks for new stories on Google News and saves them in content/articles as hidden stories.
 * Google News doesn't say who wrote a story, so each one needs checking before it's shown.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const NAME = 'Anvee Bhutani'
const SEARCHES = [`"${NAME}" site:wsj.com when:35d`, `"${NAME}" when:35d`]
const OUTLETS: Record<string, string> = { WSJ: 'The Wall Street Journal' }

export type Found = { headline: string; url: string; publication: string; date: string }

const decode = (text: string) =>
  text
    .replace(/^<!\[CDATA\[|\]\]>$/g, '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')

/** Reads the search results, keeping stories from known publications and dropping topic and author pages. */
export function parseFeed(xml: string, publications: string[]): Found[] {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].flatMap(([, item]) => {
    const tag = (name: string) => decode(item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))?.[1] || '').trim()
    const source = tag('source')
    const publication = OUTLETS[source] || source
    const headline = tag('title').replace(` - ${source}`, '').replace(/^Exclusive \| /, '').replace(/ \(Published \d{4}\)$/, '').trim()
    const date = new Date(tag('pubDate'))
    const isPage = headline.split(/\s+/).length < 4 || headline.includes('Latest News and Updates')
    if (!publications.includes(publication) || isPage || !tag('link') || Number.isNaN(date.valueOf())) return []
    return [{ headline, url: tag('link'), publication, date: date.toLocaleDateString('en-CA', { timeZone: 'America/New_York' }) }]
  })
}

const plain = (text: string) => text.normalize('NFKD').toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()

/** Leaves out stories that are already in the content folder, hidden ones included. */
export function onlyNew(found: Found[], known: string[]): Found[] {
  const seen = new Set(known.map(plain))
  return found.filter(({ headline }) => !seen.has(plain(headline)) && seen.add(plain(headline)))
}

async function search(query: string) {
  const url = `https://news.google.com/rss/search?hl=en-US&gl=US&ceid=US:en&q=${encodeURIComponent(query)}`
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url)
    if (response.ok) return response.text()
    if (attempt === 3) throw new Error(`Google News answered ${response.status}. Try again later.`)
    await new Promise((resolve) => setTimeout(resolve, 60_000))
  }
}

async function main() {
  const content = path.join(process.cwd(), 'content')
  const read = (file: string) => JSON.parse(readFileSync(path.join(content, file), 'utf8'))
  const titles = (folder: string, key: string): string[] =>
    readdirSync(path.join(content, folder)).filter((name) => name.endsWith('.json')).map((name) => read(`${folder}/${name}`)[key])
  const publications = read('publications.json').map(({ name }: { name: string }) => name)

  const found: Found[] = []
  for (const query of SEARCHES) found.push(...parseFeed(await search(query), publications))
  const stories = onlyNew(found, [...titles('articles', 'headline'), ...titles('videos', 'title')])

  for (const story of stories) {
    const slug = plain(story.headline).replaceAll(' ', '-').slice(0, 60).replace(/-+$/, '')
    let file = path.join(content, 'articles', `${slug}.json`)
    if (existsSync(file)) file = path.join(content, 'articles', `${slug}-${story.date}.json`)
    writeFileSync(file, `${JSON.stringify({ ...story, categories: [], locations: [], featured: false, published: false }, null, 2)}\n`)
    console.log(`Added as hidden: ${story.headline} (${story.publication}, ${story.date})`)
  }
  console.log(`${found.length} results, ${stories.length} new.`)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) await main()
