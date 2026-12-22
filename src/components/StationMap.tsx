import { useState } from 'react'
import { STATIONS } from '../story/districts'
import { sectionCount } from '../game/stations'
import {
  districtLights,
  lightArray,
  stationStars,
  maxStars,
  stationUnlocked,
  totalLights,
  totalLightsPossible,
} from '../game/progress'
import type { Progress } from '../game/progress'
import type { LevelRules } from '../game/difficulty'
import { SCAN, type ScanRecord } from '../game/scan'
import { LIGHTS_PER_DISTRICT, Bulbs } from './visuals/PowerGrid'
import { usePortraits } from './visuals/city/usePortraits'
import TestBar from './TestBar'
import NeonText from './ui/NeonText'
import { IconCheck, IconChevron, IconLock, IconReplay, IconStar, IconStation } from './ui/icons'

interface Props {
  /** The name from the login page, if there was one. */
  player: string
  onSignOut: () => void
  progress: Progress
  level: LevelRules | null
  scan: ScanRecord
  allOnline: boolean
  onOpenScan: (mode: 'pre' | 'post') => void
  onChangeLevel: () => void
  onOpenStation: (id: number) => void
  onReplayIntro: () => void
  onResetProgress: () => void
  /** Test tools: open every district regardless of progress. */
  unlockAll?: boolean
  /** Test tools: finish a district without playing it. Turns the button on. */
  onSkipStation?: (id: number) => void
}

const chip =
  'inline-flex items-center gap-2 rounded-full border-2 border-white/20 bg-navy-900/80 px-4 py-1.5 text-base text-white/80 transition-colors hover:border-glow/60 hover:text-white lg:absolute lg:top-0'

/** The Brain Scan strip above the districts: once before the first station, and
    again when the whole city is online. */
function ScanCard({
  scan,
  allOnline,
  started,
  onOpenScan,
}: {
  scan: ScanRecord
  allOnline: boolean
  started: boolean
  onOpenScan: (mode: 'pre' | 'post') => void
}) {
  const before = !scan.pre && !scan.skippedPre && !started
  if (!before && !allOnline) return null

  const text = before
    ? `Answer ${SCAN.length} questions to see what you already know. It’s optional.`
    : scan.post
      ? `Last time you got ${scan.post.score} out of ${scan.post.total}.`
      : scan.pre
        ? `You got ${scan.pre.score} out of ${scan.pre.total} at the start. See how much you’ve learned.`
        : 'Take the quiz to see how much you’ve learned.'

  return (
    <div className="flex flex-col items-center justify-between gap-3 rounded-3xl border-2 border-glow/40 bg-navy-800/90 px-6 py-4 text-center sm:flex-row sm:text-left">
      <p className="text-lg text-white/75">
        <span className="mr-3 font-display text-xl font-bold text-white">
          {before ? 'Brain Scan: Before' : 'Brain Scan: After'}
        </span>
        {text}
      </p>
      <button
        type="button"
        onClick={() => onOpenScan(before ? 'pre' : 'post')}
        className="btn btn-primary shrink-0 py-2"
      >
        {scan.post ? 'Take it again' : 'Take the scan'}
      </button>
    </div>
  )
}

