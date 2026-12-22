import { random } from '../city/random'
import { AREAS, LANDMARK } from '../city/shows'
import { LANDMARKS } from './landmarks'
import type { Facade, Pen, Tone } from './pen'

/* The skyline, in units of one pixel on a 1600 x 900 screen. Six districts stand side
   by side in station order. It is low in the middle, where Echo is. */

export const CITY_WIDTH = 1600
const DISTRICT_WIDTH = 256
const LEFT = (CITY_WIDTH - DISTRICT_WIDTH * LANDMARKS.length) / 2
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
  roof?: 'step' | 'mast' | 'slant' | 'plant' | 'crown' | 'taper'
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
    bridges: [
      [72, 132, 24],
      [204, 186, 12],
    ],
    back: [
      b(4, 50, 318, 0, 'navy', 'ribbon', 'plant'),
      b(62, 44, 372, 1, 'navy', 'ribbon', 'taper'),
      b(204, 48, 316, 2, 'navy', 'fins', 'crown'),
    ],
    front: [
      b(0, 74, 168, 0, 'steel', 'grid', 'plant'),
      b(76, 24, 92, 1, 'pale', 'ribbon'),
      b(212, 40, 208, 2, 'steel', 'ribbon', 'slant'),
    ],
  },
  {
    landmark: 128,
    bridges: [
      [60, 178, 22],
      [172, 120, 24],
    ],
    back: [
      b(2, 46, 352, 0, 'navy', 'grid', 'slant'),
      b(54, 40, 268, 1, 'navy', 'ribbon', 'plant'),
      b(186, 50, 300, 2, 'navy', 'ribbon', 'taper'),
    ],
    front: [
      b(4, 58, 226, 0, 'steel', 'fins', 'crown'),
      b(192, 62, 178, 1, 'pale', 'glass', 'plant'),
      b(62, 14, 70, 2, 'steel', 'ribbon'),
    ],
  },
  {
    landmark: 126,
    back: [
      b(4, 52, 250, 0, 'navy', 'ribbon', 'step'),
      b(66, 34, 206, 1, 'navy', 'grid'),
      b(196, 52, 232, 2, 'navy', 'grid', 'plant'),
    ],
    front: [
      b(2, 56, 146, 0, 'pale', 'ribbon', 'plant'),
      b(192, 28, 188, 1, 'steel', 'fins', 'slant'),
      b(222, 32, 112, 2, 'steel', 'grid'),
    ],
  },
  {
    landmark: 128,
    bridges: [[46, 96, 28]],
    back: [
      b(4, 44, 218, 0, 'navy', 'grid', 'plant'),
      b(54, 44, 262, 1, 'navy', 'fins', 'slant'),
      b(200, 48, 262, 2, 'navy', 'ribbon', 'taper'),
    ],
    front: [
      b(2, 48, 128, 0, 'steel', 'glass'),
      b(196, 58, 196, 1, 'steel', 'ribbon', 'crown'),
      b(50, 12, 60, 2, 'pale', 'ribbon'),
    ],
  },
  {
    landmark: 130,
    bridges: [
      [-4, 160, 56],
      [204, 210, 12],
    ],
    back: [
      b(2, 44, 296, 0, 'navy', 'fins', 'step'),
      b(108, 44, 388, 1, 'navy', 'ribbon', 'taper'),
      b(214, 40, 336, 2, 'navy', 'ribbon', 'slant'),
    ],
    front: [
      b(2, 46, 184, 0, 'pale', 'grid', 'plant'),
      b(212, 42, 236, 1, 'steel', 'fins', 'crown'),
    ],
  },
  {
    landmark: 118,
    bridges: [[52, 168, 30]],
    back: [
      b(4, 48, 366, 0, 'navy', 'ribbon', 'taper'),
      b(178, 50, 412, 1, 'navy', 'grid', 'plant'),
      b(230, 24, 300, 2, 'navy', 'fins'),
    ],
    front: [
      b(2, 54, 250, 0, 'steel', 'glass', 'slant'),
      b(182, 40, 288, 1, 'steel', 'ribbon', 'crown'),
      b(222, 34, 172, 2, 'pale', 'grid', 'plant'),
    ],
  },
]

