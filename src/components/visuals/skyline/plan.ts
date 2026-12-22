import { random } from '../city/random'
import { AREAS, LANDMARK } from '../city/shows'
import { LANDMARKS } from './landmarks'
import type { Facade, Pen, Tone } from './pen'

/* The skyline, in units of one pixel on a 1600 x 900 screen. Six districts stand side
   by side in station order. It is low in the middle, where Echo is. */

const CITY_WIDTH = 1600
const DISTRICT_WIDTH = 256
const LEFT = (CITY_WIDTH - DISTRICT_WIDTH * LANDMARKS.length) / 2

export interface Size {
  w: number
  h: number
}

/** Fits the city to the screen: pixels per unit, and where the street is. */
export function fit({ w, h }: Size, zoom = 1) {
  const [wide, tall] = [w / CITY_WIDTH, h / 900]
  // Upright screens show the middle of the city instead of a very small one.
  const scale = (wide < tall ? Math.max(wide, tall * 0.68) : tall) * zoom
  return { scale, street: h * 0.86, left: (w - CITY_WIDTH * scale) / 2 }
}

/** Below the street: the deck the city stands on. */
export const DECK = 26

/** One past the last area: never has power. */
const NO_AREA = AREAS

interface Building {
  /** From the left edge of the district. */
  x: number
  w: number
  h: number
  /** Which part of the station lights it. */
  area: number
  tone: Tone
  kind: Facade
  roof?: 'step' | 'slant' | 'plant' | 'crown' | 'taper'
}

const b = (
  x: number,
  w: number,
  h: number,
  area: number,
  tone: Tone,
  kind: Facade,
  roof?: Building['roof'],
): Building => ({ x, w, h, area, tone, kind, roof })

/** Where the landmark stands, and the buildings behind and beside it. */
const DISTRICTS: {
  landmark: number
  back: Building[]
  front: Building[]
  /** Walkways: left, height, length. The landmark lights them. */
  bridges?: [number, number, number][]
}[] = [
  {
    landmark: 150,
    bridges: [[204, 186, 14]],
    back: [
      b(0, 64, 300, 0, 'navy', 'plain', 'plant'),
      b(196, 60, 336, 2, 'navy', 'rooms', 'slant'),
    ],
    front: [b(6, 72, 176, 1, 'steel', 'rooms'), b(214, 42, 216, 2, 'pale', 'line')],
  },
  {
    landmark: 128,
    back: [b(0, 58, 338, 0, 'navy', 'line', 'slant'), b(190, 62, 292, 2, 'navy', 'plain', 'taper')],
    front: [b(10, 56, 206, 1, 'steel', 'plain', 'crown'), b(196, 54, 160, 2, 'pale', 'rooms')],
  },
  {
    landmark: 126,
    back: [b(0, 60, 244, 0, 'navy', 'plain', 'step'), b(194, 58, 226, 2, 'navy', 'rooms')],
    front: [b(6, 52, 140, 1, 'pale', 'band'), b(206, 48, 172, 2, 'steel', 'plain', 'slant')],
  },
  {
    landmark: 128,
    back: [b(2, 56, 222, 0, 'navy', 'rooms'), b(198, 54, 262, 2, 'navy', 'plain', 'taper')],
    front: [b(4, 46, 126, 1, 'steel', 'plain'), b(202, 52, 180, 2, 'steel', 'band', 'crown')],
  },
  {
    landmark: 130,
    back: [
      b(-4, 56, 304, 0, 'navy', 'plain', 'step'),
      b(208, 50, 336, 2, 'navy', 'rooms', 'slant'),
    ],
    front: [b(0, 46, 186, 1, 'steel', 'rooms'), b(214, 42, 232, 2, 'pale', 'line')],
  },
  {
    landmark: 118,
    back: [b(0, 56, 352, 0, 'navy', 'plain', 'taper'), b(184, 62, 396, 2, 'navy', 'line', 'plant')],
    front: [
      b(4, 50, 238, 1, 'steel', 'band', 'slant'),
      b(200, 56, 256, 2, 'steel', 'rooms', 'crown'),
    ],
  },
]

