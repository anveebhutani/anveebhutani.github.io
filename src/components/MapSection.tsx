import { getCategories, getMapPlaces } from '@/lib/data'
import { landPath, MAP_HEIGHT, MAP_WIDTH, toPins } from '@/lib/map'
import { ReportingMap } from './ReportingMap'

export async function MapSection() {
  const [places, categories] = await Promise.all([getMapPlaces(), getCategories()])
  if (!places.length) return null
  const used = new Set(places.flatMap((place) => place.stories.flatMap((story) => story.categories)))
  return (
    <ReportingMap
      land={landPath}
      width={MAP_WIDTH}
      height={MAP_HEIGHT}
      pins={toPins(places)}
      categories={categories.filter(({ id }) => used.has(id)).map(({ id, name }) => ({ id, name }))}
    />
  )
}
