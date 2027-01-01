/* Player progress.

   Every district needs its lights back. A district has one light per station
   section, so finishing a section lights one more bulb, and the district is
   only "online" (and the next station unlocked) once every bulb is lit. */

import { STATION_IDS } from '../story/districts'
import { maxStars, sectionCount, sectionMaxStars } from './stations'

export interface Progress {
  /** station id → number of sections finished. */
  done: Record<string, number>
  /** "stationId-sectionIndex" → best stars earned in that section. */
  stars: Record<string, number>
  /** Goes up when progress is taken away on purpose, so that an older copy can't bring it back. */
  wipes?: number
}

function emptyProgress(): Progress {
  return { done: {}, stars: {} }
}

const KEY = 'lumen.progress'

/* A save only means something under the rules it was earned with. Stars used
   to belong to tasks and are now awarded per part, so a v1 save would read as
   a pile of impossible scores. Version 3 renumbers the stations for the full
   six-station curriculum, so an older save cannot be mapped onto the new
   districts. Version 4 adds a fourth part (the Check-In) to every station, so
   a version 3 save would show finished districts as unfinished. Bumping the
   version retires it cleanly. */
export const PROGRESS_VERSION = 4

/** The whole numbers in `value` whose keys look right. Anything else is dropped. */
function counts(value: unknown, key: RegExp): Record<string, number> {
  if (typeof value !== 'object' || value === null) return {}
  return Object.fromEntries(
    Object.entries(value).filter(([k, n]) => key.test(k) && Number.isInteger(n) && n >= 0),
  )
}

/** Saves come from storage and from the server, and a damaged one must not break the game. */
export function cleanProgress(value: unknown): Progress {
  const { done, stars, wipes } = (value ?? {}) as Partial<Record<keyof Progress, unknown>>
  return {
    done: counts(done, /^\d+$/),
    stars: counts(stars, /^\d+-\d+$/),
    wipes: Number.isInteger(wipes) ? (wipes as number) : undefined,
  }
}

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as { version?: number } | null
    if (parsed?.version !== PROGRESS_VERSION) return emptyProgress()
    return cleanProgress(parsed)
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: Progress): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: PROGRESS_VERSION, ...progress }))
  } catch {
    /* storage unavailable — progress just won't persist */
  }
}

/** A clean slate: every light dark, every star unearned. */
export function resetProgress(previous: Progress): Progress {
  return { ...emptyProgress(), wipes: (previous.wipes ?? 0) + 1 }
}

/** How many lights are on in one district (0 … sectionCount). */
export function districtLights(progress: Progress, stationId: number): number {
  const done = progress.done[String(stationId)] ?? 0
  return Math.max(0, Math.min(done, sectionCount(stationId)))
}

/** A district is online when every one of its lights is back on. */
export function districtOnline(progress: Progress, stationId: number): boolean {
  return (
    sectionCount(stationId) > 0 && districtLights(progress, stationId) >= sectionCount(stationId)
  )
}

/** Station 1 is always open; the others unlock when the previous district is online. One that was
    already started stays open when the player resets the one before it. */
export function stationUnlocked(progress: Progress, stationId: number): boolean {
  if (stationId <= STATION_IDS[0]) return true
  return districtOnline(progress, stationId - 1) || districtLights(progress, stationId) > 0
}

export function sectionStars(progress: Progress, stationId: number, sectionIndex: number): number {
  const stars = progress.stars[`${stationId}-${sectionIndex}`] ?? 0
  // Clamped on read so a stale save can never beat the possible score.
  const cap = sectionMaxStars(stationId, sectionIndex)
  return cap > 0 ? Math.min(stars, cap) : stars
}

export function stationStars(progress: Progress, stationId: number): number {
  let total = 0
  for (let i = 0; i < sectionCount(stationId); i++) total += sectionStars(progress, stationId, i)
  return total
}

/** Records a finished section and keeps the best star score for it. */
export function completeSection(
  progress: Progress,
  stationId: number,
  sectionIndex: number,
  stars: number,
): Progress {
  const key = String(stationId)
  const done = Math.max(progress.done[key] ?? 0, sectionIndex + 1)
  const starKey = `${stationId}-${sectionIndex}`
  const best = Math.max(progress.stars[starKey] ?? 0, stars)
  return {
    ...progress,
    done: { ...progress.done, [key]: done },
    stars: { ...progress.stars, [starKey]: best },
  }
}

/** One station back to how it was before the player started it. */
export const resetStation = (progress: Progress, stationId: number): Progress =>
  setDistrictLights(progress, stationId, 0, 0)

/** Sets how many parts of a station are finished. Parts that were already done keep
    their stars, and new ones get `stars`. */
export function setDistrictLights(
  progress: Progress,
  stationId: number,
  lights: number,
  stars: number,
): Progress {
  const next = {
    done: { ...progress.done },
    stars: { ...progress.stars },
    // This can take lights away, which counts as a wipe.
    wipes: (progress.wipes ?? 0) + 1,
  }
  const had = districtLights(progress, stationId)
  next.done[String(stationId)] = lights
  for (let i = 0; i < sectionCount(stationId); i++) {
    const key = `${stationId}-${i}`
    if (i >= lights) delete next.stars[key]
    else if (i >= had) next.stars[key] = stars
  }
  return next
}

export { maxStars }

/** Total lights on across the whole city. */
export function totalLights(progress: Progress): number {
  return STATION_IDS.reduce((sum, id) => sum + districtLights(progress, id), 0)
}

export function totalLightsPossible(): number {
  return STATION_IDS.reduce((sum, id) => sum + sectionCount(id), 0)
}

/** Per-district light counts, in station order — for the city and the power grid. */
export function lightArray(progress: Progress): number[] {
  return STATION_IDS.map((id) => districtLights(progress, id))
}
