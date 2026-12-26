/**
 * Fills an empty database with the starting content and creates the first editor.
 * Safe to run again: anything that already exists is left alone.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })

type Slug = 'categories' | 'publications' | 'locations' | 'articles'
async function ensure(collection: Slug, key: string, data: Record<string, unknown>, draft = false) {
  const found = await payload.find({ collection, where: { [key]: { equals: data[key] } }, limit: 1, draft: collection === 'articles', depth: 0 })
  if (found.docs[0]) return found.docs[0].id
  return (await payload.create({ collection, data: data as never, draft } as never)).id
}

const categories = {
  business: await ensure('categories', 'slug', { slug: 'business', name: 'Business', order: 10, description: 'Companies, markets, real estate and the economy.' }),
  politics: await ensure('categories', 'slug', { slug: 'politics', name: 'Politics', order: 20, description: 'U.S. government, elections and public policy.' }),
  technology: await ensure('categories', 'slug', { slug: 'technology', name: 'Technology', order: 30, description: 'Artificial intelligence, technology companies and tech policy.' }),
  international: await ensure('categories', 'slug', { slug: 'international', name: 'International', order: 40, description: 'International affairs and reporting from outside the United States.' }),
  education: await ensure('categories', 'slug', { slug: 'education', name: 'Education', order: 50, description: 'Universities, students and higher education policy.' }),
  investigations: await ensure('categories', 'slug', { slug: 'investigations', name: 'Investigations & Features', order: 60, description: 'Investigative reporting, profiles and long-form features.' }),
}
const publication = (name: string) => ensure('publications', 'name', { name })
const location = (name: string, latitude: number, longitude: number) => ensure('locations', 'name', { name, latitude, longitude })

const articles = [
  {
    headline: 'Americans Are Snapping Up London Mansions Like Never Before',
    description: 'U.S. buyers are taking advantage of the falling prices for high-end homes in the U.K. capital.',
    url: 'https://www.wsj.com/real-estate/luxury-homes/americans-are-snapping-up-london-mansions-like-never-before-07a0fe84',
    imageUrl: 'https://images.wsj.net/im-73800052?width=780&size=1.499&pixel_ratio=2',
    publication: await publication('The Wall Street Journal'),
    publishedAt: '2025-07-01T12:00:00.000Z',
    monthOnly: true,
    categories: [categories.business, categories.international],
    locations: [await location('London, England', 51.507, -0.128)],
    featured: true,
    _status: 'published',
  },
  {
    headline: 'He Wanted Peace in the Middle East. ICE Wants to Deport Him.',
    description: 'Mohsen Mahdawi was arrested at a citizenship interview in Vermont. He had spent a decade trying to understand the conflict that shaped his life, his supporters say.',
    url: 'https://www.nytimes.com/2025/04/16/nyregion/columbia-activist-mahdawi-ice-palestinian.html',
    imageUrl: 'https://static01.nyt.com/images/2025/04/15/multimedia/15met-columbia-mahdawi-01-tclm/15met-columbia-mahdawi-01-tclm-superJumbo.jpg?quality=75&auto=webp',
    publication: await publication('The New York Times'),
    publishedAt: '2025-04-16T12:00:00.000Z',
    categories: [categories.politics, categories.education],
    locations: [],
    featured: true,
    _status: 'published',
  },
  {
    headline: 'US student journalists go dark fearing Trump crusade against pro-Palestinian speech',
    description: 'Newsrooms forced to adapt as writers resign and request takedown of stories to avoid potential repercussions.',
    url: 'https://www.theguardian.com/us-news/2025/apr/07/student-journalists-remove-stories-trump',
    imageUrl: 'https://i.guim.co.uk/img/media/bcc3b2b8f4d096e9f45b4541bfcc00a9c212a579/0_0_6000_4000/master/6000.jpg?width=1900&dpr=2&s=none&crop=none',
    publication: await publication('The Guardian'),
    publishedAt: '2025-04-07T12:00:00.000Z',
    categories: [categories.education, categories.politics],
    locations: [],
    featured: true,
    _status: 'published',
  },
  {
    headline: 'How young Palestinian refugees in Lebanon keep hope alive 76 years after Nakba',
    description: 'In Beirut’s Shatila refugee camp, the Alsama project’s school teaches literacy and opens up opportunities for girls.',
    url: 'https://www.newarab.com/features/palestinian-refugees-lebanon-keep-hope-alive-after-nakba',
    publication: await publication('The New Arab'),
    publishedAt: '2024-05-31T12:00:00.000Z',
    categories: [categories.international, categories.investigations],
    locations: [await location('Beirut, Lebanon', 33.863, 35.498)],
    featured: true,
    _status: 'published',
  },
  // Draft: the date is approximate and the link is a syndicated copy. Check both before publishing.
  {
    headline: 'Oxford University staff guilty of sexual misconduct towards students were allowed to keep working',
    description: 'Students are calling for tougher sanctions for employees who have complaints upheld against them.',
    url: 'https://www.yahoo.com/news/oxford-university-staff-guilty-sexual-000100833.html',
    publication: await publication('The Telegraph'),
    publishedAt: '2023-02-01T12:00:00.000Z',
    monthOnly: true,
    categories: [categories.education, categories.investigations],
    locations: [await location('Oxford, England', 51.752, -1.258)],
    featured: false,
    _status: 'draft',
  },
]
for (const article of articles) await ensure('articles', 'url', article, article._status === 'draft')

const profile = await payload.findGlobal({ slug: 'profile' })
if (!profile.name) {
  await payload.updateGlobal({
    slug: 'profile',
    data: {
      name: 'Anvee Bhutani',
      role: 'Reporter at The Wall Street Journal',
      intro: 'Anvee Bhutani is an American journalist reporting from Washington, D.C. and New York, after starting in the Journal’s London bureau. She has reported across four continents.',
      email: 'anvee.bhutani@wsj.com',
      links: [
        { label: 'LinkedIn', url: 'https://www.linkedin.com/in/anvee/' },
        { label: 'X', url: 'https://x.com/AnveeBhutani' },
      ],
    },
  })
}

const paragraph = (text: string) => ({
  type: 'paragraph', version: 1, format: '' as const, indent: 0, direction: 'ltr' as const, textFormat: 0,
  children: [{ type: 'text', version: 1, text, format: 0, detail: 0, mode: 'normal', style: '' }],
})
const about = await payload.findGlobal({ slug: 'about' })
if (!about.biography) {
  await payload.updateGlobal({
    slug: 'about',
    data: {
      biography: {
        root: {
          type: 'root', version: 1, format: '', indent: 0, direction: 'ltr',
          children: [
            'Anvee Bhutani is an American journalist and reporter at The Wall Street Journal. She reports from Washington, D.C. and New York after beginning in the Journal’s London bureau.',
            'Before the Journal, Anvee contributed to The New York Times, reporting on the Trump administration’s crackdown on higher education.',
            'She has reported across four continents, from the aftermath of the Moroccan earthquake to Palestinian refugee camps in Lebanon, the U.S.-Mexico border, and India’s Muslim communities. Her investigation into sexual misconduct by Oxford professors drew national attention and prompted policy reforms.',
            'She is a graduate of Columbia Journalism School and the University of Oxford, where she served as editor in chief of the student newspaper. She regularly visits her family home in California.',
          ].map(paragraph),
        },
      },
      experience: [
        { organisation: 'The Wall Street Journal', detail: 'Reporter in Washington, D.C. and New York, previously in London' },
        { organisation: 'The New York Times', detail: 'Contributor covering higher education' },
      ],
      education: [
        { school: 'Columbia Journalism School' },
        { school: 'University of Oxford', detail: 'Editor in chief of the student newspaper' },
      ],
      languages: [
        { language: 'Hindi', level: 'Fluent' },
        { language: 'Spanish', level: 'Fluent' },
        { language: 'French', level: 'Working knowledge' },
        { language: 'Arabic', level: 'Working knowledge' },
      ],
      regions: 'The United States, the United Kingdom, Morocco, Lebanon, the U.S.-Mexico border and India.',
      awards: [{ title: 'Lynton Book Writing Fellowship' }],
      book: { show: true, heading: 'First book', text: 'Anvee is working on her first book, supported by a Lynton Book Writing Fellowship. More details will follow.' },
    },
  })
}

const { totalDocs: editors } = await payload.count({ collection: 'users' })
if (!editors) {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD
  if (!email || !password || password.length < 12) {
    payload.logger.warn('No editor created. Set ADMIN_EMAIL and ADMIN_PASSWORD (12 characters or more) and run this again.')
  } else {
    await payload.create({ collection: 'users', data: { email, password } })
    payload.logger.info('Created the first editor.')
  }
}
payload.logger.info('Starting content is in place.')
process.exit(0)
