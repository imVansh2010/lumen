import { PerspectiveCamera, Vector3 } from 'three'
import { DISTRICTS } from './districts'
import { ease } from './kit'
import { CENTERS, CORNER, middleOf } from './plan'
import { AREA_TIMES, DISTRICT_TIMES, FINALE_TIMES, type Show } from './shows'

/* Camera moves. A pose says what the camera looks at, from which side, how high and
   how far away. Every show is one single move from its first pose to its last, so
   the camera never stops or changes its mind on the way. */

interface Pose {
  x: number
  y: number
  z: number
  /** Around the city; 0 is the front. Radians. */
  side: number
  /** Up from the ground. Radians. */
  up: number
  away: number
}

const blend = (a: Pose, b: Pose, u: number): Pose => ({
  x: a.x + (b.x - a.x) * u,
  y: a.y + (b.y - a.y) * u,
  z: a.z + (b.z - a.z) * u,
  side: a.side + (b.side - a.side) * u,
  up: a.up + (b.up - a.up) * u,
  away: a.away + (b.away - a.away) * u,
})

/** 0..1, starting and ending without a jolt. */
const smooth = (t: number, from: number, to: number) => ease(t - from, to - from)
/** Up to 1 and back to 0 around `at`. */
const bump = (t: number, at: number, wide: number) => Math.exp(-(((t - at) / wide) ** 2))

/** Taller landmarks need the camera to look higher and stand further back. */
const extra = (district: number) => Math.max(0, DISTRICTS[district].top - 46)

/** Which side the camera comes from to see a place without the landmark in front. */
const CLOSE = [
  { side: -0.55, up: 0.42, away: 50 },
  { side: 0.95, up: 0.42, away: 50 },
  { side: 1.35, up: 0.7, away: 58 },
]

/** The camera for `show` at second `t`. */
export function poseAt(show: Show, t: number): Pose {
  if (show.kind === 'finale') {
    const f = FINALE_TIMES
    // High enough to see every roof, and never straight in front: the light has to be
    // seen leaving the Relay Tower and landing on each of the others, also behind it.
    const u = smooth(t, 0, f.content + 1)
    return {
      x: 0,
      y: 4 + 13 * u,
      z: 0,
      side: -0.36 + 0.36 * u,
      up: 0.64 - 0.26 * u,
      away: 236 + 6 * u,
    }
  }

  // Every light-up of a district ends on this view, so players see it fill up.
  const { x, z } = CENTERS[show.district]
  const more = extra(show.district)
  const rest: Pose = { x, y: 11 + more * 0.4, z, side: 0.3, up: 0.56, away: 124 + more * 1.6 }
  // A slow sway once everything has settled, starting from rest.
  const { end } = show.kind === 'district' ? DISTRICT_TIMES : AREA_TIMES
  const sway = t > end ? 0.14 * Math.sin((t - end) * 0.14) ** 2 : 0

  if (show.kind === 'district') {
    const u = smooth(t, 0, end)
    return {
      ...rest,
      y: rest.y + 3 * u,
      side: -0.7 + (rest.side + 0.7) * u + sway,
      up: 0.6 - 0.1 * u,
      away: rest.away - 14 + 18 * u - 26 * bump(t, DISTRICT_TIMES.hit + 0.2, 1.7),
    }
  }
  const spot = middleOf(show.area)
  const close: Pose = { x: x + spot.x, y: 3, z: z + spot.z, ...CLOSE[show.area] }
  const pose = blend(close, rest, smooth(t, 0.7, end))
  return { ...pose, side: pose.side + sway }
}

const look = new Vector3()

/** Puts the camera in `pose`. `aside` moves the picture right by that share of the width,
    to make room for text on the left. */
export function aim(camera: PerspectiveCamera, pose: Pose, w: number, h: number, aside: number) {
  const { x, y, z, side, up } = pose
  // Tall screens step back until everything fits.
  const away = pose.away * Math.max(1, Math.min(2.2, (1.35 * h) / w))
  look.set(x, y, z)
  camera.position
    .set(Math.sin(side) * Math.cos(up), Math.sin(up), Math.cos(side) * Math.cos(up))
    .multiplyScalar(away)
    .add(look)
  camera.lookAt(look)
  camera.setViewOffset(w, h, -w * aside, 0, w, h)
}

/** How much of a card's picture stays empty on each side. */
const MARGIN = 0.03

/** Points the camera at one district by itself, for its card on the map. However tall its
    landmark is, all of it fits, exactly in the middle. */
export function aimPortrait(camera: PerspectiveCamera, district: number, w: number, h: number) {
  const { x, z } = CENTERS[district]
  const { top } = DISTRICTS[district]
  const outline = Array.from({ length: 6 }, (_, i) => {
    const a = (i * Math.PI) / 3
    return [x + Math.cos(a) * CORNER, -3.2, z + Math.sin(a) * CORNER]
  }).concat([[x, top, z]])
  const pose: Pose = { x, y: top * 0.35, z, side: 0.3, up: 0.5, away: 140 }
  const room = 2 - MARGIN * 4
  let [left, right, low, high] = [0, 0, 0, 0]
  // The size on screen depends on the distance and the other way around, so it takes a few tries.
  for (let i = 0; i < 6; i++) {
    aim(camera, pose, w, h, 0)
    camera.updateMatrixWorld()
    const seen = outline.map(([px, py, pz]) => look.set(px, py, pz).project(camera).clone())
    ;[left, right] = [Math.min(...seen.map((p) => p.x)), Math.max(...seen.map((p) => p.x))]
    ;[low, high] = [Math.min(...seen.map((p) => p.y)), Math.max(...seen.map((p) => p.y))]
    if (i < 5) pose.away *= Math.max((right - left) / room, (high - low) / room)
  }
  const aside = ((left + right) / 2) * (w / 2)
  const down = -((low + high) / 2) * (h / 2)
  camera.setViewOffset(w, h, aside, down, w, h)
  return pose.away
}
