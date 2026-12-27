import Link from 'next/link'
import { MapSection } from '@/components/MapSection'
import { getMapPlaces } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const metadata = pageMeta('Reporting map', 'Anvee Bhutani’s stories on a map, by the place each one is about.', '/map')

export default function MapPage() {
  const places = getMapPlaces()
  return (
    <div className="section section-dark page-dark">
      <div className="wrap">
        <h1>Reporting map</h1>
        {places.length ? <MapSection /> : <p>No stories have been placed on the map yet. <Link href="/archive">See all stories</Link></p>}
      </div>
    </div>
  )
}
