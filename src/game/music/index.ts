import { original } from './original'
import { skylight } from './skylight'
import type { Track } from './types'

export const TRACKS = { original, skylight } satisfies Record<string, Track>
export type TrackId = keyof typeof TRACKS

/** The soundtrack everybody hears, unless they pick the other one in the dev tools. */
const DEFAULT_TRACK: TrackId = 'original'

/** Renaming it makes every browser forget its pick and go back to the default. */
const KEY = 'lumen.soundtrack'

/** The dev tools can pick another one, for that browser only. */
export function loadTrack(): TrackId {
  try {
    const saved = localStorage.getItem(KEY)
    if (saved && saved in TRACKS) return saved as TrackId
  } catch {
    /* storage unavailable */
  }
  return DEFAULT_TRACK
}

export function saveTrack(id: TrackId): void {
  try {
    if (id === DEFAULT_TRACK) localStorage.removeItem(KEY)
    else localStorage.setItem(KEY, id)
  } catch {
    /* storage unavailable, so it lasts until the page closes */
  }
}
