import { useState } from 'react'
import { STATIONS } from '../story/districts'
import { sectionCount } from '../game/stations'
import {
  districtLights,
  stationStars,
  maxStars,
  stationUnlocked,
  totalLights,
  totalLightsPossible,
} from '../game/progress'
import type { Progress } from '../game/progress'
import type { LevelRules } from '../game/difficulty'
import type { ScanRecord } from '../game/scan'
import { LIGHTS_PER_DISTRICT, Bulbs } from './visuals/PowerGrid'
import { IconCheck, IconChevron, IconLock, IconReplay, IconStation, IconSparkle } from './ui/icons'

interface Props {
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
}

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
  // Before: offered until the player takes it, skips it, or starts playing.
  if (!scan.pre && !scan.skippedPre && !started) {
    return (
      <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-glow/40 bg-glow/10 p-5 text-center sm:flex-row sm:text-left">
        <div className="flex-1">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow">
            Optional · 3 minutes
          </p>
          <p className="font-display text-xl font-bold text-white">Brain Scan: Before</p>
          <p className="text-white/75">
            Twelve quick questions to see what you already know. Take it again at the end and
            compare.
          </p>
        </div>
        <button type="button" onClick={() => onOpenScan('pre')} className="btn btn-primary">
          Take the scan
        </button>
      </div>
    )
  }
  if (allOnline) {
    return (
      <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-white bg-white/10 p-5 text-center shadow-glow-white sm:flex-row sm:text-left">
        <div className="flex-1">
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow">
            {scan.post ? `Last result · ${scan.post.score} / ${scan.post.total}` : 'Unlocked'}
          </p>
          <p className="font-display text-xl font-bold text-white">Brain Scan: After</p>
          <p className="text-white/75">
            {scan.pre
              ? `You scored ${scan.pre.score} / ${scan.pre.total} at the start. See how much you’ve learned.`
              : 'See how much you’ve learned across the whole city.'}
          </p>
        </div>
        <button type="button" onClick={() => onOpenScan('post')} className="btn btn-primary">
          {scan.post ? 'Take it again' : 'Take the scan'}
        </button>
      </div>
    )
  }
  return null
}

