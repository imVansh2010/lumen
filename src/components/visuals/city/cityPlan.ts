import { DISTRICT_COUNT } from '../../../game/blackout'

/* The layout of Lumen, worked out once and shared by every screen that shows
   the city. The skyline is split into equal strips, one per district, with that
   district's landmark in the middle and ordinary towers on both sides. */

export const VIEW_W = 1350
export const VIEW_H = 560
/** Highest point anything in the city may reach. */
export const CITY_TOP = 125
export const STRIP_W = VIEW_W / DISTRICT_COUNT

/** Room kept clear for each landmark, left to right. */
const LANDMARK_W = [128, 100, 104, 122, 138, 104]

export type TowerShape = 'flat' | 'step' | 'slant' | 'round'

export interface Win {
  x: number
  y: number
  w: number
  h: number
  /** 0..1. A window is lit once its district's level passes its rank, so the
      same windows come on in the same order every time. */
  rank: number
  /** 0 dim blue, 1 blue, 2 near-white. */
  tone: 0 | 1 | 2
}

export interface Tower {
  district: number
  x: number
  w: number
  top: number
  shape: TowerShape
  windows: Win[]
}

/* Deterministic, so the city looks the same on every screen and every visit. */
export function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** How far below the roof the full-width part of a tower starts. */
export function shoulder(shape: TowerShape, w: number): number {
  if (shape === 'step') return 34
  if (shape === 'slant') return w * 0.45
  if (shape === 'round') return w / 2
  return 6
}

type Facade = 'grid' | 'ribbon' | 'column'

function windowsFor(t: Omit<Tower, 'windows'>, density: number, rand: () => number): Win[] {
  const roll = rand()
  const facade: Facade = roll > 0.62 ? 'ribbon' : roll > 0.38 ? 'column' : 'grid'
  const [cw, ch] = facade === 'ribbon' ? [15, 11] : facade === 'column' ? [8, 19] : [10, 14]
  const [ww, wh] = facade === 'ribbon' ? [12.5, 4] : facade === 'column' ? [3.5, 14] : [5, 7]
  const cols = Math.max(2, Math.floor((t.w - 8) / cw))
  const left = t.x + (t.w - cols * cw) / 2 + (cw - ww) / 2
  const first = t.top + shoulder(t.shape, t.w) + 7
  const out: Win[] = []
  for (let y = first; y < VIEW_H - 40; y += ch) {
    for (let c = 0; c < cols; c++) {
      if (rand() > density) continue
      const tone = rand()
      out.push({
        x: Math.round((left + c * cw) * 10) / 10,
        y: Math.round(y * 10) / 10,
        w: ww,
        h: wh,
        rank: rand(),
        tone: tone > 0.86 ? 2 : tone > 0.4 ? 1 : 0,
      })
    }
  }
  return out
}

function planNear(): Tower[] {
  const rand = random(41)
  const towers: Tower[] = []
  const shapes: TowerShape[] = ['flat', 'step', 'slant', 'round', 'step', 'flat']
  for (let d = 0; d < DISTRICT_COUNT; d++) {
    const from = d * STRIP_W
    const room = (STRIP_W - LANDMARK_W[d % LANDMARK_W.length]) / 2
    for (const side of [from, from + STRIP_W - room]) {
      // A wide side gets two slim towers, a narrow one a single tower.
      const n = room > 56 ? 2 : 1
      const w = (room - 5) / n - 3
      for (let i = 0; i < n; i++) {
        const shape = shapes[Math.floor(rand() * shapes.length)]
        const tower = {
          district: d,
          x: side + 4 + i * (w + 3),
          w,
          top: 205 + Math.round(rand() * 150),
          shape,
        }
        towers.push({ ...tower, windows: windowsFor(tower, 0.45, rand) })
      }
    }
  }
  return towers
}

function planMid(): Tower[] {
  const rand = random(90210)
  const towers: Tower[] = []
  const shapes: TowerShape[] = ['flat', 'flat', 'step', 'slant']
  for (let x = -14; x < VIEW_W;) {
    const w = 30 + Math.round(rand() * 34)
    const shape = shapes[Math.floor(rand() * shapes.length)]
    const tower = {
      district: Math.max(0, Math.min(DISTRICT_COUNT - 1, Math.floor((x + w / 2) / STRIP_W))),
      x,
      w,
      top: 215 + Math.round(rand() * 130),
      shape,
    }
    towers.push({ ...tower, windows: [] })
    x += w + 2
  }
  return towers
}

/** The farthest layer is one flat outline, lost in haze. */
function planFar(): string {
  const rand = random(7)
  let path = `M-10 ${VIEW_H}`
  for (let x = -10; x < VIEW_W + 10;) {
    const w = 18 + Math.round(rand() * 34)
    const top = 190 + Math.round(rand() * 130)
    path +=
      rand() > 0.75
        ? `V${top + 8}L${x + w / 2} ${top - 14}L${x + w} ${top + 8}`
        : `V${top}H${x + w}`
    x += w
  }
  return `${path}V${VIEW_H}Z`
}

export const NEAR = planNear()
export const MID = planMid()
export const FAR_OUTLINE = planFar()

/** Every window of the front row, by district. */
export const NEAR_WINDOWS = Array.from({ length: DISTRICT_COUNT }, (_, d) =>
  NEAR.filter((t) => t.district === d).flatMap((t) => t.windows),
)
/** Window colors, by `Win.tone`. */
export const WINDOW_TONES = ['#41669B', '#6D95CA', '#AFCBEF']

/** How far each landmark's middle reaches above the ground, by district. */
export const LANDMARK_TOPS = [384, 376, 372, 384, 306, 426]
