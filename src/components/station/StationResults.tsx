import { useCallback, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { STATIONS } from '../../story/districts'
import { sectionCount } from '../../game/stations'
import { sfx } from '../../game/audio'
import EchoOrb from '../visuals/EchoOrb'
import PowerGrid from '../visuals/PowerGrid'
import City from '../visuals/city/City'
import Skyline from '../visuals/skyline/Skyline'
import {
  FINALE_BURSTS,
  FINALE_BURST_GAP,
  FINALE_TIMES,
  finaleLanding,
  finaleLaunch,
} from '../visuals/city/shows'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { TOT_URL } from '../ui/TotLink'
import { IconChevron, IconReplay, IconStar } from '../ui/icons'

interface Props {
  /** The player's name, for the congratulations at the end of the game. */
  player: string
  station: (typeof STATIONS)[number]
  /** Lit bulbs per district, this one included. */
  lights: number[]
  stars: number
  starsPossible: number
  onReplay: () => void
  onBack: () => void
}

function rank(total: number, max: number): { title: string; blurb: string } {
  if (total >= max) return { title: 'Perfect score', blurb: 'You earned every star here.' }
  const pct = max > 0 ? total / max : 0
  if (pct >= 0.75) return { title: 'Great job', blurb: 'You know this lesson well.' }
  if (pct >= 0.5) return { title: 'Good work', blurb: 'Replay any part to earn more stars.' }
  return { title: 'District complete', blurb: 'Replay any part to practice and earn more stars.' }
}

const TITLE_OUT = 0.5
const CONTENT = FINALE_TIMES.content
const FINALE = { kind: 'finale' } as const

/** Shown when a district is fully online. After the last district the whole city
    powers up first, and a tap skips straight to the results. */
export default function StationResults({
  player,
  station,
  lights,
  stars,
  starsPossible,
  onReplay,
  onBack,
}: Props) {
  const summary = rank(stars, starsPossible)
  const nextStation = STATIONS.find((s) => s.id === station.id + 1)
  const reduced = useReducedMotion()
  const last = !nextStation
  const [finaleSeen, setFinaleSeen] = useState(false)
  const [started, setStarted] = useState(false)
  const finale = last && !finaleSeen && !reduced
  const begin = useCallback(() => setStarted(true), [])

  useEffect(() => {
    if (!finale || !started) return
    const at = (s: number, fn: () => void) => window.setTimeout(fn, s * 1000)
    const f = FINALE_TIMES
    const timers = [
      at(f.tower, () => {
        sfx.land()
        sfx.lightOn(0)
      }),
      ...STATIONS.slice(0, -1).flatMap((_, d) => [
        at(finaleLaunch(d), () => sfx.rush(f.flight)),
        at(finaleLanding(d), () => {
          sfx.land()
          sfx.lightOn(d + 1)
        }),
      ]),
      at(f.all, () => {
        sfx.land()
        sfx.fanfare()
        sfx.cascade(1.6)
      }),
      ...Array.from({ length: FINALE_BURSTS }, (_, i) =>
        at(f.all + 0.2 + i * FINALE_BURST_GAP, () => sfx.firework()),
      ),
      at(CONTENT + 1, () => setFinaleSeen(true)),
    ]
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [finale, started])

  /** Waits for the show, and stays hidden until it has begun. */
  const after = (name: string, delay: number, seconds: number): CSSProperties =>
    started
      ? { animation: `${name} ${seconds}s ease-out ${delay}s both` }
      : { visibility: 'hidden' }

  return (
    <div
      className="relative flex min-h-full w-full flex-col overflow-hidden"
      onClick={finale ? () => setFinaleSeen(true) : undefined}
    >
      {last ? (
        <City show={FINALE} lights={lights} finished={finaleSeen} still={reduced} onStart={begin} />
      ) : (
        <Skyline lights={lights} />
      )}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,11,26,0.9), rgba(5,11,26,0.7) 55%, rgba(5,11,26,0.35))',
          ...(finale && after('power-rise', CONTENT - 0.2, 0.8)),
        }}
      />
      {finale && started && (
        <>
          <p
            className="pointer-events-none absolute inset-x-0 top-[12vh] z-10 text-center font-display text-5xl font-extrabold uppercase tracking-[0.2em] text-white sm:text-6xl"
            style={{
              textShadow: '0 2px 24px rgba(5,11,26,0.8)',
              animation: `title-arrive 0.9s cubic-bezier(0.2, 0.7, 0.2, 1) ${FINALE_TIMES.all + 0.1}s backwards, title-leave ${TITLE_OUT}s ease-in ${CONTENT - TITLE_OUT}s forwards`,
            }}
          >
            Lumen is back
          </p>
          <p
            className="pointer-events-none absolute inset-x-0 bottom-6 z-10 text-center text-sm text-white/45"
            style={{
              animation: `title-leave ${TITLE_OUT}s ease-in ${CONTENT - TITLE_OUT}s forwards`,
            }}
          >
            Tap anywhere to skip
          </p>
        </>
      )}
      <div
        className="relative z-10 m-auto w-full max-w-4xl px-4 py-6 text-center max-lg:pb-20 sm:px-8"
        style={finale ? after('panel-in', CONTENT, 0.7) : undefined}
      >
        <p className="font-display text-sm font-bold text-glow">
          {last ? 'All six districts online' : 'District online'}
        </p>
        <h2 className="mt-1 text-balance break-words font-display text-4xl font-extrabold text-white sm:text-5xl">
          {last ? `Congratulations${player ? `, ${player}` : ''}!` : station.name}
        </h2>
        {last && (
          <p className="mt-3 text-balance text-xl text-white/90">
            You finished the game and turned every light in Lumen back on.
          </p>
        )}

        <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/15 bg-navy-900 p-5 sm:flex-row sm:text-left">
          <EchoOrb mood="proud" size="5rem" />
          <p className="text-lg text-white/85">“{station.relit}”</p>
        </div>

        <div className="mt-5 rounded-3xl border-2 border-white bg-navy-700 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            <IconStar filled className="h-8 w-8 text-glow" />
            <span className="font-display text-4xl font-extrabold text-white">
              {stars}
              <span className="text-2xl text-white/75"> / {starsPossible}</span>
            </span>
          </div>
          {last ? (
            <p className="mt-1 text-white/80">Your stars in {station.name}</p>
          ) : (
            <>
              <p className="mt-2 font-display text-2xl font-bold text-white">{summary.title}</p>
              <p className="mx-auto mt-1 max-w-lg text-white/80">{summary.blurb}</p>
            </>
          )}
        </div>

        <div className="mt-5">
          <PowerGrid lights={lights} variant="inline" />
        </div>

        {nextStation && sectionCount(nextStation.id) > 0 && (
          <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-navy-900 p-5">
            <p className="text-sm text-glow">Unlocked</p>
            <p className="font-display text-xl font-bold text-white">{nextStation.name}</p>
            <p className="mt-1 text-white/80">{nextStation.blurb}</p>
          </div>
        )}

        {!nextStation && (
          <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-navy-900 p-5">
            <p className="font-display text-2xl font-bold text-white">See how much you learned</p>
            <p className="mt-1 text-white/80">
              The Brain Scan is open on the map. Take it to check what you know now.
            </p>
            <p className="mt-1 text-white/80">
              Tech of Tomorrow made this game. Their free AI course is at{' '}
              <a
                href={TOT_URL}
                target="_blank"
                rel="noopener"
                className="rounded font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
              >
                techoftomorrow.net
              </a>
              .
            </p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button type="button" onClick={onReplay} className="btn btn-ghost gap-2">
            <IconReplay className="h-5 w-5" />{' '}
            {stars >= starsPossible ? 'Play again' : 'Replay for more stars'}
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
