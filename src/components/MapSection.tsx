import { getCategories, getMapPlaces } from '@/lib/data'
import { landPath, MAP_HEIGHT, MAP_WIDTH, toPins } from '@/lib/map'
import { ReportingMap } from './ReportingMap'

export function MapSection() {
  const places = getMapPlaces()
  const used = new Set(places.flatMap((place) => place.stories.flatMap((story) => story.categories)))
  return (
    <ReportingMap
      land={landPath}
      width={MAP_WIDTH}
      height={MAP_HEIGHT}
      pins={toPins(places)}
      categories={getCategories().filter(({ slug }) => used.has(slug)).map(({ slug, name }) => ({ slug, name }))}
    />
  )
}
