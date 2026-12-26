import type { Metadata } from 'next'
import Link from 'next/link'
import { unsubscribe } from '@/lib/actions'
import { getProfile } from '@/lib/data'

export const metadata: Metadata = { title: 'Unsubscribe', robots: { index: false }, referrer: 'no-referrer' }

type Props = { searchParams: Promise<{ token?: string; result?: string }> }

export default async function Unsubscribe({ searchParams }: Props) {
  const { token, result } = await searchParams
  const { email } = await getProfile()
  return (
    <div className="wrap page page-short">
      {result === 'done' ? (
        <><h1>You’re unsubscribed</h1><p>Your address has been deleted.</p><Link href="/" className="text-link">Go to the homepage</Link></>
      ) : result || !token ? (
        <><h1>This link doesn’t work</h1><p>Use the unsubscribe link in your most recent email, or write to <a href={`mailto:${email}`}>{email}</a>.</p></>
      ) : (
        <>
          <h1>Unsubscribe</h1>
          <p>You’ll stop getting emails about new stories, and your address will be deleted.</p>
          <form action={unsubscribe}><input type="hidden" name="token" value={token} /><button className="button">Unsubscribe</button></form>
        </>
      )}
    </div>
  )
}
