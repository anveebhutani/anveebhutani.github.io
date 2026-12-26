import { getProfile } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('Privacy', 'What this site stores about visitors and email subscribers.', '/privacy')

export default async function Privacy() {
  const { email } = await getProfile()
  return (
    <div className="wrap page prose">
      <h1>Privacy</h1>
      <h2>Email subscribers</h2>
      <p>If you subscribe, this site stores your email address, whether you confirmed it, and when. It’s used only to email you when a new story is published.</p>
      <p>Emails are delivered by Resend, which processes your address to send them. Your address is never sold or shared for advertising.</p>
      <p>Every email has an unsubscribe link. Using it deletes your address from the subscriber list.</p>
      <h2>Visits</h2>
      <p>Visits, and clicks on stories and videos, are counted with Vercel Web Analytics. It doesn’t use cookies or follow you to other websites.</p>
      <h2>Videos and pictures from other sites</h2>
      <p>Players from YouTube, Vimeo and Instagram load only after you press play. Those companies then receive your IP address and may set cookies under their own policies. Some pictures load directly from the publisher of a story or from YouTube, which also receive your IP address.</p>
      <h2>Questions</h2>
      <p>To see or delete what’s stored about you, write to <a href={`mailto:${email}`}>{email}</a>.</p>
    </div>
  )
}
