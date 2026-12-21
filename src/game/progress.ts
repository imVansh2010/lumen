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
const PROGRESS_VERSION = 4

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return emptyProgress()
    const parsed = JSON.parse(raw) as Partial<Progress> & { version?: number }
    if (parsed.version !== PROGRESS_VERSION) return emptyProgress()
    return { done: parsed.done ?? {}, stars: parsed.stars ?? {} }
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
export function resetProgress(): Progress {
  return emptyProgress()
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

/** Station 1 is always open; the others unlock when the previous district is online. */
export function stationUnlocked(progress: Progress, stationId: number): boolean {
  if (stationId <= STATION_IDS[0]) return true
  return districtOnline(progress, stationId - 1)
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
    done: { ...progress.done, [key]: done },
    stars: { ...progress.stars, [starKey]: best },
  }
}

export { maxStars }

/** Total lights on across the whole city. */
export function totalLights(progress: Progress): number {
  return STATION_IDS.reduce((sum, id) => sum + districtLights(progress, id), 0)
}

export function totalLightsPossible(): number {
  return STATION_IDS.reduce((sum, id) => sum + sectionCount(id), 0)
}

/** Per-district light counts, in station order — handy for the power grid. */
export function lightArray(progress: Progress): number[] {
  return STATION_IDS.map((id) => districtLights(progress, id))
}

/** How much of each district is lit (0..1), in station order, for the
    skyline. `override` swaps in a light count for one station, e.g. the part
    that was just finished before the save catches up. */
export function cityLevels(
  progress: Progress,
  overrideStation?: number,
  overrideLights?: number,
): number[] {
  return STATION_IDS.map((id) => {
    const total = sectionCount(id)
    if (total === 0) return 0
    const lit =
      id === overrideStation && overrideLights !== undefined
        ? overrideLights
        : districtLights(progress, id)
    return Math.min(1, lit / total)
  })
}
