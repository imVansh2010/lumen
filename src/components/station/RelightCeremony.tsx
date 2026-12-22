import { useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties } from 'react'
import { sfx } from '../../game/audio'
import SkyCity from '../visuals/city/SkyCity'
import SkyShow from '../visuals/city/SkyShow'
import type { PowerBand, Shell } from '../visuals/city/power'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { IconChevron, IconStar, IconStations } from '../ui/icons'

interface Props {
  district: string
  /** 0-based position of this district in the city, left to right. */
  districtIndex: number
  /** How much of every district is lit right now (0..1), this one included. */
  levels: number[]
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
  /** Straight after the last part the whole district goes online. */
  districtComplete: boolean
  nextPartTitle?: string
  nextDifficulty?: string
  nextSurge?: boolean
  nextBoss?: boolean
  nextStationName?: string
  onContinue: () => void
  onBack: () => void
}

/* Timeline, in seconds from the moment the screen opens. The city, the bulb, the
   stars and the sounds all read these so they stay in step.

   The new bulb lights up, throws a spark at the district, and the lights spread
   out from where it lands. After the last part a second wave runs through
   the whole district and fireworks go up. */
const T_BULB = 0.6
const T_SPARK = 0.8
const T_HIT = 1.45
const T_STARS = 2.1
const T_STAR_GAP = 0.2
const T_SURGE = 2.7
const T_PANEL_PART = 2.8
const T_PANEL_DISTRICT = 4.4
const T_END_PART = 3.8
const T_END_DISTRICT = 7.2

function shellsFor(district: number): Shell[] {
  const at = T_SURGE + 0.1
  return [
    { district, drift: -0.14, y: 0.36, at, size: 0.17, color: 'blue' },
    { district, drift: 0.15, y: 0.3, at: at + 0.45, size: 0.2, color: 'white' },
    { district, drift: -0.02, y: 0.24, at: at + 0.95, size: 0.23, color: 'red' },
    { district, drift: 0.24, y: 0.4, at: at + 1.4, size: 0.15, color: 'blue' },
  ]
}

function headline(
  lit: number,
  total: number,
  district: string,
  surgeLost: boolean,
  complete: boolean,
) {
  if (surgeLost) return 'Out of time'
  if (complete) return `${district} is back online`
  if (lit === 1) return 'First light is on'
  if (lit === total - 1) return 'One light to go'
  return `${lit} lights on`
}

function nextNote(boss: boolean, surge: boolean): string {
  if (boss)
    return 'Next up is the glitch itself. Mistakes cost lives in this one, so read every word.'
  if (surge) return 'This one is timed. Each right answer puts a few seconds back on the clock.'
  return 'A little harder than the last one.'
}