export default function StationMap({
  player,
  onSignOut,
  progress,
  level,
  scan,
  allOnline,
  onOpenScan,
  onChangeLevel,
  onOpenStation,
  onReplayIntro,
  onResetProgress,
  unlockAll = false,
  onSkipStation,
}: Props) {
  const lightsOn = totalLights(progress)
  const portraits = usePortraits(lightArray(progress), 360, 400)
  const lightsTotal = totalLightsPossible()
  const nextStation = STATIONS.find((s) => districtLights(progress, s.id) < sectionCount(s.id))
  // Wiping every light is destructive, so the control asks once before it
  // does anything — a click-to-confirm is enough for a local save.
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="flex min-h-full w-full flex-col px-4 py-7 sm:px-10">
      {/* Fits a laptop screen without scrolling, with open space around it. */}
      <div className="m-auto flex w-full max-w-[98rem] flex-col gap-9 [@media(max-aspect-ratio:17/10)]:gap-7 [@media(max-height:680px)]:gap-6">
        <div className="relative text-center">
          <div className="mb-4 flex flex-wrap justify-center gap-3 lg:contents">
            {player && (
              <button type="button" onClick={onSignOut} className={`${chip} lg:left-0`}>
                Player: <span className="font-bold text-white">{player}</span>
                <span className="text-white/50">Sign out</span>
              </button>
            )}
            {level && (
              <button type="button" onClick={onChangeLevel} className={`${chip} lg:right-0`}>
                Level: <span className="font-bold text-white">{level.name}</span>
                <span className="text-white/50">Change</span>
              </button>
            )}
          </div>
          <h2
            className="font-display text-4xl font-extrabold text-white sm:text-5xl"
            aria-label="Pick a district"
          >
            <NeonText text="Pick a district" delay={0.15} />
          </h2>
          <p className="mx-auto mt-1 max-w-3xl text-balance text-lg text-white/75">
            Beat a district’s Check-In to turn its lights back on and open the next one.
          </p>
          <div className="mx-auto mt-3 flex w-full max-w-lg items-center gap-3">
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <span
                className="block h-full rounded-full bg-danger-500"
                style={{
                  width: `${(lightsOn / lightsTotal) * 100}%`,
                  transformOrigin: 'left',
                  animation: 'bar-charge 1.1s cubic-bezier(0.22, 1, 0.36, 1) 0.3s backwards',
                }}
              />
            </span>
            <span className="text-base font-medium text-white/75">
              {lightsOn} of {lightsTotal} lights back on
            </span>
          </div>
        </div>

        <ScanCard
          scan={scan}
          allOnline={allOnline}
          started={lightsOn > 0}
          onOpenScan={onOpenScan}
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:gap-7 [@media(max-height:680px)]:gap-5 md:auto-rows-fr lg:grid-cols-3 md:landscape:grid-cols-3">
          {STATIONS.map((s, index) => {
            const total = sectionCount(s.id)
            const lights = Math.max(districtLights(progress, s.id), 0)
            const earned = unlockAll || stationUnlocked(progress, s.id)
            const built = total > 0
            const unlocked = earned && built
            const online = built && lights >= total
            const started = lights > 0 && !online
            const stars = stationStars(progress, s.id)
            const max = maxStars(s.id)
            const action = online
              ? 'Play again'
              : started
                ? `Continue part ${Math.min(lights + 1, total)}`
                : 'Start here'

            return (
              <button
                key={s.id}
                type="button"
                disabled={!unlocked}
                onClick={unlocked ? () => onOpenStation(s.id) : undefined}
                aria-label={unlocked ? `Open station ${s.id}: ${s.name}` : `${s.name} is locked`}
                // `backwards`, so the finished entrance lets go of `transform`
                // and the hover lift can use it.
                style={{ animation: `rise-in 0.5s ease-out ${0.08 + index * 0.07}s backwards` }}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border-2 px-7 py-6 text-left [@media(max-height:680px)]:py-5 transition-all ${
                  unlocked
                    ? online
                      ? 'border-glow/60 bg-navy-800/90 hover:-translate-y-1 hover:bg-navy-700/95'
                      : 'border-white bg-navy-700/90 hover:-translate-y-1 hover:bg-navy-600/95'
                    : 'cursor-not-allowed border-white/10 bg-navy-900'
                }`}
              >
                {portraits[index] && (
                  <img
                    src={portraits[index]}
                    alt=""
                    className={`pointer-events-none absolute bottom-3 right-5 top-3 h-[calc(100%-1.5rem)] w-[42%] object-contain object-right transition-transform duration-300 lg:w-[33%] xl:w-[45%] ${
                      unlocked ? 'group-hover:scale-105' : ''
                    } ${online ? 'opacity-55' : started ? 'opacity-75' : 'brightness-125'}`}
                  />
                )}
                <div className="relative flex items-center gap-4">
                  {!portraits[index] && (
                    <span
                      className={`grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 ${
                        unlocked
                          ? online
                            ? 'border-glow bg-glow text-navy-950'
                            : 'border-white bg-white text-navy-950'
                          : 'border-white/20 bg-navy-800 text-white/60'
                      }`}
                    >
                      <IconStation kind={s.icon} className="h-8 w-8" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-base font-medium text-glow/60">Station {s.id}</span>
                      {online && (
                        <span className="inline-flex items-center gap-1 text-base text-glow">
                          <IconCheck className="h-3.5 w-3.5" /> Online
                        </span>
                      )}
                    </div>
                    <h3
                      className={`font-display text-2xl font-bold leading-tight lg:text-[clamp(1.7rem,1.7vw,1.95rem)] ${unlocked ? 'text-white' : 'text-white/60'}`}
                    >
                      {s.name}
                    </h3>
                  </div>
                </div>

                <p
                  className={`relative mb-6 mt-5 text-xl [@media(max-height:680px)]:mb-5 [@media(max-height:680px)]:mt-4 ${unlocked ? 'text-glow' : 'text-glow/50'}`}
                >
                  {s.lesson}
                </p>

                {unlocked ? (
                  <div className="relative mt-auto flex items-center gap-4 whitespace-nowrap">
                    <span role="img" aria-label={`${lights} of ${total} lights on`}>
                      <Bulbs lit={lights} total={total || LIGHTS_PER_DISTRICT} />
                    </span>
                    {max > 0 && (
                      <span
                        className="inline-flex items-center gap-1 text-base font-medium text-white/60"
                        aria-label={`${stars} of ${max} stars`}
                      >
                        <IconStar filled className="h-4 w-4 text-glow" /> {stars} / {max}
                      </span>
                    )}
                    <span className="ml-auto inline-flex items-center gap-1.5 font-display text-base font-bold text-white">
                      {action} <IconChevron className="h-4 w-4" />
                    </span>
                  </div>
                ) : (
                  <p className="relative mt-auto flex items-center gap-2 text-base font-medium text-white/45">
                    <IconLock className="h-4 w-4 shrink-0" /> Locked
                  </p>
                )}
              </button>
            )
          })}
        </div>

        <div className="flex min-h-[3.25rem] flex-wrap items-center justify-center gap-x-6 gap-y-3">
          <button type="button" onClick={onReplayIntro} className="btn btn-ghost gap-2">
            <IconReplay className="h-5 w-5" /> Replay the story
          </button>

          {confirmReset ? (
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-danger-500/60 bg-danger-600/10 px-4 py-1.5">
              <span className="text-sm font-medium text-danger-400">
                Wipe every light and star?
              </span>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false)
                  onResetProgress()
                }}
                className="btn btn-primary gap-2 px-5 py-2 text-base"
              >
                <IconCheck className="h-4 w-4" /> Yes, reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn btn-ghost gap-2 px-4 py-2 text-base"
              >
                Keep it
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-2 text-base font-medium text-white/60 transition-colors hover:text-danger-400"
            >
              Reset station progress
            </button>
          )}

          {onSkipStation && nextStation && (
            <TestBar
              actions={[
                {
                  label: `Skip station ${nextStation.id}`,
                  onClick: () => onSkipStation(nextStation.id),
                },
              ]}
            />
          )}
        </div>
      </div>
    </div>
  )
}
