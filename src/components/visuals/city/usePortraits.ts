import { useEffect, useState } from 'react'
import { openCity } from './load'

/** A picture of every district with its lights as they are now, left to right. They
    arrive one by one, and never in browsers that can't draw them. */
export function usePortraits(lights: number[], width: number, height: number): string[] {
  const [pictures, setPictures] = useState<string[]>([])
  const wanted = lights.join()

  useEffect(() => {
    let frame = 0
    let gone = false
    openCity()
      .then((city) => {
        const counts = wanted.split(',').map(Number)
        const done: string[] = []
        // One per frame, so the screen keeps moving meanwhile.
        const next = () => {
          try {
            done.push(city.portrait(done.length, counts, width, height))
          } catch {
            return
          }
          setPictures([...done])
          if (done.length < counts.length) frame = requestAnimationFrame(next)
        }
        if (!gone) frame = requestAnimationFrame(next)
      })
      .catch(() => undefined)
    return () => {
      gone = true
      cancelAnimationFrame(frame)
    }
  }, [wanted, width, height])

  return pictures
}