export default function StationMap({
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
}: Props) {
  const lightsOn = totalLights(progress)
  const lightsTotal = totalLightsPossible()
  // Wiping every light is destructive, so the control asks once before it
  // does anything — a click-to-confirm is enough for a local save.
  const [confirmReset, setConfirmReset] = useState(false)

  return (
    <div className="scanlines flex min-h-full w-full flex-col px-4 py-8 sm:px-8">
      <div className="m-auto w-full max-w-6xl">
        <div className="mb-4 flex justify-end">
          {level && (
            <button
              type="button"
              onClick={onChangeLevel}
              className="inline-flex items-center gap-2 rounded-full border-2 border-white/20 bg-navy-900/80 px-4 py-1.5 font-mono text-xs uppercase tracking-[0.2em] text-white/80 transition-colors hover:border-glow/60 hover:text-white"
            >
              Level · <span className="font-bold text-white">{level.name}</span>
              <span className="text-white/40">change</span>
            </button>
          )}
        </div>
        <div className="text-center">
          <p className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-glow sm:text-sm">
            {lightsOn} of {lightsTotal} lights back on
          </p>
          <div className="mx-auto mt-2 flex w-full max-w-md items-center gap-2">
            <span className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
              <span
                className="block h-full rounded-full bg-glow shadow-glow-white transition-all duration-700"
                style={{ width: `${(lightsOn / lightsTotal) * 100}%` }}
              />
            </span>
          </div>
          <h2 className="mt-3 font-display text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">
            Pick a district
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-balance text-lg text-white/75">
            Beat a district’s Check-In to turn its lights back on and open the next one.
          </p>
        </div>

        <ScanCard
          scan={scan}
          allOnline={allOnline}
          started={lightsOn > 0}
          onOpenScan={onOpenScan}
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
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
            const hint = earned && !built ? 'Coming soon. The lights you earned are safe.' : s.hint

            return (
              <button
                key={s.id}
                type="button"
                disabled={!unlocked}
                onClick={unlocked ? () => onOpenStation(s.id) : undefined}
                aria-label={unlocked ? `Open station ${s.id}: ${s.name}` : `${s.name} is locked`}
                style={{ animation: `rise-in 0.5s ease-out ${0.08 + index * 0.07}s both` }}
                className={`group relative overflow-hidden rounded-3xl border-2 p-5 text-left transition-all ${
                  unlocked
                    ? online
                      ? 'border-glow/60 bg-glow/10 hover:-translate-y-1 hover:bg-glow/20'
                      : 'border-white bg-white/10 shadow-glow-white hover:-translate-y-1 hover:bg-white/20'
                    : 'cursor-not-allowed border-white/10 bg-navy-900/70 opacity-80'
                }`}
              >
                {unlocked && !online && (
                  <span
                    className="pointer-events-none absolute inset-0 rounded-3xl"
                    style={{
                      boxShadow: 'inset 0 0 40px rgba(255,255,255,0.18)',
                      animation: 'alert-pulse 2.4s ease-in-out infinite',
                    }}
                  />
                )}
                <div className="flex items-start gap-4">
                  <span
                    className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 ${
                      unlocked
                        ? online
                          ? 'border-glow bg-glow text-navy-950'
                          : 'border-white bg-white text-navy-950'
                        : 'border-white/20 bg-navy-800 text-white/60'
                    }`}
                  >
                    <IconStation kind={s.icon} className="h-7 w-7" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-medium uppercase tracking-widest text-glow/60">
                        Station {s.id}
                      </span>
                      {!unlocked && <IconLock className="h-4 w-4 text-white/40" />}
                      {online && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-glow/20 px-2 py-0.5 font-mono text-[0.625rem] font-medium uppercase tracking-widest text-glow">
                          <IconCheck className="h-3.5 w-3.5" /> Online
                        </span>
                      )}
                    </div>
                    <h3 className="font-display text-2xl font-bold text-white">{s.name}</h3>
                    <p className="mt-0.5 font-display text-sm font-bold uppercase tracking-wide text-danger-400">
                      {s.lesson}
                    </p>
                    <p className="mt-2 text-white/75">{unlocked ? s.blurb : hint}</p>

                    {unlocked && (
                      <div className="mt-3.5 flex flex-wrap items-center gap-x-4 gap-y-2">
                        <Bulbs lit={lights} total={total || LIGHTS_PER_DISTRICT} />
                        <span className="font-mono text-xs font-medium uppercase tracking-widest text-white/60">
                          {online ? 'all lights on' : `${lights} of ${total} lights`}
                        </span>
                        {max > 0 && (
                          <span className="font-mono text-xs font-medium uppercase tracking-widest text-white/45">
                            best {stars} / {max} stars
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {unlocked && (
                    <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-full bg-white text-navy-950 transition-transform group-hover:translate-x-1">
                      <IconChevron className="h-6 w-6" />
                    </span>
                  )}
                </div>

                {unlocked && (
                  <span className="mt-4 inline-flex items-center gap-1.5 font-display text-sm font-bold uppercase tracking-widest text-white">
                    <IconSparkle className="h-4 w-4" /> {action}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <button type="button" onClick={onReplayIntro} className="btn btn-ghost gap-2">
            <IconReplay className="h-5 w-5" /> Replay the story
          </button>

          {confirmReset ? (
            <div className="flex flex-wrap items-center justify-center gap-3 rounded-2xl border-2 border-danger-500/60 bg-danger-600/10 px-4 py-3">
              <span className="font-mono text-xs font-medium uppercase tracking-[0.18em] text-danger-400">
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
              className="inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/40 transition-colors hover:text-danger-400"
            >
              Reset station progress
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
