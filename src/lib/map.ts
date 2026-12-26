import { geoNaturalEarth1, geoPath } from 'd3-geo'
import { feature } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import land from 'world-atlas/land-110m.json'
import type { Pin } from './cluster'
import type { MapPlace } from './data'

export const MAP_WIDTH = 1000
export const MAP_HEIGHT = 470

// Fitted to the inhabited latitudes: Antarctica would only take space away from the pins.
const projection = geoNaturalEarth1().fitExtent(
  [[4, 4], [MAP_WIDTH - 4, MAP_HEIGHT - 4]],
  { type: 'MultiPoint', coordinates: [[-180, 0], [180, 0], [0, 80], [0, -56]] },
)

const topology = land as unknown as Topology<{ land: GeometryCollection }>
export const landPath = geoPath(projection).digits(1)(feature(topology, topology.objects.land)) || ''

export const toPins = (places: MapPlace[]): Pin[] =>
  places.map(({ id, name, stories, latitude, longitude }) => {
    const [x, y] = projection([longitude, latitude]) || [0, 0]
    return { id, name, stories, x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }
  })
