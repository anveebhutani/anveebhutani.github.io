import type { Payload } from 'payload'
import { confirmationEmail, emailIsConfigured, sendBatch } from './email'
import { readToken } from './tokens'

export const normaliseEmail = (value: unknown) => {
  const email = typeof value === 'string' ? value.trim().toLowerCase() : ''
  return email.length <= 254 && /^[^\s@<>(),;:"[\]\\]+@[^\s@.<>(),;:"[\]\\]+(\.[^\s@.<>(),;:"[\]\\]+)+$/.test(email) ? email : null
}

const RESEND_AFTER_MS = 10 * 60 * 1000

export async function requestSubscription(payload: Payload, email: string) {
  if (!emailIsConfigured()) throw new Error('Email is not set up')
  const find = async () =>
    (await payload.find({ collection: 'subscribers', where: { email: { equals: email } }, limit: 1 })).docs[0]

  let subscriber = await find()
  if (subscriber?.status === 'confirmed') return
  // Don't let the form be used to flood someone's inbox.
  if (subscriber?.confirmationSentAt && Date.now() - Date.parse(subscriber.confirmationSentAt) < RESEND_AFTER_MS) return

  if (!subscriber) {
    try {
      subscriber = await payload.create({ collection: 'subscribers', data: { email, status: 'pending' } })
    } catch (error) {
      // Two sign-ups at the same moment: the other one is sending the email.
      if (await find()) return
      throw error
    }
  }
  await sendBatch([confirmationEmail(subscriber)], `confirm-${subscriber.id}-${Date.now()}`)
  await payload.update({
    collection: 'subscribers',
    id: subscriber.id,
    data: { confirmationSentAt: new Date().toISOString() },
  })
}

export async function confirmSubscription(payload: Payload, token: unknown) {
  const id = readToken('confirm', token)
  if (!id) return false
  const { docs } = await payload.update({
    collection: 'subscribers',
    where: { id: { equals: id } },
    data: { status: 'confirmed', confirmedAt: new Date().toISOString() },
  })
  return docs.length > 0
}

/** Removes the address altogether. True also when it was already gone. */
export async function removeSubscription(payload: Payload, token: unknown) {
  const id = readToken('unsubscribe', token)
  if (!id) return false
  await payload.delete({ collection: 'subscribers', where: { id: { equals: id } } })
  return true
}
