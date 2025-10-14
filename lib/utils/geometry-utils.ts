import type { Point, Bounds } from "../types"

export function getBoundsFromQuad(quad: Point[]): Bounds {
  if (quad.length === 0) {
    return { x: 0, y: 0, width: 0, height: 0 }
  }

  const xs = quad.map((p) => p.x)
  const ys = quad.map((p) => p.y)

  const minX = Math.min(...xs)
  const maxX = Math.max(...xs)
  const minY = Math.min(...ys)
  const maxY = Math.max(...ys)

  return {
    x: minX,
    y: maxY,
    width: maxX - minX,
    height: maxY - minY,
  }
}
