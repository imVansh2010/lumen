import { STARS_PER_PART, maxStarsFor, type Section } from './tasks'
import { STATION_1_SECTIONS } from './station1'
import { STATION_2_SECTIONS } from './station2'
import { STATION_3_SECTIONS } from './station3'
import { STATION_4_SECTIONS } from './station4'
import { STATION_5_SECTIONS } from './station5'
import { STATION_6_SECTIONS } from './station6'

/* Content registry. Adding a station is just data: sections + tasks.
   Stations without content yet return an empty list and stay locked. */

const GAMES: Record<number, Section[]> = {
  1: STATION_1_SECTIONS,
  2: STATION_2_SECTIONS,
  3: STATION_3_SECTIONS,
  4: STATION_4_SECTIONS,
  5: STATION_5_SECTIONS,
  6: STATION_6_SECTIONS,
}

export function sectionsOf(stationId: number): Section[] {
  return GAMES[stationId] ?? []
}

export function sectionCount(stationId: number): number {
  return sectionsOf(stationId).length
}

export function maxStars(stationId: number): number {
  return maxStarsFor(sectionsOf(stationId))
}

/** Stars available in one section — used to keep saved scores honest. */
export function sectionMaxStars(stationId: number, sectionIndex: number): number {
  const section = sectionsOf(stationId)[sectionIndex]
  return section ? STARS_PER_PART : 0
}