/** The city goes on past both ends for very wide screens. */
const MORE: [number, Building[]][] = [
  [
    -300,
    [
      b(0, 74, 214, 0, 'navy', 'plain', 'plant'),
      b(84, 58, 296, 1, 'navy', 'rooms', 'step'),
      b(150, 72, 180, 2, 'steel', 'plain', 'slant'),
      b(232, 60, 318, 0, 'navy', 'line'),
    ],
  ],
  [
    DISTRICT_WIDTH,
    [
      b(6, 66, 318, 1, 'navy', 'plain', 'step'),
      b(84, 62, 226, 2, 'steel', 'rooms'),
      b(158, 64, 286, 0, 'navy', 'plain', 'slant'),
      b(238, 80, 214, 1, 'steel', 'band'),
    ],
  ],
]

function draw(p: Pen, at: number, { x, w, h, tone, kind, roof }: Building) {
  const l = at + x
  const seed = Math.round(l * 3 + h)
  const { shades: s } = p
  const side = Math.min(14, w * 0.2)
  if (roof === 'crown') {
    // A dark band under a line of light
    const front = w - side
    p.box(l, h, front, 9, s[tone][2])
    p.box(l, h + 9, front, 2.6, s.line)
    p.box(l + front, h, side, 11.6, s[tone][2])
  }
  if (roof === 'taper') {
    // Leans in to a narrow top
    const top = h * 1.2
    const [a, c, e] = [l + w * 0.3, l + w * 0.62, l + w * 0.74]
    p.shape(
      [
        [l, h - 1],
        [l + w - side, h - 1],
        [c, top],
        [a, top],
      ],
      s[tone][0],
    )
    p.shape(
      [
        [l + w - side, h - 1],
        [l + w, h - 1],
        [e, top],
        [c, top],
      ],
      s[tone][2],
    )
    p.box(a, top, e - a, 2.4, s.line)
    p.mast((a + e) / 2, top, 30, 1.6)
  }
  if (roof === 'step') {
    p.tower(l + w * 0.16, h, w * 0.62, h * 0.12, tone, 'plain', seed)
    p.box(l + w * 0.34, h * 1.12, w * 0.24, 7, s[tone][1])
  }
  if (roof === 'plant') p.block(l + w * 0.18, h, w * 0.42, 9, tone, 3)
  if (roof === 'slant') {
    p.shape(
      [
        [l, h - 1],
        [l + w - side, h - 1],
        [l + w - side, h + w * 0.42],
      ],
      s[tone][0],
    )
    p.shape(
      [
        [l + w - side, h - 1],
        [l + w, h - 1],
        [l + w, h + w * 0.36],
        [l + w - side, h + w * 0.42],
      ],
      s[tone][2],
    )
    p.line(
      [
        [l, h],
        [l + w - side, h + w * 0.42],
      ],
      1.4,
      s.edge,
    )
  }
  p.tower(l, 0, w, h, tone, kind, seed, roof !== 'slant' && roof !== 'taper')
}

const leftOf = (district: number) => LEFT + district * DISTRICT_WIDTH
/** The part of the picture that belongs to a district, with the ends of the city. */
export const reach = (district: number): [number, number] => [
  leftOf(district) - (district === 0 ? 300 : 0),
  leftOf(district + 1) + (district === DISTRICTS.length - 1 ? 330 : 0),
]

/** Draws one district. `pen` says for each area whether it has power. */
export function drawDistrict(d: number, pen: (area: number) => Pen) {
  const at = leftOf(d)
  const { back, front, bridges = [], landmark } = DISTRICTS[d]
  const [l, r] = reach(d)
  const end = d === 0 ? MORE[0] : d === DISTRICTS.length - 1 ? MORE[1] : null
  if (end) for (const x of end[1]) draw(pen(x.area), at + end[0], x)
  for (const x of back) draw(pen(x.area), at, x)
  pen(0).mist(l, r - l, 260, 0.55)
  for (const [x, y, w] of bridges) pen(LANDMARK).bridge(at + x, y, w)
  LANDMARKS[d](pen(LANDMARK), at + landmark)
  for (const x of front) draw(pen(x.area), at, x)
  pen(0).mist(l, r - l, 120, 0.3)

  // Street level: a low wall and the edge of the deck, with one line of light. The deck
  // runs on past every district, so only its light changes.
  // A little too wide, so no gap shows where two pictures meet.
  const bare = pen(NO_AREA)
  bare.box(l - 2, -DECK, r - l + 4, DECK, bare.shades.navy[2])
  bare.box(l - 2, 0, r - l + 4, 12, bare.shades.navy[1])
  for (let x = l, i = 0; x < r; x += 64, i++) {
    const p = pen(i % 4)
    const w = Math.min(64, r - x)
    p.box(x - 1, -3, w + 2, 3, p.shades.line)
  }
}

