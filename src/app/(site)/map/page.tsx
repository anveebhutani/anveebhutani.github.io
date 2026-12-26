import Link from 'next/link'
import { MapSection } from '@/components/MapSection'
import { getMapPlaces } from '@/lib/data'
import { pageMeta } from '@/lib/meta'

export const revalidate = 3600
export const metadata = pageMeta('Reporting map', 'A map of the places Anvee Bhutani has reported from, with the stories from each.', '/map')

export default async function MapPage() {
  const places = await getMapPlaces()
  return (
    <div className="section section-dark page-dark">
      <div className="wrap">
        <h1>Reporting map</h1>
        {places.length ? <MapSection /> : <p>No stories have been placed on the map yet. <Link href="/archive">See all stories</Link></p>}
      </div>
    </div>
  )
}
