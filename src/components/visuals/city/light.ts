/* Small helpers for drawing light on a canvas. */

export const clamp01 = (n: number) => Math.max(0, Math.min(1, n))

/** A soft round light, drawn once and stamped many times. `rgb` is "r,g,b". */
export function glowSprite(rgb: string): HTMLCanvasElement {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const g = ctx.createRadialGradient(c, c, 0, c, c, c)
    g.addColorStop(0, `rgba(${rgb},1)`)
    g.addColorStop(0.18, `rgba(${rgb},0.55)`)
    g.addColorStop(0.45, `rgba(${rgb},0.16)`)
    g.addColorStop(1, `rgba(${rgb},0)`)
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  return canvas
}

export function drawGlow(
  ctx: CanvasRenderingContext2D,
  sprite: HTMLCanvasElement,
  x: number,
  y: number,
  radius: number,
  alpha: number,
) {
  if (alpha <= 0.004 || radius <= 0) return
  ctx.globalAlpha = Math.min(1, alpha)
  ctx.drawImage(sprite, x - radius, y - radius, radius * 2, radius * 2)
}
