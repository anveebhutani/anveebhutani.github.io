'use server'

import { headers } from 'next/headers'
import { redirect } from 'next/navigation'
import { payloadClient } from './data'
import { tooManyAttempts } from './rate-limit'
import { confirmSubscription, normaliseEmail, removeSubscription, requestSubscription } from './subscribe'

export type SubscribeState = { status: 'idle' | 'error' | 'done'; message?: string; email?: string }

export async function subscribe(_: SubscribeState, form: FormData): Promise<SubscribeState> {
  const entered = String(form.get('email') || '')
  const done: SubscribeState = { status: 'done', message: 'Check your inbox and follow the link to confirm your address.' }
  if (form.get('website')) return done // Hidden field: only bots fill it in.

  const email = normaliseEmail(entered)
  if (!email) return { status: 'error', message: 'Enter an email address like name@example.com.', email: entered }

  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'unknown'
  if (tooManyAttempts(ip)) return { status: 'error', message: 'Too many tries. Wait 10 minutes, then try again.', email: entered }

  try {
    await requestSubscription(await payloadClient(), email)
    return done // Same answer for new and existing addresses, so the form can't reveal who subscribes.
  } catch (error) {
    ;(await payloadClient()).logger.error({ err: error }, 'Could not start a subscription')
    return { status: 'error', message: 'The confirmation email couldn’t be sent. Try again in a few minutes.', email: entered }
  }
}

export async function confirm(form: FormData) {
  const ok = await confirmSubscription(await payloadClient(), form.get('token'))
  redirect(`/subscribe/confirm?result=${ok ? 'done' : 'expired'}`)
}

export async function unsubscribe(form: FormData) {
  const ok = await removeSubscription(await payloadClient(), form.get('token'))
  redirect(`/unsubscribe?result=${ok ? 'done' : 'invalid'}`)
}
