import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { sfx } from '../game/audio'
import SkyCity, { type PowerBand } from './visuals/SkyCity'
import { IconChevron, IconSparkle, IconStar, IconStations } from './ui/icons'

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

/* Timeline, in seconds from the moment the screen opens. The skyline, the
   bulb, the stars and the sounds all read these so they stay in step. */
const T_POWER = 0.8 // windows start climbing the towers
const T_BULB = 1.1 // the new bulb on the panel ignites
const T_STARS = 1.8 // first star drops in
const T_STAR_GAP = 0.2
const T_FIREWORKS = T_POWER + 1.5
const T_PANEL_PART = 2.2
const T_PANEL_DISTRICT = 3.4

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
  // A tap anywhere jumps to the end. Kids replay parts, and nobody should
  // have to sit through the same show twice to get to the button.
  const [instant, setInstant] = useState(false)
  const celebrate = districtComplete && !surgeLost
  const newBulb = part - 1

  useEffect(() => {
    if (instant) return
    const at = (s: number, fn: () => void) => window.setTimeout(fn, s * 1000)
    const timers = [at(T_BULB, () => sfx.lightOn(newBulb))]
    for (let i = 0; i < starsEarned; i++) {
      timers.push(at(T_STARS + i * T_STAR_GAP, () => sfx.star(i)))
    }
    if (celebrate) timers.push(at(T_FIREWORKS, () => sfx.fanfare()))
    // Once everything has played, settle into the still version of the screen.
    timers.push(at(celebrate ? T_FIREWORKS + 4 : T_PANEL_PART + 0.8, () => setInstant(true)))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [instant, newBulb, starsEarned, celebrate])

  const band: PowerBand = {
    district: districtIndex,
    // A finished district re-lights from the ground up; a single part lights
    // its own slice of windows.
    lo: celebrate ? 0 : newBulb / lightCount,
    hi: celebrate ? 1 : (newBulb + 1) / lightCount,
    delay: T_POWER,
    beam: true,
    fireworks: celebrate,
  }

  /** Entrance animation, dropped once the player skips ahead. */
  const enter = (name: string, delay: number, duration = 0.6): CSSProperties =>
    instant ? {} : { animation: `${name} ${duration}s ease-out ${delay}s both` }

  const panelAt = celebrate ? T_PANEL_DISTRICT : T_PANEL_PART

  return (
    <div
      className="relative flex min-h-full w-full flex-col overflow-hidden"
      onClick={() => setInstant(true)}
    >
      <SkyCity levels={levels} bands={instant ? [] : [band]} clearTop={0.44} />
      {/* keeps the header readable over the sky */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[55%]"
        style={{
          background:
            'linear-gradient(to bottom, rgba(5,11,26,0.92), rgba(5,11,26,0.55) 60%, transparent)',
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col items-center px-4 pb-6 pt-[7vh] text-center">
        <p
          className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-glow/80 sm:text-sm"
          style={enter('rise-in', 0.1)}
        >
          {district} · Part {part} of {lightCount}
        </p>
        <h2
          className="mt-2 font-display text-4xl font-extrabold text-white sm:text-5xl"
          style={{
            textShadow: '0 0 30px rgba(156,200,255,0.45)',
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
              <span key={i} className="relative grid h-8 w-8 place-items-center">
                {fresh && (
                  <span
                    className="absolute inset-0 rounded-full border-2 border-white"
                    style={{ animation: `ring-out 1s ease-out ${T_BULB}s both` }}
                  />
                )}
                <span
                  className="h-8 w-8 rounded-full"
                  style={
                    fresh
                      ? { animation: `bulb-ignite 0.9s ease-out ${T_BULB}s both` }
                      : {
                          background: on ? '#9CC8FF' : '#12264C',
                          boxShadow: on ? '0 0 18px 4px rgba(156,200,255,0.8)' : 'none',
                        }
                  }
                />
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
                  className={`h-9 w-9 ${earned ? 'text-glow drop-shadow-[0_0_10px_rgba(156,200,255,0.9)]' : 'text-white/20'}`}
                />
              </span>
            )
          })}
        </div>

        <div className="flex-1" />

        {/* what's next, sliding up once the show is over */}
        <div
          className="mt-8 w-full max-w-3xl rounded-3xl border-2 border-white/20 bg-navy-950/85 p-4 backdrop-blur-sm sm:p-5"
          style={enter('rise-in', panelAt, 0.5)}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:text-left">
            <div className="min-w-0 flex-1">
              {celebrate ? (
                <>
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow">
                    {nextStationName ? 'Unlocked' : 'Every part done'}
                  </p>
                  <p className="font-display text-xl font-bold text-white">
                    {nextStationName ? `${nextStationName} is open` : 'That was the last one'}
                  </p>
                </>
              ) : (
                <>
                  <p className="font-mono text-xs uppercase tracking-[0.22em] text-danger-400">
                    Next · {nextDifficulty}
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
                <IconSparkle className="h-5 w-5" />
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
        {!instant && (
          <p
            className="mt-3 font-mono text-[0.625rem] uppercase tracking-[0.25em] text-white/35"
            style={{ animation: `rise-in 0.4s ease-out 0.6s both` }}
          >
            Tap anywhere to skip
          </p>
        )}
      </div>
    </div>
  )
}
