'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { clusterPins, type Pin } from '@/lib/cluster'
import type { Story } from '@/lib/data'
import { Picture } from './Picture'

type Props = { land: string; width: number; height: number; pins: Pin[]; categories: { id: number; name: string }[] }

const storyCount = (count: number) => `${count} ${count === 1 ? 'story' : 'stories'}`

function PlaceStories({ pin }: { pin: Pin }) {
  return (
    <section className="place">
      <h3>{pin.name}</h3>
      <ul>
        {pin.stories.map((story: Story) => (
          <li key={story.id}>
            {story.image && <div className="place-picture"><Picture src={story.image.src} alt={story.image.alt} /></div>}
            <div>
              <a href={story.url} target="_blank" rel="noopener" data-track="Story click" data-label={story.headline}>
                {story.headline}<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <p className="source"><span>{story.publication}</span><time dateTime={story.date.slice(0, 10)}>{story.dateLabel}</time></p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function ReportingMap({ land, width, height, pins, categories }: Props) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)
  const [category, setCategory] = useState(0)
  const [view, setView] = useState<'map' | 'list'>('map')
  const [selected, setSelected] = useState<number | null>(null)

  useEffect(() => {
    if (!box.current) return
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width || 1))
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [width, view])

  const visible = useMemo(
    () =>
      pins
        .map((pin) => ({ ...pin, stories: category ? pin.stories.filter((story) => story.categories.includes(category)) : pin.stories }))
        .filter((pin) => pin.stories.length),
    [pins, category],
  )
  // 38 CSS pixels keeps every marker big enough to tap without overlapping.
  const clusters = useMemo(() => clusterPins(visible, 38 / scale), [visible, scale])
  const current = clusters.find((cluster) => cluster.pins.some((pin) => pin.id === selected))

  return (
    <div className="map">
      <div className="map-controls">
        <label>
          Subject{' '}
          <select value={category} onChange={(event) => setCategory(Number(event.target.value))}>
            <option value={0}>All subjects</option>
            {categories.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <div role="group" aria-label="View" className="switch">
          <button type="button" aria-pressed={view === 'map'} onClick={() => setView('map')}>Map</button>
          <button type="button" aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
        </div>
      </div>

      {!visible.length && <p>No mapped stories in this subject yet. Choose another subject.</p>}

      {view === 'map' ? (
        <>
          <div className="map-canvas" ref={box} style={{ aspectRatio: `${width} / ${height}` }}>
            <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true"><path d={land} /></svg>
            {clusters.map((cluster) => {
              const names = cluster.pins.map((pin) => pin.name).join(', ')
              return (
                <button
                  key={cluster.pins[0].id}
                  type="button"
                  className="map-pin"
                  style={{ left: `${(cluster.x / width) * 100}%`, top: `${(cluster.y / height) * 100}%` }}
                  aria-pressed={cluster === current}
                  aria-label={`${names}: ${storyCount(cluster.count)}`}
                  title={names}
                  onClick={() => setSelected(cluster === current ? null : cluster.pins[0].id)}
                >
                  {cluster.count}
                </button>
              )
            })}
          </div>
          <div className="map-panel" aria-live="polite">
            {current
              ? current.pins.map((pin) => <PlaceStories key={pin.id} pin={pin} />)
              : visible.length > 0 && <p>Choose a marker to see the stories reported there.</p>}
          </div>
        </>
      ) : (
        <div className="map-panel">
          {[...visible].sort((a, b) => a.name.localeCompare(b.name)).map((pin) => <PlaceStories key={pin.id} pin={pin} />)}
        </div>
      )}
    </div>
  )
}
