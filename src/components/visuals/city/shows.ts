/* The city's scenes: what comes on, and when. Times are seconds from the first
   frame. The city, the text on top and the sounds all read these numbers.

   Every district is wired in four areas, one per part of the station: three
   places, then the landmark in the middle. */

export const AREAS = 4
/** The last area of every district is its landmark. */
export const LANDMARK = AREAS - 1
/** Lit areas per district with everything on, and with nothing on. */
export const FULL_POWER = [4, 4, 4, 4, 4, 4]
export const NO_POWER = [0, 0, 0, 0, 0, 0]

export type Show =
  /** One place comes back. */
  | { kind: 'area'; district: number; area: number }
  /** The landmark comes back and completes the district. */
  | { kind: 'district'; district: number }
  /** The whole city comes back. */
  | { kind: 'finale' }

/** When the light arrives. Before it, the camera finds the dark place. */
export const T_HIT = 1.5

export const AREA_TIMES = { text: 2.3, stars: 3.3, panel: 4.3, end: 5.8 }

/** The three places send their power down the avenues before the landmark comes on. */
export const DISTRICT_TIMES = { charge: 0.9, hit: 2.5, text: 3.1, stars: 4.6, panel: 6.6, end: 8.4 }

/** The city goes dark, the Relay Tower charges, and its light jumps to one
    district after the other. */
export const FINALE_TIMES = { dark: 0.3, tower: 1.7, jump: 2.9, gap: 0.5, all: 6.3, content: 11 }

/** When the finale's light lands on district `d` (0..4). */
export const finaleLanding = (d: number) => FINALE_TIMES.jump + d * FINALE_TIMES.gap + 0.7
