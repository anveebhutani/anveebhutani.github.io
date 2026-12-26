'use client'

import { useEffect, useRef, useState } from 'react'

/** A picture that steps aside if the publisher has moved or blocked it. */
export function Picture({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false)
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    // The error may have happened before the page became interactive.
    if (ref.current?.complete && !ref.current.naturalWidth) setFailed(true)
  }, [])
  if (failed) return null
  return (
    <img ref={ref} src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(true)} />
  )
}
