import type { NextRequest } from 'next/server'
import { payloadClient } from '@/lib/data'
import { absoluteUrl } from '@/lib/env'
import { removeSubscription } from '@/lib/subscribe'

/** The "Unsubscribe" button that mail apps show next to the sender (RFC 8058). */
export async function POST(request: NextRequest) {
  const ok = await removeSubscription(await payloadClient(), request.nextUrl.searchParams.get('token'))
  return new Response(null, { status: ok ? 200 : 400 })
}

export function GET(request: NextRequest) {
  const token = request.nextUrl.searchParams.get('token') || ''
  return Response.redirect(absoluteUrl(`/unsubscribe?token=${encodeURIComponent(token)}`))
}
