import type { ReactNode } from 'react'
import { getAbout, getProfile } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('About', 'Biography, experience, education, languages and contact details for journalist Anvee Bhutani.', '/about')

const Facts = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="facts"><h2>{title}</h2>{children}</section>
)
const Entries = ({ items }: { items: { title: string; detail?: string }[] }) => (
  <ul>{items.map(({ title, detail }) => <li key={title}><strong>{title}</strong>{detail && <span>{detail}</span>}</li>)}</ul>
)

export default function AboutPage() {
  const about = getAbout()
  const profile = getProfile()
  return (
    <div className="wrap page about">
      <div className="about-main">
        <h1>About {profile.name.split(' ')[0]}</h1>
        <p className="page-intro">{profile.role}</p>
        <div className="prose">{about.biography.split(/\n\s*\n/).map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</div>
        {about.bookText && (
          <section className="book"><h2>{about.bookHeading || 'Book project'}</h2><p>{about.bookText}</p></section>
        )}
      </div>
      <div className="about-side">
        {!!about.experience?.length && <Facts title="Experience"><Entries items={about.experience} /></Facts>}
        {!!about.education?.length && <Facts title="Education"><Entries items={about.education} /></Facts>}
        {!!about.languages?.length && <Facts title="Languages"><Entries items={about.languages} /></Facts>}
        {about.regions && <Facts title="Reported from"><p>{about.regions}</p></Facts>}
        {!!about.awards?.length && <Facts title="Awards and fellowships"><Entries items={about.awards} /></Facts>}
        <Facts title="Contact">
          <ul>
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            {profile.links?.map((link) => <li key={link.url}><a href={link.url} target="_blank" rel="me noopener">{link.label}</a></li>)}
          </ul>
        </Facts>
      </div>
    </div>
  )
}
