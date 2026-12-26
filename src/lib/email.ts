import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { absoluteUrl } from './env'
import { createToken } from './tokens'

export type Email = {
  to: string
  subject: string
  html: string
  text: string
  headers?: Record<string, string>
}

const from = () =>
  `${process.env.EMAIL_FROM_NAME || 'Anvee Bhutani'} <${process.env.EMAIL_FROM_ADDRESS || 'stories@anveebhutani.com'}>`

const devOutbox = () => process.env.NODE_ENV !== 'production' || process.env.EMAIL_OUTBOX === '1'

export const emailIsConfigured = () => Boolean(process.env.RESEND_API_KEY) || devOutbox()

export const BATCH_SIZE = 100

/**
 * Sends up to 100 emails. The idempotency key lets a batch be retried without
 * anyone getting the same email twice.
 */
export async function sendBatch(emails: Email[], idempotencyKey: string) {
  if (!emails.length) return
  if (!process.env.RESEND_API_KEY) {
    if (!devOutbox()) throw new Error('Email is not set up: RESEND_API_KEY is missing.')
    const dir = path.resolve('.outbox')
    await mkdir(dir, { recursive: true })
    await writeFile(path.join(dir, `${Date.now()}-${idempotencyKey}.json`), JSON.stringify(emails, null, 2))
    return
  }

  const response = await fetch('https://api.resend.com/emails/batch', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': idempotencyKey,
    },
    body: JSON.stringify(emails.map((email) => ({ from: from(), ...email }))),
  })
  if (response.ok) return

  const body = await response.text()
  // This batch was already accepted; the list only changed since. Sending again would duplicate it.
  if (response.status === 409 && body.includes('invalid_idempotent_request')) return
  throw new Error(`Resend answered ${response.status}: ${body.slice(0, 300)}`)
}

const escapes: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => escapes[char])

const layout = (body: string, footer: string) => `<!doctype html>
<html lang="en"><body style="margin:0;background:#fbe6e2;color:#401510;font-family:Helvetica,Arial,sans-serif">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff">
<tr><td style="padding:28px 32px;background:#401510;color:#fbe6e2;font-family:Georgia,serif;font-size:24px">Anvee Bhutani</td></tr>
<tr><td style="padding:32px;font-size:16px;line-height:1.55">${body}</td></tr>
<tr><td style="padding:20px 32px 28px;font-size:13px;line-height:1.5;color:#74433c">${footer}</td></tr>
</table></td></tr></table></body></html>`

const button = (href: string, label: string) =>
  `<a href="${escapeHtml(href)}" style="display:inline-block;padding:13px 22px;background:#b01f2c;color:#ffffff;text-decoration:none;font-weight:bold">${escapeHtml(label)}</a>`

export function confirmationEmail(subscriber: { id: number; email: string }): Email {
  const link = absoluteUrl(`/subscribe/confirm?token=${createToken('confirm', subscriber.id, 60 * 60 * 24 * 7)}`)
  return {
    to: subscriber.email,
    subject: 'Confirm your subscription to Anvee Bhutani’s stories',
    html: layout(
      `<p style="margin:0 0 20px">Confirm your address to get an email when Anvee publishes a new story.</p><p style="margin:0">${button(link, 'Confirm subscription')}</p>`,
      'The link works for 7 days. If you didn’t ask for this, ignore this email and you won’t be subscribed.',
    ),
    text: `Confirm your address to get an email when Anvee publishes a new story:\n${link}\n\nThe link works for 7 days. If you didn't ask for this, ignore this email and you won't be subscribed.`,
  }
}

export type ArticleForEmail = {
  headline: string
  description: string
  publication: string
  url: string
  image?: string | null
}

export function articleEmail(subscriber: { id: number; email: string }, article: ArticleForEmail): Email {
  const token = createToken('unsubscribe', subscriber.id)
  const unsubscribe = absoluteUrl(`/unsubscribe?token=${token}`)
  const image = article.image
    ? `<img src="${escapeHtml(article.image)}" alt="" width="496" style="display:block;width:100%;height:auto;margin:0 0 24px">`
    : ''
  return {
    to: subscriber.email,
    subject: article.headline.replace(/[\r\n]+/g, ' '),
    html: layout(
      `${image}<h1 style="margin:0 0 10px;font-family:Georgia,serif;font-size:28px;line-height:1.2">${escapeHtml(article.headline)}</h1>
<p style="margin:0 0 16px;color:#74433c">${escapeHtml(article.publication)}</p>
<p style="margin:0 0 24px">${escapeHtml(article.description)}</p>
<p style="margin:0">${button(article.url, `Read it in ${article.publication}`)}</p>`,
      `You’re getting this because you subscribed at ${escapeHtml(absoluteUrl('/'))}. <a href="${escapeHtml(unsubscribe)}" style="color:#74433c">Unsubscribe</a>`,
    ),
    text: `${article.headline}\n${article.publication}\n\n${article.description}\n\n${article.url}\n\nUnsubscribe: ${unsubscribe}`,
    headers: {
      'List-Unsubscribe': `<${absoluteUrl(`/unsubscribe/one-click?token=${token}`)}>`,
      'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click',
    },
  }
}
