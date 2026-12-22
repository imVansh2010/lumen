import { useEffect, useRef, useState } from 'react'
import Skyline from '../skyline/Skyline'
import { openCity } from './load'
import { DISTRICT_TIMES, FINALE_TIMES, NO_POWER, T_HIT, finaleLanding, type Show } from './shows'
import type { Visit } from './stage'

/* The 3D city, for every light-up. Browsers that can't draw it get the skyline, with the
   same lights coming on at the same time. */

/** What was lit before a show, and when a district changes. */
function flatShow(show: Show, lights: number[]) {
  if (show.kind === 'finale') {
    // The Relay Tower is the last one in the row and the first one to light up.
    const relay = lights.length - 1
    return {
      before: NO_POWER,
      at: (d: number) => (d === relay ? FINALE_TIMES.tower : finaleLanding(d)),
    }
  }
  const hit = show.kind === 'area' ? T_HIT : DISTRICT_TIMES.hit
  return {
    before: lights.map((n, d) => (d === show.district ? n - 1 : n)),
    at: () => hit,
  }
}

interface Props {
  show: Show
  /** Lit areas per district, left to right. Counts the one the show brings back. */
  lights: number[]
  /** Jump to the end of the show. */
  finished?: boolean
  /** Reduced motion: only draw how it ends. */
  still?: boolean
  /** Share of the width the picture moves to the right, for text on the left. */
  aside?: number
  /** The first frame is up. The show's clock starts here. */
  onStart?: () => void
}

export default function City({
  show,
  lights,
  finished = false,
  still = false,
  aside = 0,
  onStart,
}: Props) {
  const box = useRef<HTMLDivElement>(null)
  const visit = useRef<Visit | null>(null)
  const begin = useRef(onStart)
  const [state, setState] = useState<'waiting' | 'on' | 'flat'>('waiting')
  // Plays again when it is really another scene, and not on every render.
  const scene = JSON.stringify({ show, lights, still, aside })

  useEffect(() => {
    let gone = false
    const flat = () => {
      if (gone) return
      setState('flat')
      begin.current?.()
    }
    openCity()
      .then((city) => {
        if (gone || !box.current) return
        visit.current = city.play(box.current, JSON.parse(scene), flat)
        setState('on')
        begin.current?.()
      })
      .catch(flat)
    return () => {
      gone = true
      visit.current?.leave()
      visit.current = null
    }
  }, [scene])

  useEffect(() => {
    if (finished) visit.current?.finish()
  }, [finished, state])

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#070F20]" aria-hidden>
      {state === 'flat' ? (
        <Skyline lights={lights} {...flatShow(show, lights)} still={still || finished} />
      ) : (
        <div
          ref={box}
          className="absolute inset-0 transition-opacity duration-500"
          style={{ opacity: state === 'on' ? 1 : 0 }}
        />
      )}
    </div>
  )
}