/** The city goes on past both ends for very wide screens. */
const MORE: [number, Building[]][] = [
  [
    -300,
    [
      b(0, 62, 214, 0, 'navy', 'grid', 'plant'),
      b(70, 48, 296, 1, 'navy', 'ribbon', 'step'),
      b(124, 70, 180, 2, 'steel', 'fins', 'slant'),
      b(200, 54, 332, 0, 'navy', 'glass', 'plant'),
      b(260, 70, 240, 1, 'steel', 'ribbon', 'step'),
    ],
  ],
  [
    DISTRICT_WIDTH,
    [
      b(4, 60, 318, 1, 'navy', 'fins', 'step'),
      b(70, 52, 226, 2, 'steel', 'grid', 'plant'),
      b(128, 66, 286, 0, 'navy', 'ribbon', 'slant'),
      b(200, 48, 204, 1, 'steel', 'glass'),
      b(254, 74, 262, 2, 'navy', 'grid', 'step'),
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
    for (let y = h + 6; y < top - 8; y += 9) {
      const u = (y - h) / (top - h)
      const [from, to] = [l + 4 + (a - l) * u, l + w - side - 4 - (l + w - side - c) * u]
      p.box(from, y, to - from, 4.4, p.lit ? s.farPanes[Math.floor(y / 27) % 3] : s.glass)
    }
    p.box(a, top, e - a, 2.4, s.line)
    p.mast((a + e) / 2, top, 30, 1.6)
  }
  if (roof === 'step') {
    p.tower(l + w * 0.16, h, w * 0.62, h * 0.12, tone, kind, seed + 1)
    p.box(l + w * 0.34, h * 1.12, w * 0.24, 7, s[tone][1])
  }
  if (roof === 'plant') p.block(l + w * 0.18, h, w * 0.42, 9, tone, 3)
  if (roof === 'mast') p.mast(l + w * 0.4, h, h * 0.13)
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
  p.tower(l, 0, w, h, tone, kind, seed)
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

  // Street level: arcades with one long shop window, and the edge of the deck. The
  // streets run on past every district, so only their lights change.
  const { shades: bare } = pen(NO_AREA)
  for (let x = l, i = 0; x < r; x += 64, i++) {
    const p = pen(i % 4)
    const w = Math.min(64, r - x)
    p.box(x, 0, w, 15, bare.navy[1])
    p.box(x, 14, w, 1.4, bare.edge)
    p.box(x + 3, 3, w - 6, 6.4, p.lit ? p.shades.panes[1] : p.shades.glass)
    p.box(x, -DECK, w, DECK, bare.navy[2])
    p.box(x, -5, w, 5, bare.steel[1])
    p.box(x, -12, w, 2, p.shades.line)
    // Elevated rail
    p.box(x + 28, 14, 5, 30, bare.steel[2])
    p.box(x, 42, w, 7, bare.pale[1])
    p.box(x, 49, w, 1.4, bare.edge)
    p.box(x, 40, w, 2, p.shades.line)
  }
}

/** The rest of the city, far away in the haze. */
export function drawFar(c: CanvasRenderingContext2D, lit: boolean) {
  const layers = [
    { seed: 5, step: 46, low: 210, high: 250, color: lit ? '#1D3866' : '#0D1830' },
    { seed: 9, step: 58, low: 150, high: 210, color: lit ? '#24457B' : '#0F1C36' },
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
      if (rand() > 0.7) c.fillRect(x + w * 0.45, h, 2, 26 + rand() * 30)
      if (rand() > 0.6) c.fillRect(x + w * 0.2, h, w * 0.5, 14)
      if (!lit) continue
      c.fillStyle = 'rgba(150, 192, 245, 0.34)'
      for (let y = 16 + rand() * 20; y < h - 10; y += 12 + Math.floor(rand() * 3) * 12)
        c.fillRect(x + 4, y, (w - 8) * (0.4 + rand() * 0.6), 2.6)
    }
  }
}
