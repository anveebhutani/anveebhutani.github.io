import { RichText } from '@payloadcms/richtext-lexical/react'
import type { ReactNode } from 'react'
import { getAbout, getProfile } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('About', 'Biography, experience, education, languages and contact details for journalist Anvee Bhutani.', '/about')

const Facts = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="facts"><h2>{title}</h2>{children}</section>
)
const Entry = ({ title, detail, extra }: { title: string; detail?: string | null; extra?: string | null }) => (
  <li><strong>{title}</strong>{detail && <span>{detail}</span>}{extra && <span>{extra}</span>}</li>
)

export default async function AboutPage() {
  const [about, profile] = await Promise.all([getAbout(), getProfile()])
  return (
    <div className="wrap page about">
      <div className="about-main">
        <h1>About {profile.name.split(' ')[0]}</h1>
        <p className="page-intro">{profile.role}</p>
        <div className="prose"><RichText data={about.biography} /></div>
        {about.book?.show && about.book.text && (
          <section className="book"><h2>{about.book.heading || 'Book project'}</h2><p>{about.book.text}</p></section>
        )}
      </div>
      <div className="about-side">
        {!!about.experience?.length && <Facts title="Experience"><ul>{about.experience.map((item) => <Entry key={item.id} title={item.organisation} detail={item.detail} extra={item.years} />)}</ul></Facts>}
        {!!about.education?.length && <Facts title="Education"><ul>{about.education.map((item) => <Entry key={item.id} title={item.school} detail={item.detail} />)}</ul></Facts>}
        {!!about.languages?.length && <Facts title="Languages"><ul>{about.languages.map((item) => <Entry key={item.id} title={item.language} detail={item.level} />)}</ul></Facts>}
        {about.regions && <Facts title="Reported from"><p>{about.regions}</p></Facts>}
        {!!about.awards?.length && <Facts title="Awards and fellowships"><ul>{about.awards.map((item) => <Entry key={item.id} title={item.title} detail={item.detail} />)}</ul></Facts>}
        <Facts title="Contact">
          <ul>
            <li><a href={`mailto:${profile.email}`}>{profile.email}</a></li>
            {profile.links?.map((link) => <li key={link.id}><a href={link.url} target="_blank" rel="me noopener">{link.label}</a></li>)}
          </ul>
        </Facts>
      </div>
    </div>
  )
}
