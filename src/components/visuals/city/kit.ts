import { Group, Mesh, type Material } from 'three'
import { Mesher, type Paint, type Style } from './mesher'
import { random } from './random'

/* What the six districts are built from: one family of steel colors, and the
   buildings and street furniture they share. */

export const C = {
  ink: 0x101b32,
  deck: 0x1f3050,
  road: 0x14213a,
  navy: 0x2c4470,
  steel: 0x446494,
  pale: 0x88a5cd,
  white: 0xcfdef2,
}
export const LIGHT = { white: 0xf0f7ff, blue: 0x9cc8ff, deep: 0x3f7fe0 }

/** Something that moves. `s` is seconds since its area got power, below zero while it waits. */
export interface Mover {
  group: number
  move: (s: number) => void
}

export const ease = (s: number, seconds: number) => {
  const u = Math.max(0, Math.min(1, s / seconds))
  return u * u * u * (u * (u * 6 - 15) + 10)
}

type Size = [number, number, number]
type Top = 'plant' | 'crown' | 'step' | 'taper' | 'pad' | 'flat'

export interface Look {
  color?: number
  style?: Style
  top?: Top
  seed?: number
}

/** A district's usual buildings: how tall, and what they look like. */
interface Blocks {
  seed: number
  low: number
  high: number
  styles: Style[]
  tops: Top[]
  /** The side that is closest to the viewer. Buildings stay low there. */
  near?: 1 | -1
  /** Kept free for something special: left, right, near, far. */
  clear?: [number, number, number, number][]
}

/** The light takes this long to reach the edge of an area, per unit of distance. */
const SPREAD = 0.045
const CLIMB = 0.03

/** Half the width of the deck, measured to the middle of its sides. */
export const DECK = 28.6
/** Streets are this far apart. */
const LOT: [number, number] = [4.9, 4.7]

/** Whether a spot in one of the three places is clear of its avenues and the edge. */
const inside = (x: number, z: number) => {
  const side = Math.abs(x)
  return side < z * 1.73 - 6.4 && z < DECK - 2.9 && side * 0.866 + z * 0.5 < DECK - 3.4
}

/** Builds one area. All positions are inside that area. */
export class Kit {
  readonly root = new Group()

  constructor(
    readonly m: Mesher,
    private movers: Mover[],
    private material: Material,
    readonly group: number,
    /** Where the light lands. It spreads from here. */
    private from: { x: number; z: number },
  ) {
    this.root.applyMatrix4(m.here())
  }

  /** When the light gets to a place. */
  private late(x: number, z: number, y = 0) {
    return Math.hypot(x - this.from.x, z - this.from.z) * SPREAD + y * CLIMB
  }

  /** A painted surface that gets its color back when the light reaches x, z. */
  paint(color: number, x: number, z: number): Paint {
    return { kind: 'plain', color, group: this.group, delay: this.late(x, z) }
  }
  lamp(color: number, x: number, z: number, y = 0): Paint {
    return { kind: 'lamp', color, group: this.group, delay: this.late(x, z, y) + 0.1 }
  }
  wall(color: number, x: number, z: number, style: Style, seed: number): Paint {
    return { ...this.paint(color, x, z), kind: 'wall', style, seed: Math.abs(seed) % 100 }
  }
  /** A surface wide enough that the light can be seen crossing it. */
  ground(color: number): Paint {
    return { kind: 'plain', color, group: this.group, delay: (x, z) => this.late(x, z) }
  }

  /** A part that moves on its own. */
  mover(draw: (part: Mesher) => void, move: (mesh: Mesh, s: number) => void) {
    const part = new Mesher()
    draw(part)
    const mesh = new Mesh(part.build(), this.material)
    this.root.add(mesh)
    this.movers.push({ group: this.group, move: (s) => move(mesh, s) })
  }

  /** A tower on a wider base with shops, and machines or light on its roof. */
  tower(
    x: number,
    z: number,
    [w, h, d]: Size,
    { color = C.steel, style = 'grid', top = 'plant', seed = x * 7.3 + z * 3.1 }: Look = {},
    y = 0,
  ) {
    const { m } = this
    const wall = this.wall(color, x, z, style, seed)
    const [dark, edge] = [this.paint(C.navy, x, z), this.paint(C.pale, x, z)]
    if (!y) {
      m.box(x, 0, z, w + 0.5, 0.5, d + 0.5, this.lamp(LIGHT.blue, x, z))
      m.box(x, 0.5, z, w + 0.7, 0.22, d + 0.7, edge, dark)
      y = 0.72
    }
    const roof = y + h
    m.box(x, y, z, w, h, d, wall, dark)
    m.box(x, roof, z, w + 0.12, 0.14, d + 0.12, edge, dark)
    const up = roof + 0.14
    if (top === 'plant') {
      m.box(x - w * 0.12, up, z - d * 0.1, w * 0.5, 0.55, d * 0.46, dark, edge)
      m.box(x + w * 0.28, up, z + d * 0.2, w * 0.2, 0.32, d * 0.26, edge)
    }
    if (top === 'crown') {
      m.box(x, up, z, w * 0.9, 0.7, d * 0.9, dark)
      m.box(x, up + 0.7, z, w * 0.94, 0.16, d * 0.94, this.lamp(LIGHT.white, x, z, h), dark)
    }
    if (top === 'step') {
      m.box(x, up, z, w * 0.68, h * 0.2, d * 0.68, wall, dark)
      m.box(x, up + h * 0.2, z, w * 0.3, 0.5, d * 0.3, edge)
    }
    if (top === 'taper') {
      m.taper(x, up, z, [w, d], [w * 0.4, d * 0.4], h * 0.24, wall, dark)
      m.box(x, up + h * 0.24, z, w * 0.4, 0.14, d * 0.4, this.lamp(LIGHT.white, x, z, h))
      m.box(x, up + h * 0.24, z, 0.1, 2.2, 0.1, edge)
    }
    if (top === 'pad') {
      m.prism(x, up, z, 24, w * 0.3, w * 0.52, 0.3, dark, edge)
      m.prism(x, up + 0.3, z, 24, w * 0.4, w * 0.4, 0.05, this.lamp(LIGHT.blue, x, z, h), dark)
    }
  }

