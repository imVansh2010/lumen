import { useEffect, useRef, useState } from 'react'
import { STATIONS } from '../../story/districts'
import { sectionCount } from '../../game/stations'
import { sfx } from '../../game/audio'
import EchoOrb from '../visuals/EchoOrb'
import PowerGrid from '../visuals/PowerGrid'
import SkyCity from '../visuals/city/SkyCity'
import SkyShow from '../visuals/city/SkyShow'
import { sweepTime, type PowerBand, type Shell, type Sweep } from '../visuals/city/power'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { IconChevron, IconReplay, IconStar } from '../ui/icons'

interface Props {
  station: (typeof STATIONS)[number]
  /** Lit bulbs per district, this one included. */
  lights: number[]
  /** How much of each district is lit (0..1), for the skyline. */
  levels: number[]
  stars: number
  starsPossible: number
  onReplay: () => void
  onBack: () => void
}

function rank(total: number, max: number): { title: string; blurb: string } {
  const pct = max > 0 ? total / max : 0
  if (pct >= 0.92)
    return { title: 'Flawless', blurb: 'No slips at all. Bolt wants to know how you did that.' }
  if (pct >= 0.72)
    return { title: 'Strong run', blurb: 'A couple of slips, and you fixed every one.' }
  if (pct >= 0.5)
    return { title: 'Got there', blurb: 'You finished it. Replay a part to win back stars.' }
  return { title: 'Rough one', blurb: 'The lights are on anyway. Run it again for a better score.' }
}

/* The finale, in seconds. The whole city sinks low, then one light crosses it
   from left to right and every district comes up as it passes. When it
   reaches the Relay Tower a second wave runs back through the city, the title
   appears and fireworks go up. The results wait until the sky is clear. */
const SWEEP: Sweep = { at: 1, hit: 3.6 }
const T_TITLE = SWEEP.hit + 0.15
const T_CONTENT = 8.4
const T_END = T_CONTENT + 0.9
const TITLE_OUT = 0.5

const COUNT = STATIONS.length
const FINALE_LEVELS = STATIONS.map(() => 1)
const FINALE_BANDS: PowerBand[] = STATIONS.map((_, i) => {
  const delay = sweepTime(SWEEP, i / COUNT)
  return {
    district: i,
    lo: 0,
    hi: 1,
    delay,
    sweep: sweepTime(SWEEP, (i + 1) / COUNT) - delay,
    surge: SWEEP.hit + 0.1 + (COUNT - 1 - i) * 0.13,
    dimFirst: true,
  }
})
const FINALE_SHELLS: Shell[] = [
  { district: 5, drift: -0.02, y: 0.36, at: 3.9, size: 0.2, color: 'white' },
  { district: 0, drift: 0.03, y: 0.38, at: 4.2, size: 0.18, color: 'blue' },
  { district: 3, drift: 0.05, y: 0.42, at: 4.55, size: 0.17, color: 'red' },
  { district: 1, drift: 0.02, y: 0.4, at: 4.95, size: 0.21, color: 'white' },
  { district: 4, drift: 0.02, y: 0.38, at: 5.3, size: 0.21, color: 'blue' },
  { district: 2, drift: -0.02, y: 0.43, at: 5.6, size: 0.18, color: 'blue' },
  { district: 0, drift: 0.08, y: 0.34, at: 5.75, size: 0.23, color: 'red' },
  { district: 5, drift: -0.08, y: 0.34, at: 5.75, size: 0.23, color: 'white' },
]

/** Shown when a district is fully online. After the last district the whole city
    powers up first, and a tap skips straight to the results. */
