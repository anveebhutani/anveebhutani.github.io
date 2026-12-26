import type { MapPlace } from './data'

export type Pin = Omit<MapPlace, 'latitude' | 'longitude'> & { x: number; y: number }

export type Cluster = { x: number; y: number; pins: Pin[]; count: number }

/** Merges pins that would sit on top of each other. `gap` is in map units. */
export function clusterPins(pins: Pin[], gap: number): Cluster[] {
  const clusters: Cluster[] = []
  for (const pin of [...pins].sort((a, b) => b.stories.length - a.stories.length || a.id - b.id)) {
    const near = clusters.find((cluster) => Math.hypot(cluster.x - pin.x, cluster.y - pin.y) < gap)
    if (near) near.pins.push(pin)
    else clusters.push({ x: pin.x, y: pin.y, pins: [pin], count: 0 })
  }
  for (const cluster of clusters) cluster.count = new Set(cluster.pins.flatMap((pin) => pin.stories.map((story) => story.id))).size
  return clusters
}
