import { DISTRICT_COUNT } from '../../../game/blackout'

/* What the power-up animations have in common: which lights come on, when the
   light passes, and what goes up in the sky. Times are seconds from the start. */

/** One district's power-up. Windows are ranked 0..1, so `lo`..`hi` picks the same
    ones every time: part 2 of 4 always lights the second quarter. */
export interface PowerBand {
  district: number
  lo: number
  hi: number
  /** Seconds before the first window comes on. */
  delay: number
  /** Light spreads out from the landmark, or crosses the district left to right
      in this many seconds. */
  sweep?: number
  /** Seconds at which a second wave flashes through the whole district. */
  surge?: number
  /** The lights are already on, and sink low before they come back. */
  dimFirst?: boolean
}

/** How bright a landmark shines when its district is `level` lit (0..1). */
export const landmarkOpacity = (level: number) => (level > 0 ? 0.1 + level * 0.8 : 0)

export interface Shell {
  /** Which district it goes up from, and how far it drifts, in screen heights. */
  district: number
  drift: number
  /** Height of the burst from the top of the screen, 0..1. */
  y: number
  /** When it leaves the roof. It bursts RISE seconds later. */
  at: number
  /** Radius of the burst, in screen heights. */
  size: number
  color: 'white' | 'blue' | 'red'
}

/** A light that crosses the whole city and lands on the last landmark. */
export interface Sweep {
  at: number
  hit: number
}

/** The sweep starts this far left of the city, as a share of its width. */
export const SWEEP_FROM = -0.05
export const SWEEP_TO = (DISTRICT_COUNT - 0.5) / DISTRICT_COUNT

/** When the sweep passes `x` (0..1 of the city's width). */
export function sweepTime(sweep: Sweep, x: number): number {
  return sweep.at + ((x - SWEEP_FROM) / (SWEEP_TO - SWEEP_FROM)) * (sweep.hit - sweep.at)
}
