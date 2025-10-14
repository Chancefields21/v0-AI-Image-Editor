import type { Point, Bounds } from "../types"

export function getBase64FromImage(image: HTMLImageElement): string {
  const canvas = document.createElement("canvas")
  canvas.width = image.naturalWidth
  canvas.height = image.naturalHeight
  const ctx = canvas.getContext("2d")!
  ctx.drawImage(image, 0, 0)
  return canvas.toDataURL("image/png")
}

export function createMaskFromPolygon(width: number, height: number, polygon: Point[]): string {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!

  ctx.fillStyle = "black"
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = "white"
  ctx.beginPath()
  ctx.moveTo(polygon[0].x, polygon[0].y)
  for (let i = 1; i < polygon.length; i++) {
    ctx.lineTo(polygon[i].x, polygon[i].y)
  }
  ctx.closePath()
  ctx.fill()

  return canvas.toDataURL("image/png")
}

export function createMaskFromBounds(width: number, height: number, bounds: Bounds): string {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext("2d")!

  ctx.fillStyle = "black"
  ctx.fillRect(0, 0, width, height)

  ctx.fillStyle = "white"
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)

  return canvas.toDataURL("image/png")
}

export async function imageFromBase64(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = dataUrl
  })
}
