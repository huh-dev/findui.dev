import { stillSvg, type Character } from '@/lib/characters'

export type Point = { x: number; y: number }

const GRID = 48

function cross(o: Point, a: Point, b: Point) {
  return (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x)
}

function halfHull(points: readonly Point[]) {
  const hull: Point[] = []
  for (const p of points) {
    for (let a = hull.at(-2), b = hull.at(-1); a && b && cross(a, b, p) <= 0; a = hull.at(-2), b = hull.at(-1)) hull.pop()
    hull.push(p)
  }
  return hull.slice(0, -1)
}

export function convexHull(points: readonly Point[]) {
  const sorted = points.toSorted((a, b) => a.x - b.x || a.y - b.y)
  return [...halfHull(sorted), ...halfHull(sorted.toReversed())]
}

/** The convex outline of what a character really draws, from -0.5 to 0.5 around the middle, so characters touch where they look like they touch. */
export async function outlineOf(character: Character): Promise<Point[]> {
  const image = new Image()
  image.src = `data:image/svg+xml,${encodeURIComponent(stillSvg(character))}`
  await image.decode()
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = GRID
  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) throw new Error('Canvas 2D is not available')
  context.drawImage(image, 0, 0, GRID, GRID)
  const { data } = context.getImageData(0, 0, GRID, GRID)
  const filled: Point[] = []
  for (let x = 0; x < GRID; x++)
    for (let y = 0; y < GRID; y++)
      if ((data[(y * GRID + x) * 4 + 3] ?? 0) > 120) filled.push({ x: (x + 0.5) / GRID - 0.5, y: (y + 0.5) / GRID - 0.5 })
  return convexHull(filled)
}
