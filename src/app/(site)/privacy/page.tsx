import { getProfile } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('Privacy', 'How this site handles information about visitors.', '/privacy')

export default function Privacy() {
  const { email } = getProfile()
  return (
    <div className="wrap page prose">
      <h1>Privacy</h1>
      <h2>Visits</h2>
      <p>This site has no cookies or visitor tracking of its own. It’s hosted on GitHub Pages, and GitHub records visitors’ IP addresses for security.</p>
      <h2>Videos and pictures from other sites</h2>
      <p>Players from YouTube, Vimeo and Instagram load only after you press play. Those companies then receive your IP address and may set cookies under their own policies. Some pictures load directly from the publisher of a story or from YouTube, which also receive your IP address.</p>
      <h2>Questions</h2>
      <p>Write to <a href={`mailto:${email}`}>{email}</a>.</p>
    </div>
  )
}