export default function StationResults({
  station,
  lights,
  levels,
  stars,
  starsPossible,
  onReplay,
  onBack,
}: Props) {
  const summary = rank(stars, starsPossible)
  const nextStation = STATIONS.find((s) => s.id === station.id + 1)
  const reduced = useReducedMotion()
  const [finaleSeen, setFinaleSeen] = useState(false)
  const finale = !nextStation && !finaleSeen && !reduced
  const cityRef = useRef<HTMLDivElement>(null)

  // The finale's sounds, one note per landmark as the light passes it.
  useEffect(() => {
    if (!finale) return
    const at = (s: number, fn: () => void) => window.setTimeout(fn, s * 1000)
    const timers = [
      at(SWEEP.at, () => sfx.rush(SWEEP.hit - SWEEP.at)),
      ...STATIONS.map((_, i) => at(sweepTime(SWEEP, (i + 0.5) / COUNT), () => sfx.lightOn(i))),
      at(SWEEP.hit, () => sfx.land()),
      at(T_TITLE, () => sfx.fanfare()),
      at(T_END, () => setFinaleSeen(true)),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [finale])

  return (
    <div
      className="relative flex min-h-full w-full flex-col overflow-hidden"
      onClick={finale ? () => setFinaleSeen(true) : undefined}
    >
      <SkyCity
        levels={finale ? FINALE_LEVELS : levels}
        bands={finale ? FINALE_BANDS : undefined}
        cityRef={cityRef}
        clearTop="50vh"
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,11,26,0.9), rgba(5,11,26,0.7) 55%, rgba(5,11,26,0.35))',
          ...(finale ? { animation: `power-rise 0.8s ease-out ${T_CONTENT - 0.2}s both` } : null),
        }}
      />
      {finale && (
        <>
          <SkyShow city={cityRef} length={T_END} sweep={SWEEP} shells={FINALE_SHELLS} />
          <p
            className="pointer-events-none absolute inset-x-0 top-[12vh] z-10 text-center font-display text-5xl font-extrabold uppercase tracking-[0.2em] text-white sm:text-6xl"
            style={{
              textShadow: '0 0 40px rgba(156,200,255,0.8)',
              animation: `title-arrive 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) ${T_TITLE}s backwards, title-leave ${TITLE_OUT}s ease-in ${T_CONTENT - TITLE_OUT}s forwards`,
            }}
          >
            Lumen is back
          </p>
          <p
            className="pointer-events-none absolute inset-x-0 bottom-6 z-10 text-center text-sm text-white/45"
            style={{
              animation: `title-leave ${TITLE_OUT}s ease-in ${T_CONTENT - TITLE_OUT}s forwards`,
            }}
          >
            Tap anywhere to skip
          </p>
        </>
      )}
      <div
        className="relative z-10 m-auto w-full max-w-4xl px-4 py-6 text-center sm:px-8"
        style={finale ? { animation: `panel-in 0.7s ease-out ${T_CONTENT}s both` } : undefined}
      >
        <p className="font-display text-sm font-bold text-glow">District online</p>
        <h2 className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
          {station.name}
        </h2>

        <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 bg-navy-900/70 p-5 sm:flex-row sm:text-left">
          <EchoOrb mood="proud" size="5rem" />
          <p className="text-lg text-white/85">“{station.relit}”</p>
        </div>

        <div className="mt-5 rounded-3xl border-2 border-white bg-white/10 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <IconStar filled className="h-8 w-8 text-glow" />
            <span className="font-display text-4xl font-extrabold text-white">
              {stars}
              <span className="text-2xl text-white/60"> / {starsPossible}</span>
            </span>
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">{summary.title}</p>
          <p className="mx-auto mt-1 max-w-lg text-white/80">{summary.blurb}</p>
        </div>

        <div className="mt-5">
          <PowerGrid lights={lights} variant="inline" />
        </div>

        {nextStation && sectionCount(nextStation.id) > 0 && (
          <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
            <p className="text-sm text-glow/80">Unlocked</p>
            <p className="font-display text-xl font-bold text-white">{nextStation.name}</p>
            <p className="mt-1 text-white/80">{nextStation.blurb}</p>
          </div>
        )}

        {!nextStation && (
          <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
            <p className="text-sm text-glow/80">Every district online</p>
            <p className="font-display text-2xl font-bold text-white">Lumen is back.</p>
            <p className="mx-auto mt-1 max-w-lg text-white/80">
              Head back to the map. The final Brain Scan is open, so you can see how much you picked
              up since the start.
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onReplay} className="btn btn-ghost gap-2">
            <IconReplay className="h-5 w-5" /> Replay for more stars
          </button>
          <button
            type="button"
            onClick={onBack}
            className="btn btn-primary gap-2 px-7 py-4 text-xl"
          >
            Map <IconChevron className="h-5 w-5" />
          </button>
        </div>
      </div>
    </div>
  )
}
