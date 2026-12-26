import { sql } from '@payloadcms/db-postgres'
import { after } from 'next/server'
import type { CollectionAfterChangeHook, Payload } from 'payload'
import { articleEmail, BATCH_SIZE, emailIsConfigured, sendBatch } from './email'
import { absoluteUrl } from './env'

/**
 * Emails every confirmed subscriber about an article, once.
 *
 * The record in "notifications" is unique per article and is the only source of truth, so editing or
 * re-publishing an article never sends again. Progress is saved after each batch: if sending
 * fails half way, the next attempt carries on with the people who haven't been emailed.
 */
export async function notifySubscribers(payload: Payload, articleId: number) {
  const { rows } = await payload.db.drizzle.execute(sql`
    INSERT INTO notifications (article_key, article_id, status, last_subscriber_id, sent_count, started_at, updated_at, created_at)
    VALUES (${String(articleId)}, ${articleId}, 'sending', 0, 0, now(), now(), now())
    ON CONFLICT (article_key) DO UPDATE SET status = 'sending', started_at = now(), error = NULL, updated_at = now()
    WHERE notifications.status = 'failed'
       OR (notifications.status = 'sending' AND notifications.started_at < now() - interval '15 minutes')
    RETURNING id, last_subscriber_id, sent_count`)
  const claim = rows[0]
  if (!claim) return // Already sent, or being sent right now.

  const id = Number(claim.id)
  let cursor = Number(claim.last_subscriber_id)
  let sentCount = Number(claim.sent_count)

  try {
    if (!emailIsConfigured()) throw new Error('Email is not set up: RESEND_API_KEY is missing.')
    const article = await payload.findByID({ collection: 'articles', id: articleId, depth: 1 })
    const image = typeof article.image === 'object' ? article.image?.sizes?.card?.url || article.image?.url : null
    const content = {
      headline: article.headline,
      description: article.description,
      publication: typeof article.publication === 'object' ? article.publication.name : 'the original publication',
      url: article.url,
      image: image ? absoluteUrl(image) : article.imageUrl,
    }

    for (;;) {
      const { docs } = await payload.find({
        collection: 'subscribers',
        where: { and: [{ status: { equals: 'confirmed' } }, { id: { greater_than: cursor } }] },
        sort: 'id',
        limit: BATCH_SIZE,
        pagination: false,
        depth: 0,
      })
      if (!docs.length) break
      await sendBatch(
        docs.map((subscriber) => articleEmail(subscriber, content)),
        `article-${articleId}-after-${cursor}`,
      )
      cursor = docs[docs.length - 1].id
      sentCount += docs.length
      await payload.update({
        collection: 'notifications',
        id,
        data: { lastSubscriberId: cursor, sentCount, startedAt: new Date().toISOString() },
      })
    }
    await payload.update({ collection: 'notifications', id, data: { status: 'sent', sentAt: new Date().toISOString() } })
  } catch (error) {
    payload.logger.error({ err: error }, `Could not finish notifying subscribers about article ${articleId}`)
    await payload.update({
      collection: 'notifications',
      id,
      data: { status: 'failed', error: error instanceof Error ? error.message : String(error) },
    })
  }
}

export const notifyAfterPublish: CollectionAfterChangeHook = ({ doc, req }) => {
  if (doc._status === 'published' && doc.notify) {
    try {
      // Runs once the save has been committed and the editor has their response.
      after(() => notifySubscribers(req.payload, doc.id))
    } catch {
      // Seeding and command-line changes never email anyone.
    }
  }
  return doc
}
