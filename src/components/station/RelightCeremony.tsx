import { useCallback, useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { sfx } from '../../game/audio'
import City from '../visuals/city/City'
import { LAMP_OFF, LAMP_ON } from '../visuals/PowerGrid'
import { AREA_TIMES, DISTRICT_TIMES, T_HIT, type Show } from '../visuals/city/shows'
import { useWide } from '../../hooks/useWide'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { IconChevron, IconStar, IconStations } from '../ui/icons'

interface Props {
  district: string
  /** Headlines for the places that parts 1, 2 and 3 bring back. */
  places: string[]
  /** 0-based position of this district in the city, left to right. */
  districtIndex: number
  /** Lit bulbs per district, the new one included. */
  lights: number[]
  /** Lights on in this district now (1 … lightCount). */
  lit: number
  /** Bulbs this district has (one per part). */
  lightCount: number
  /** Which part just finished, 1-based. */
  part: number
  starsEarned: number
  starsPossible: number
  /** The surge clock hit zero before the part was finished. */
  surgeLost?: boolean
  nextPartTitle?: string
  nextDifficulty?: string
  nextSurge?: boolean
  nextBoss?: boolean
  nextStationName?: string
  onContinue: () => void
  onBack: () => void
}

function nextNote(boss: boolean, surge: boolean): string {
  if (boss) return 'Face the glitch. Every mistake costs a life.'
  if (surge) return 'This part is timed. Every right answer adds a few seconds.'
  return 'This part is a little harder.'
}

const T_STAR_GAP = 0.2
/** With the text on the left, the district stands this far right of the middle. */
const ASIDE = 0.19

export default function RelightCeremony({
  district,
  places,
  districtIndex,
  lights,
  lit,
  lightCount,
  part,
  starsEarned,
  starsPossible,
  surgeLost = false,
  nextPartTitle,
  nextDifficulty,
  nextSurge = false,
  nextBoss = false,
  nextStationName,
  onContinue,
  onBack,
}: Props) {
  const reduced = useReducedMotion()
  const wide = useWide()
  // A tap anywhere jumps to the end. Kids replay parts, and nobody should
  // have to sit through the same show twice to get to the button.
  const [finished, setFinished] = useState(false)
  const [started, setStarted] = useState(false)
  const instant = finished || reduced
  // The last part brings back the whole district.
  const whole = part === lightCount
  const newBulb = part - 1
  const times = whole ? DISTRICT_TIMES : AREA_TIMES
  const hit = whole ? DISTRICT_TIMES.hit : T_HIT
  const [show] = useState<Show>(() =>
    whole
      ? { kind: 'district', district: districtIndex }
      : { kind: 'area', district: districtIndex, area: newBulb },
  )
  const begin = useCallback(() => setStarted(true), [])

  useEffect(() => {
    if (!started || instant) return
    const at = (s: number, fn: () => void) => window.setTimeout(fn, s * 1000)
    const rush = whole ? DISTRICT_TIMES.charge : T_HIT - 0.85
    const timers = [
      at(rush, () => sfx.rush(hit - rush)),
      at(hit, () => {
        sfx.land()
        sfx.lightOn(newBulb)
        sfx.cascade(whole ? 1.3 : 1.7, newBulb)
      }),
      at(times.end, () => setFinished(true)),
    ]
    for (let i = 0; i < starsEarned; i++)
      timers.push(at(times.stars + i * T_STAR_GAP, () => sfx.star(i)))
    if (whole) {
      timers.push(at(times.text, () => sfx.fanfare()))
      for (let i = 0; i < 8; i++) timers.push(at(hit + 1.5 + i * 0.42, () => sfx.firework()))
    }
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [started, instant, whole, hit, times, newBulb, starsEarned])

  // With reduced motion there is no show, so one sound marks the light coming on.
  useEffect(() => {
    if (reduced) sfx.lightOn(newBulb)
  }, [reduced, newBulb])

  /** Entrance animation, dropped once the player skips ahead. Nothing shows up
      before the city does. */
  const enter = (name: string, delay: number, duration = 0.6): CSSProperties =>
    instant
      ? {}
      : started
        ? { animation: `${name} ${duration}s ease-out ${delay}s both` }
        : { visibility: 'hidden' }

  const headline = surgeLost
    ? 'Out of time'
    : whole
      ? `${district} is back online`
      : places[newBulb]

  return (
    <div
      className="relative flex min-h-full w-full flex-col overflow-hidden"
      onClick={() => setFinished(true)}
    >
      <City
        show={show}
        lights={lights}
        finished={finished}
        still={reduced}
        aside={wide ? ASIDE : 0}
        onStart={begin}
      />
      {/* keeps the text readable, on the left or on a tall screen at the top */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-navy-950/85 via-transparent to-transparent lg:bg-gradient-to-r lg:from-navy-950/90 lg:via-navy-950/40 lg:via-35% lg:to-55%"
        style={enter('power-rise', times.text - 0.5, 0.8)}
      />
      <div className="relative z-10 flex flex-1 flex-col items-center px-4 pb-6 pt-[6vh] text-center lg:w-[42%] lg:items-start lg:justify-center lg:py-10 lg:pl-[5vw] lg:pr-0 lg:text-left">
        <p className="text-sm font-medium text-glow/80" style={enter('rise-in', 0.1)}>
          {district}, part {part} of {lightCount}
        </p>
        <h2
          className="mt-2 text-balance font-display text-4xl font-extrabold text-white sm:text-5xl"
          style={enter('title-arrive', times.text, 0.7)}
        >
          {headline}
        </h2>
        {surgeLost && (
          <p className="mt-2 max-w-md text-danger-400" style={enter('rise-in', times.text + 0.2)}>
            The light still comes on. Replay this part later to win back the stars.
          </p>
        )}

        {/* the district's bulbs, with the new one igniting */}
        <div
          className="mt-6 flex items-center gap-3"
          aria-label={`${lit} of ${lightCount} lights on`}
        >
          {Array.from({ length: lightCount }, (_, i) => {
            const on = i < lit && (i !== newBulb || started || instant)
            const fresh = i === newBulb && !instant && started
            return (
              <span
                key={i}
                className="relative h-5 w-5 rounded-full"
                style={{
                  background: LAMP_OFF,
                  boxShadow: 'inset 0 0 0 1px rgba(156,200,255,0.35)',
                }}
              >
                {on && (
                  <span
                    className="absolute inset-0 rounded-full"
                    style={{
                      background: LAMP_ON,
                      ...(fresh && {
                        animation: `power-rise 0.25s ease-out ${hit}s both, bulb-pulse 0.7s ease-out ${hit}s`,
                      }),
                    }}
                  />
                )}
                {fresh && (
                  <span
                    className="absolute inset-0 rounded-full border border-danger-400 opacity-0"
                    style={{ animation: `ring-out 0.9s ease-out ${hit}s` }}
                  />
                )}
              </span>
            )
          })}
        </div>

        <div
          className="mt-5 flex items-center gap-2"
          aria-label={`${starsEarned} of ${starsPossible} stars`}
        >
          {Array.from({ length: starsPossible }, (_, i) => {
            const earned = i < starsEarned
            return (
              <span
                key={i}
                style={
                  earned
                    ? enter('star-pop', times.stars + i * T_STAR_GAP, 0.5)
                    : enter('rise-in', times.stars, 0.4)
                }
              >
                <IconStar
                  filled={earned}
                  className={`h-9 w-9 ${earned ? 'text-glow' : 'text-white/20'}`}
                />
              </span>
            )
          })}
        </div>

        <div className="flex-1 lg:hidden" />

        {/* what's next, sliding up once the show is over */}
        <div
          className="mt-8 w-full max-w-xl rounded-3xl border-2 border-white/20 bg-navy-950/90 p-4 sm:p-5"
          style={enter('panel-in', times.panel, 0.5)}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col gap-4">
            <div>
              {whole ? (
                <>
                  <p className="text-sm text-glow">
                    {nextStationName ? 'Unlocked' : 'Every part done'}
                  </p>
                  <p className="font-display text-xl font-bold text-white">
                    {nextStationName ? `${nextStationName} is open` : 'You finished every district'}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm text-danger-400">
                    Up next ({nextDifficulty?.toLowerCase()})
                  </p>
                  <p className="font-display text-xl font-bold text-white">{nextPartTitle}</p>
                  <p className="text-white/75">{nextNote(nextBoss, nextSurge)}</p>
                </>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <button
                type="button"
                onClick={onContinue}
                className="btn btn-primary gap-2 px-7 py-3.5 text-lg"
              >
                {whole ? 'See your results' : nextBoss ? 'Face the glitch' : 'Keep going'}
                <IconChevron className="h-5 w-5" />
              </button>
              <button type="button" onClick={onBack} className="btn btn-ghost gap-2">
                <IconStations className="h-5 w-5" /> Map
              </button>
            </div>
          </div>
        </div>
        {/* stays in place when the show ends, so the panel above doesn't move */}
        <p
          className={`mt-3 text-sm text-white/45 transition-opacity duration-300 ${instant ? 'opacity-0' : ''}`}
          aria-hidden={instant}
        >
          Tap anywhere to skip
        </p>
      </div>
    </div>
  )
}
