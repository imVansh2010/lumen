import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

/** Sharp enough on any screen without paying for a phone's 3x pixels. */
const MAX_DPR = 2

export interface CanvasShow {
  /** Seconds after which nothing moves any more. The last frame stays up. */
  length: number
  /** Called before the first frame and after every resize, for measuring. */
  layout?: (canvas: HTMLCanvasElement) => void
  /** Draws the moment `t`, in seconds. It gets a cleared canvas in CSS pixels
      and must not rely on earlier frames, so a dropped frame never shows. */
  draw: (ctx: CanvasRenderingContext2D, t: number, w: number, h: number) => void
}

/** Plays `show` once on a canvas, from the moment the canvas mounts. */
export function useCanvasLoop(ref: RefObject<HTMLCanvasElement>, show: CanvasShow) {
  const latest = useRef(show)
  useEffect(() => {
    latest.current = show
  })

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let raf = 0
    let w = 0
    let h = 0
    const start = performance.now()

    const paint = () => {
      const { draw, length } = latest.current
      const t = (performance.now() - start) / 1000
      const scale = w > 0 ? canvas.width / w : 1
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      ctx.globalAlpha = 1
      ctx.globalCompositeOperation = 'source-over'
      ctx.clearRect(0, 0, w, h)
      draw(ctx, Math.min(t, length), w, h)
      raf = t < length ? requestAnimationFrame(paint) : 0
    }

    const observer = new ResizeObserver(() => {
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      latest.current.layout?.(canvas)
      cancelAnimationFrame(raf)
      paint()
    })
    observer.observe(canvas)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [ref])
}
