import { useEffect, useState } from 'react'
import { openCity } from './load'

/** Pixels. */
const WIDTH = 360
const HEIGHT = 400

/** Every picture taken so far, by district and lights, so the map has them at once next time. */
const album = new Map<string, string>()
/** The last one of each district, until a new one is ready. */
const latest: string[] = []

/** Takes the pictures that aren't in the album yet, and calls `onEach` after every one.
    Returns a way to stop. */
export function takePortraits(counts: number[], onEach?: () => void): () => void {
  const missing = counts.flatMap((lit, d) => (album.has(`${d}-${lit}`) ? [] : [d]))
  let frame = 0
  let gone = missing.length === 0
  if (!gone) {
    openCity()
      .then((city) => {
        // One per frame, so the screen keeps moving meanwhile.
        const next = () => {
          const d = missing.shift()!
          const key = `${d}-${counts[d]}`
          if (!album.has(key)) {
            try {
              latest[d] = city.portrait(d, counts, WIDTH, HEIGHT)
            } catch {
              return
            }
            album.set(key, latest[d])
          }
          onEach?.()
          if (missing.length > 0) frame = requestAnimationFrame(next)
        }
        if (!gone) frame = requestAnimationFrame(next)
      })
      .catch(() => undefined)
  }
  return () => {
    gone = true
    cancelAnimationFrame(frame)
  }
}

/** A picture of every district with its lights as they are now, left to right. New ones
    arrive one by one, and never in browsers that can't draw them. */
export function usePortraits(lights: number[]): (string | undefined)[] {
  const [, refresh] = useState(0)
  const wanted = lights.join()

  useEffect(() => {
    return takePortraits(wanted.split(',').map(Number), () => refresh((n) => n + 1))
  }, [wanted])

  return lights.map((lit, d) => album.get(`${d}-${lit}`) ?? latest[d])
}
