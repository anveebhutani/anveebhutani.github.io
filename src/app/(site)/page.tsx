import type { Metadata } from 'next'
import Link from 'next/link'
import { ClipCard } from '@/components/ClipCard'
import { MapSection } from '@/components/MapSection'
import { Source, StoryCard } from '@/components/StoryCard'
import { SubscribeForm } from '@/components/SubscribeForm'
import { findArticles, getCategories, getFeatured, getMapPlaces, getProfile, getSocial, getVideos, imageUrl, toStory } from '@/lib/data'
import { siteUrl } from '@/lib/env'
import { jsonLd, pageMeta } from '@/lib/meta'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const profile = await getProfile()
  return { ...pageMeta(profile.name, profile.intro, '/'), title: { absolute: `${profile.name}, ${profile.role}` } }
}

export default async function Home() {
  const [profile, featured, latest, categories, social, videos, places] = await Promise.all([
    getProfile(), getFeatured(), findArticles(), getCategories(), getSocial(3), getVideos(3), getMapPlaces(),
  ])
  const photo = typeof profile.photo === 'object' && profile.photo?.url ? { src: profile.photo.url, alt: profile.photo.alt } : null
  const [lead, ...others] = featured.map(toStory)

  return (
    <>
      <script {...jsonLd({
        '@type': 'Person', name: profile.name, jobTitle: profile.role, description: profile.intro, url: siteUrl,
        image: `${siteUrl}/share.jpg`, sameAs: profile.links?.map((link) => link.url),
      })} />

      <section className="intro">
        <div className="wrap intro-inner">
          <div className="intro-text">
            <h1>{profile.name}</h1>
            <p className="intro-role">{profile.role}</p>
            <p className="intro-bio">{profile.intro}</p>
            <ul className="intro-links">
              <li><Link href="/about">Full biography</Link></li>
              {profile.links?.map((link) => <li key={link.id}><a href={link.url} target="_blank" rel="me noopener">{link.label}</a></li>)}
            </ul>
          </div>
          <img
            className="intro-photo"
            src={photo?.src || '/anvee-bhutani.jpg'}
            alt={photo?.alt || 'Anvee Bhutani standing between open wrought-iron gates in Oxford'}
            width={1300}
            height={1962}
            fetchPriority="high"
          />
        </div>
      </section>

      {lead && (
        <section className="section wrap" aria-labelledby="featured">
          <h2 id="featured">Featured work</h2>
          <StoryCard story={lead} level={3} lead />
          {others.length > 0 && <div className="story-grid">{others.map((story) => <StoryCard key={story.id} story={story} level={3} />)}</div>}
        </section>
      )}

      {latest.docs.length > 0 && (
        <section className="section section-white" aria-labelledby="latest">
          <div className="wrap latest">
            <div>
              <h2 id="latest">Latest reporting</h2>
              <Link href="/archive" className="text-link">See all stories</Link>
            </div>
            <ul className="latest-list">
              {latest.docs.slice(0, 6).map(toStory).map((story) => (
                <li key={story.id}>
                  <h3><a href={story.url} target="_blank" rel="noopener" data-track="Story click" data-label={story.headline}>
                    {story.headline}<span className="sr-only"> (opens in a new tab)</span>
                  </a></h3>
                  <Source story={story} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      <section className="section wrap" aria-labelledby="subjects">
        <h2 id="subjects">Explore by subject</h2>
        <ul className="subjects">
          {categories.map(({ id, slug, name }) => <li key={id}><Link href={`/${slug}`}>{name}</Link></li>)}
        </ul>
      </section>

      {places.length > 0 && (
        <section className="section section-dark" aria-labelledby="places">
          <div className="wrap"><h2 id="places">Where I’ve reported from</h2><MapSection /></div>
        </section>
      )}

      {(social.docs.length > 0 || videos.docs.length > 0) && (
        <section className="section wrap" aria-labelledby="clips">
          <h2 id="clips">Latest multimedia</h2>
          {videos.docs.length > 0 && (
            <>
              <div className="clip-grid clip-grid-wide">{videos.docs.map((clip) => <ClipCard key={clip.id} clip={clip} />)}</div>
              <Link href="/multimedia/video" className="text-link">See all TV &amp; video</Link>
            </>
          )}
          {social.docs.length > 0 && (
            <>
              <div className="clip-grid clip-grid-tall">{social.docs.map((clip) => <ClipCard key={clip.id} clip={clip} />)}</div>
              <Link href="/multimedia/social" className="text-link">See all social media</Link>
            </>
          )}
        </section>
      )}

      <SubscribeForm />
    </>
  )
}
