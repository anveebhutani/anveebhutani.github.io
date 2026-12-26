'use client'

import { useRef, useState } from 'react'
import type { Clip } from '@/lib/data'
import { Picture } from './Picture'

export function ClipCard({ clip, level = 3 }: { clip: Clip; level?: 2 | 3 }) {
  const Heading = `h${level}` as const
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)
  const where = clip.shape === 'tall' ? clip.source : clip.kind === 'TV appearance' ? 'the original site' : clip.source

  const cover = (
    <span className="clip-cover">
      <span className="sr-only">{clip.embed ? 'Play: ' : 'Watch on the original site: '}</span>
      <span className="clip-cover-title">{clip.title}</span>
      {clip.thumbnail && <Picture src={clip.thumbnail.src} alt={clip.thumbnail.alt} />}
      {clip.embed && (
        <svg className="clip-play" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24" /><path d="M19 15v18l15-9z" /></svg>
      )}
      {clip.source === 'Instagram' && (
        <svg className="clip-platform" viewBox="0 0 24 24" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.200" /><circle cx="17.200" cy="6.800" r=".6" />
        </svg>
      )}
      {clip.duration && <span className="clip-duration"><span className="sr-only"> Length </span>{clip.duration}</span>}
    </span>
  )
  const link = { href: clip.url, target: '_blank', rel: 'noopener', 'data-track': 'Video click', 'data-label': clip.title }

  return (
    <article className={`clip clip-${clip.shape}`}>
      {clip.embed ? (
        <button
          type="button"
          className="clip-open"
          data-track="Video play"
          data-label={clip.title}
          onClick={() => {
            setOpen(true)
            dialog.current?.showModal()
          }}
        >
          {cover}
        </button>
      ) : (
        <a {...link} className="clip-open">{cover}</a>
      )}
      <Heading className="clip-title">{clip.title}</Heading>
      {clip.description && <p>{clip.description}</p>}
      <p className="source">
        <span>{clip.source}</span>
        {clip.kind && <span>{clip.kind}</span>}
        <time dateTime={clip.date.slice(0, 10)}>{clip.dateLabel}</time>
      </p>
      <a {...link} className="text-link">
        {clip.shape === 'tall' ? `Open on ${clip.source}` : 'Watch the original'}
        <span className="sr-only">: {clip.title} (new tab)</span>
      </a>

      {clip.embed && (
        <dialog
          ref={dialog}
          className={`player player-${clip.shape}`}
          aria-label={clip.title}
          onClose={() => setOpen(false)}
          onClick={(event) => event.target === dialog.current && dialog.current.close()}
        >
          <div className="player-body">
            <button type="button" className="button button-quiet" onClick={() => dialog.current?.close()}>Close</button>
            {/* Loaded only once opened, so the page never fetches every player at the same time. */}
            {open && (
              <iframe
                src={clip.embed}
                title={clip.title}
                allow="encrypted-media; fullscreen; picture-in-picture; web-share"
                allowFullScreen
                referrerPolicy="strict-origin-when-cross-origin"
              />
            )}
            <p>Not playing? <a {...link}>Watch it on {where}</a></p>
          </div>
        </dialog>
      )}
    </article>
  )
}