  /** Fills the place with street blocks. */
  blocks({ seed, low, high, styles, tops, near, clear = [] }: Blocks) {
    const rand = random(seed)
    for (let row = 0; row < 4; row++)
      for (let i = -4; i <= 4; i++) {
        const x = (i + (row % 2) * 0.5) * LOT[0]
        const z = 11.9 + row * LOT[1]
        const [a, b, c, d, e] = [rand(), rand(), rand(), rand(), rand()]
        if (!inside(x, z)) continue
        if (clear.some(([l, r, n, f]) => x > l - 2 && x < r + 2 && z > n - 2 && z < f + 2)) continue
        // Taller toward the landmark
        const tall = (low + (high - low) * a * a) * (1.12 - row * 0.1)
        const h = near && x * near > 7 ? Math.min(tall, 2.6 + a * 1.4) : tall
        this.tower(x, z, [3.1 + b * 0.9, h, 3 + c * 0.8], {
          color: [C.steel, C.navy, C.steel, C.pale][Math.floor(d * 4)],
          style: styles[Math.floor(e * styles.length)],
          top: tops[Math.floor(b * 97) % tops.length],
          seed: seed + i * 13 + row * 31,
        })
      }
  }

  /** A walkway between two towers, high above the street. */
  bridge(a: Size, b: Size) {
    const mid: [number, number] = [(a[0] + b[0]) / 2, (a[2] + b[2]) / 2]
    this.m.bar(a, b, 0.8, this.paint(C.pale, ...mid))
    const low = (p: Size): Size => [p[0], p[1] + 0.12, p[2]]
    this.m.bar(low(a), low(b), 0.84, this.lamp(LIGHT.white, ...mid, a[1]))
  }

  /** A line of light in the ground. */
  strip(x: number, z: number, w: number, d: number, color = LIGHT.blue) {
    this.m.box(x, 0.02, z, w, 0.06, d, this.lamp(color, x, z))
  }

  /** A slim tower of struts. */
  mast(x: number, y: number, z: number, h: number, wide = 0.7) {
    const p = this.paint(C.pale, x, z)
    const { m } = this
    const FLOORS = Math.max(2, Math.round(h / 1.8))
    const r = (k: number) => wide * (1 - (k / FLOORS) * 0.75)
    const corners = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    for (let k = 0; k < FLOORS; k++) {
      const [y0, y1] = [y + (k * h) / FLOORS, y + ((k + 1) * h) / FLOORS]
      corners.forEach(([cx, cz], i) => {
        const [nx, nz] = corners[(i + 1) % 4]
        const foot: Size = [x + cx * r(k), y0, z + cz * r(k)]
        m.bar(foot, [x + cx * r(k + 1), y1, z + cz * r(k + 1)], 0.13, p)
        m.bar(foot, [x + nx * r(k + 1), y1, z + nz * r(k + 1)], 0.08, p)
      })
    }
    m.box(x, y + h, z, 0.3, 0.4, 0.3, this.lamp(LIGHT.white, x, z, h))
  }

  /** A dish, looking up. */
  dish(x: number, y: number, z: number, r: number, turn: number, tip = 0.75) {
    const { m } = this
    m.prism(x, y, z, 12, r * 0.3, r * 0.2, r * 0.8, this.paint(C.navy, x, z))
    m.place(
      x,
      y + r * 0.9,
      z,
      turn,
      () => {
        m.prism(
          0,
          0,
          0,
          28,
          r * 0.25,
          r,
          r * 0.34,
          this.paint(C.pale, x, z),
          this.paint(C.white, x, z),
        )
        m.prism(0, r * 0.345, 0, 28, r * 0.88, r * 0.88, 0.02, this.paint(C.steel, x, z))
        m.bar([0, r * 0.3, 0], [0, r * 0.9, 0], 0.09, this.paint(C.pale, x, z))
        m.box(0, r * 0.88, 0, 0.22, 0.22, 0.22, this.lamp(LIGHT.white, x, z))
      },
      tip,
    )
  }
}
