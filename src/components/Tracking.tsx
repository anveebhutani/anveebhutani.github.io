'use client'

import { track } from '@vercel/analytics'
import { Analytics } from '@vercel/analytics/next'
import { useEffect } from 'react'

/** Cookie-free visit counts, plus which stories and videos get opened. */
export function Tracking() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const element = (event.target as Element | null)?.closest<HTMLElement>('[data-track]')
      if (element?.dataset.track) track(element.dataset.track, { title: (element.dataset.label || '').slice(0, 200) })
    }
    document.addEventListener('click', onClick)
    return () => document.removeEventListener('click', onClick)
  }, [])
  // Drop confirmation and unsubscribe tokens before anything is recorded.
  return <Analytics beforeSend={(event) => ({ ...event, url: event.url.split('?')[0] })} />
}
