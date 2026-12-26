import { createHmac, timingSafeEqual } from 'node:crypto'

type Purpose = 'confirm' | 'unsubscribe'

const sign = (body: string) => {
  const secret = process.env.PAYLOAD_SECRET
  if (!secret) throw new Error('PAYLOAD_SECRET is not set')
  return createHmac('sha256', secret).update(`subscriber:${body}`).digest('base64url')
}

/** Signed link token, so no secret has to be stored next to a subscriber. */
export function createToken(purpose: Purpose, subscriberId: number, maxAgeSeconds?: number) {
  const expires = maxAgeSeconds ? Math.floor(Date.now() / 1000) + maxAgeSeconds : 0
  const body = `${purpose}.${subscriberId}.${expires}`
  return `${subscriberId}.${expires}.${sign(body)}`
}

export function readToken(purpose: Purpose, token: unknown): number | null {
  if (typeof token !== 'string') return null
  const [id, expires, signature] = token.split('.')
  if (!/^\d+$/.test(id || '') || !/^\d+$/.test(expires || '') || !signature) return null
  const expected = Buffer.from(sign(`${purpose}.${id}.${expires}`))
  const actual = Buffer.from(signature)
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null
  if (Number(expires) && Number(expires) < Date.now() / 1000) return null
  return Number(id)
}