/** Stars. The brighter the city, the fewer can be seen. */
function drawStars(c: CanvasRenderingContext2D, strength: number) {
  const rand = random(77)
  for (let i = 0; i < 170; i++) {
    const [x, y, size] = [rand() * 3200 - 800, 360 + rand() ** 0.7 * 420, 0.6 + rand() ** 3 * 1.1]
    c.fillStyle = `rgba(226, 235, 250, ${(0.25 + rand() * 0.6) * strength})`
    c.beginPath()
    c.arc(x, y, size, 0, Math.PI * 2)
    c.fill()
  }
}

/** Left, height, width and thickness. Lower in the middle, where Echo is. */
const CLOUDS = [
  [-420, 560, 620, 74],
  [60, 640, 460, 52],
  [330, 470, 380, 40],
  [900, 500, 420, 44],
  [1170, 610, 540, 66],
  [1560, 520, 640, 80],
  // A low bank between the far city and the near one
  [-500, 330, 900, 70],
  [420, 290, 760, 54],
  [1120, 340, 960, 72],
]

/** Long night clouds: many soft puffs, flat below and rounder on top, lit from under. */
export function drawClouds(c: CanvasRenderingContext2D, lit: boolean) {
  const rand = random(31)
  for (const [left, height, width, thick] of CLOUDS) {
    for (let i = 0; i < 46; i++) {
      const u = rand()
      // Thin at both ends
      const body = Math.sin(u * Math.PI) ** 0.8
      const x = left + u * width
      const y = height + (rand() * 0.9 - 0.15) * thick * body
      const r = (0.45 + rand() * 0.75) * thick * (0.4 + body * 0.8)
      const under = Math.max(0, 1 - (y - height + thick * 0.2) / thick)
      const color = lit
        ? `${142 + under * 40}, ${162 + under * 26}, ${190 + under * 10}`
        : `${52 + under * 10}, ${68 + under * 8}, ${98}`
      c.save()
      c.translate(x, y)
      c.scale(2.3, 0.62)
      const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
      g.addColorStop(0, `rgba(${color}, 0.1)`)
      g.addColorStop(0.55, `rgba(${color}, 0.045)`)
      g.addColorStop(1, `rgba(${color}, 0)`)
      c.fillStyle = g
      c.fillRect(-r, -r, r * 2, r * 2)
      c.restore()
    }
  }
}

/** The rest of the city, far away in the haze. */
export function drawFar(c: CanvasRenderingContext2D, lit: boolean) {
  drawStars(c, lit ? 0.45 : 0.9)
  const layers = [
    { seed: 5, step: 46, low: 210, high: 250, color: lit ? '#28395A' : '#0D1830' },
    { seed: 9, step: 58, low: 150, high: 210, color: lit ? '#33486D' : '#0F1C36' },
  ]
  for (const { seed, step, low, high, color } of layers) {
    const rand = random(seed)
    for (let x = -700; x < CITY_WIDTH + 700; x += step * (0.7 + rand() * 0.5)) {
      // Lower in the middle, like the front
      const side = Math.min(1, Math.abs(x - CITY_WIDTH / 2) / 760)
      const h = low + rand() * high * (0.35 + 0.65 * side)
      const w = step * (0.6 + rand() * 0.55)
      c.fillStyle = color
      c.fillRect(x, 0, w, h)
      if (rand() > 0.6) c.fillRect(x + w * 0.2, h, w * 0.5, 14)
    }
  }
}
