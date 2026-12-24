import { useEffect, useState } from 'react'
import { openCity } from './load'

/** Pixels. */
const WIDTH = 360
const HEIGHT = 400

/** Every picture taken so far, by district and lights, so the map has them at once next time. */
const album = new Map<string, string>()
/** The last one of each district, until a new one is ready. */
const latest: string[] = []

/** A picture of every district with its lights as they are now, left to right. New ones
    arrive one by one, and never in browsers that can't draw them. */
export function usePortraits(lights: number[]): (string | undefined)[] {
  const [, refresh] = useState(0)
  const wanted = lights.join()

  useEffect(() => {
    const counts = wanted.split(',').map(Number)
    const missing = counts.flatMap((lit, d) => (album.has(`${d}-${lit}`) ? [] : [d]))
    if (missing.length === 0) return
    let frame = 0
    let gone = false
    openCity()
      .then((city) => {
        // One per frame, so the screen keeps moving meanwhile.
        const next = () => {
          const d = missing.shift()!
          try {
            latest[d] = city.portrait(d, counts, WIDTH, HEIGHT)
          } catch {
            return
          }
          album.set(`${d}-${counts[d]}`, latest[d])
          refresh((n) => n + 1)
          if (missing.length > 0) frame = requestAnimationFrame(next)
        }
        if (!gone) frame = requestAnimationFrame(next)
      })
      .catch(() => undefined)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
    }
  }, [wanted])

  return lights.map((lit, d) => album.get(`${d}-${lit}`) ?? latest[d])
}