export default function RelightCeremony({
  district,
  districtIndex,
  levels,
  lit,
  lightCount,
  part,
  starsEarned,
  starsPossible,
  surgeLost = false,
  districtComplete,
  nextPartTitle,
  nextDifficulty,
  nextSurge = false,
  nextBoss = false,
  nextStationName,
  onContinue,
  onBack,
}: Props) {
  const reduced = useReducedMotion()
  // A tap anywhere jumps to the end. Kids replay parts, and nobody should
  // have to sit through the same show twice to get to the button.
  const [skipped, setSkipped] = useState(false)
  const instant = skipped || reduced
  const celebrate = districtComplete && !surgeLost
  const newBulb = part - 1
  const cityRef = useRef<HTMLDivElement>(null)
  const bulbRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    if (instant) return
    const at = (s: number, fn: () => void) => window.setTimeout(fn, s * 1000)
    const timers = [
      at(T_BULB, () => sfx.lightOn(newBulb)),
      at(T_SPARK, () => sfx.rush(T_HIT - T_SPARK)),
      at(T_HIT, () => sfx.land()),
    ]
    for (let i = 0; i < starsEarned; i++) {
      timers.push(at(T_STARS + i * T_STAR_GAP, () => sfx.star(i)))
    }
    if (celebrate) timers.push(at(T_SURGE, () => sfx.fanfare()))
    // Once everything has played, settle into the still version of the screen.
    timers.push(at(celebrate ? T_END_DISTRICT : T_END_PART, () => setSkipped(true)))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [instant, newBulb, starsEarned, celebrate])

  // With reduced motion there is no show, so one sound marks the light coming on.
  useEffect(() => {
    if (reduced) sfx.lightOn(newBulb)
  }, [reduced, newBulb])

  const bands = useMemo<PowerBand[]>(
    () => [
      {
        district: districtIndex,
        lo: newBulb / lightCount,
        hi: (newBulb + 1) / lightCount,
        delay: T_HIT,
        surge: celebrate ? T_SURGE : undefined,
      },
    ],
    [districtIndex, newBulb, lightCount, celebrate],
  )
  const shells = useMemo(
    () => (celebrate ? shellsFor(districtIndex) : undefined),
    [celebrate, districtIndex],
  )

  /** Entrance animation, dropped once the player skips ahead. */
  const enter = (name: string, delay: number, duration = 0.6): CSSProperties =>
    instant ? {} : { animation: `${name} ${duration}s ease-out ${delay}s both` }

  const panelAt = celebrate ? T_PANEL_DISTRICT : T_PANEL_PART

  return (
    <div
      className="relative flex min-h-full w-full flex-col overflow-hidden"
      onClick={() => setSkipped(true)}
    >
      <SkyCity
        levels={levels}
        bands={instant ? undefined : bands}
        focus={districtIndex}
        cityRef={cityRef}
        clearTop="44vh"
      />
      {/* keeps the header readable over the sky */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,11,26,0.92), rgba(5,11,26,0.55) 60%, transparent)',
        }}
      />
      {!instant && (
        <SkyShow
          city={cityRef}
          length={celebrate ? T_END_DISTRICT : T_END_PART}
          spark={{ from: bulbRef, district: districtIndex, at: T_SPARK, hit: T_HIT }}
          shells={shells}
        />
      )}

      <div className="relative z-10 flex flex-1 flex-col items-center px-4 pb-6 pt-[7vh] text-center">
        <p className="text-sm font-medium text-glow/80" style={enter('rise-in', 0.1)}>
          {district}, part {part} of {lightCount}
        </p>
        <h2
          className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl"
          style={{
            ...enter('rise-in', 0.2),
          }}
        >
          {headline(lit, lightCount, district, surgeLost, celebrate)}
        </h2>
        {surgeLost && (
          <p className="mt-2 max-w-md text-danger-400" style={enter('rise-in', 0.3)}>
            The light still comes on. Replay this part later to win back the stars.
          </p>
        )}

        {/* the district's bulbs, with the new one igniting */}
        <div
          className="mt-6 flex items-center gap-4"
          aria-label={`${lit} of ${lightCount} lights on`}
        >
          {Array.from({ length: lightCount }, (_, i) => {
            const on = i < lit || i === newBulb
            const fresh = i === newBulb && !instant
            return (
              <span
                key={i}
                ref={i === newBulb ? bulbRef : undefined}
                className="relative grid h-8 w-8 place-items-center rounded-full bg-[#12264C]"
              >
                {on && (
                  <span
                    className="absolute inset-0 rounded-full bg-glow"
                    style={{
                      boxShadow: '0 0 18px 4px rgba(156,200,255,0.8)',
                      ...(fresh && {
                        animation: `power-rise 0.25s ease-out ${T_BULB}s both, bulb-pulse 0.7s ease-out ${T_BULB}s`,
                      }),
                    }}
                  />
                )}
                {fresh && (
                  <span
                    className="absolute inset-0 rounded-full border-2 border-white opacity-0"
                    style={{ animation: `ring-out 0.9s ease-out ${T_BULB}s` }}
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
                    ? enter('star-pop', T_STARS + i * T_STAR_GAP, 0.5)
                    : enter('rise-in', T_STARS, 0.4)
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

        <div className="flex-1" />

        {/* what's next, sliding up once the show is over */}
        <div
          className="mt-8 w-full max-w-3xl rounded-3xl border-2 border-white/20 bg-navy-950/85 p-4 backdrop-blur-sm sm:p-5"
          style={enter('panel-in', panelAt, 0.5)}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:text-left">
            <div className="min-w-0 flex-1">
              {celebrate ? (
                <>
                  <p className="text-sm text-glow">
                    {nextStationName ? 'Unlocked' : 'Every part done'}
                  </p>
                  <p className="font-display text-xl font-bold text-white">
                    {nextStationName ? `${nextStationName} is open` : 'That was the last one'}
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
            <div className="flex shrink-0 flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onContinue}
                className="btn btn-primary gap-2 px-7 py-3.5 text-lg"
              >
                {districtComplete
                  ? 'See your results'
                  : nextBoss
                    ? 'Face the glitch'
                    : 'Keep going'}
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
