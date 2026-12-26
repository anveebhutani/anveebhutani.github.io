import type { Metadata } from 'next'
import Link from 'next/link'
import { confirm } from '@/lib/actions'

export const metadata: Metadata = { title: 'Confirm subscription', robots: { index: false }, referrer: 'no-referrer' }

type Props = { searchParams: Promise<{ token?: string; result?: string }> }

// A button, not an instant confirmation: mail scanners open links on their own.
export default async function Confirm({ searchParams }: Props) {
  const { token, result } = await searchParams
  return (
    <div className="wrap page page-short">
      {result === 'done' ? (
        <><h1>You’re subscribed</h1><p>You’ll get an email when the next story is published.</p><Link href="/archive" className="text-link">Read past stories</Link></>
      ) : result || !token ? (
        <><h1>This link has expired</h1><p>Enter your email address again to get a new one.</p><Link href="/" className="text-link">Go to the homepage</Link></>
      ) : (
        <>
          <h1>Confirm your subscription</h1>
          <p>Get an email when Anvee publishes a new story.</p>
          <form action={confirm}><input type="hidden" name="token" value={token} /><button className="button">Confirm subscription</button></form>
        </>
      )}
    </div>
  )
}
