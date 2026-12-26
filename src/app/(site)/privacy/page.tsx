import { getProfile } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('Privacy', 'How this site handles information about visitors.', '/privacy')

export default async function Privacy() {
  const { email } = await getProfile()
  return (
    <div className="wrap page prose">
      <h1>Privacy</h1>
      <h2>Visits</h2>
      <p>Visits, and clicks on stories and videos, are counted with Vercel Web Analytics. It doesn’t use cookies or follow you to other websites.</p>
      <h2>Videos and pictures from other sites</h2>
      <p>Players from YouTube, Vimeo and Instagram load only after you press play. Those companies then receive your IP address and may set cookies under their own policies. Some pictures load directly from the publisher of a story or from YouTube, which also receive your IP address.</p>
      <h2>Questions</h2>
      <p>Write to <a href={`mailto:${email}`}>{email}</a>.</p>
    </div>
  )
}
