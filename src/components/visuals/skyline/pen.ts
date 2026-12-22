import { random } from '../city/random'

/* Draws buildings. Heights go up from the ground, and light comes from the upper
   left: a building shows its front and, on the right, a narrow darker side. */

export type Tone = 'steel' | 'navy' | 'pale'
export type Facade = 'ribbon' | 'fins' | 'grid' | 'glass'

interface Shades {
  /** Front of a building at the roof and at the street, then its side. */
  steel: [string, string, string]
  navy: [string, string, string]
  pale: [string, string, string]
  edge: string
  glass: string
  /** Lit windows, and those of the row behind. */
  panes: string[]
  farPanes: string[]
  /** Mist between the rows. */
  mist: string
  /** Thin lines of light. */
  line: string
}

/** Without power there is only the shape of things. */
export const DARK: Shades = {
  steel: ['#16253F', '#0D172B', '#0A1222'],
  navy: ['#111E36', '#0B1427', '#080F1E'],
  pale: ['#1C2D4A', '#111D34', '#0C1528'],
  edge: '#2A3F63',
  glass: '#0A1324',
  panes: [],
  farPanes: [],
  mist: '18, 32, 60',
  line: '#1B2B47',
}
const LIT: Shades = {
  steel: ['#2B4D84', '#3F6BAC', '#19325C'],
  navy: ['#274882', '#3A63A4', '#1D3869'],
  pale: ['#5F86BF', '#7FA6DB', '#34568C'],
  edge: '#B5D3FA',
  glass: '#152B50',
  panes: ['#F6FAFF', '#D9E9FF', '#A9CDFA'],
  farPanes: ['#8FB4E6', '#7299D2', '#5F86C0'],
  mist: '74, 122, 190',
  line: '#E8F2FF',
}

const FLOOR = 9
/** A floor without windows every so often, for the machines. */
const BLOCK = 15

export class Pen {
  readonly shades: Shades

  constructor(
    readonly c: CanvasRenderingContext2D,
    readonly lit: boolean,
  ) {
    this.shades = lit ? LIT : DARK
  }

  box(x: number, y: number, w: number, h: number, color: string | CanvasGradient) {
    this.c.fillStyle = color
    this.c.fillRect(x, y, w, h)
  }

  shape(points: [number, number][], color: string | CanvasGradient) {
    const { c } = this
    c.fillStyle = color
    c.beginPath()
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.closePath()
    c.fill()
  }

  line(points: [number, number][], width: number, color: string) {
    const { c } = this
    c.strokeStyle = color
    c.lineWidth = width
    c.beginPath()
    points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
    c.stroke()
  }

  /** Front color from the roof (y1) down to the street. */
  front(tone: Tone, y0: number, y1: number): CanvasGradient {
    const g = this.c.createLinearGradient(0, y1, 0, y0)
    g.addColorStop(0, this.shades[tone][0])
    g.addColorStop(1, this.shades[tone][1])
    return g
  }

  /** A block with a front, a side and a bright roof edge. */
  block(x: number, y: number, w: number, h: number, tone: Tone, side = Math.min(14, w * 0.2)) {
    this.box(x, y, w - side, h, this.front(tone, y, y + h))
    this.box(x + w - side, y, side, h, this.shades[tone][2])
    this.box(x, y + h - 1.4, w - side, 1.4, this.shades.edge)
  }

  /** Windows on a front. Tenants rent a few whole floors each, so light comes in bands. */
  windows(x: number, y: number, w: number, h: number, kind: Facade, seed: number, far = false) {
    const rand = random(seed)
    const { glass } = this.shades
    const panes = far ? this.shades.farPanes : this.shades.panes
    const [left, width] = [x + 4, w - 8]
    const floors = Math.floor((h - 12) / FLOOR)
    if (width < 6 || floors < 2) return
    const base = y + 7

    if (kind === 'fins') {
      const bays = Math.max(2, Math.round(width / 7.5))
      const step = width / bays
      for (let f = 0; f < floors; f += BLOCK) {
        const tall = Math.min(BLOCK - 1, floors - f) * FLOOR
        if (tall < FLOOR * 2) break
        for (let b = 0; b < bays; b++) {
          const at = left + b * step + step * 0.24
          this.box(at, base + f * FLOOR, step * 0.52, tall, glass)
          if (!this.lit) continue
          // Each bay is lit up to its own height
          const from = Math.floor(rand() * 3) * FLOOR
          const to = tall - Math.floor(rand() * 4) * FLOOR
          this.box(at, base + f * FLOOR + from, step * 0.52, to - from, panes[b % 4 ? 2 : 1])
        }
      }
      return
    }

    let left_ = 0
    let [from, to, shade] = [0, 1, 0]
    for (let f = 0; f < floors; f++) {
      if (f % BLOCK === BLOCK - 1) continue
      const at = base + f * FLOOR
      if (left_-- <= 0) {
        left_ = 1 + Math.floor(rand() * 3)
        const empty = rand() < 0.2
        const share = [1, 1, 0.7, 0.5][Math.floor(rand() * 4)]
        from = rand() < 0.5 ? 0 : 1 - share
        to = empty ? from : from + share
        shade = Math.floor(rand() * 3)
      }
      if (kind === 'grid') {
        const cols = Math.max(2, Math.round(width / 8))
        const step = width / cols
        for (let i = 0; i < cols; i++) {
          const on = this.lit && (i + 0.5) / cols > from && (i + 0.5) / cols < to
          this.box(left + i * step + step * 0.2, at, step * 0.6, 5.2, on ? panes[shade] : glass)
        }
      } else {
        const tall = kind === 'glass' ? 7 : 4.4
        this.box(left, at, width, tall, glass)
        if (this.lit && to > from)
          this.box(left + width * from, at, width * (to - from), tall, panes[shade])
      }
    }
    if (kind === 'glass') {
      const bays = Math.max(2, Math.round(width / 13))
      for (let b = 1; b < bays; b++)
        this.box(left + (b * width) / bays - 0.5, base, 1, floors * FLOOR, this.shades.steel[2])
    }
  }

  /** The usual: a block with windows. Navy ones stand in the back row. */
  tower(x: number, y: number, w: number, h: number, tone: Tone, kind: Facade, seed: number) {
    const side = Math.min(14, w * 0.2)
    this.block(x, y, w, h, tone, side)
    this.windows(x, y, w - side, h, kind, seed, tone === 'navy')
  }

  /** A walkway between two towers. */
  bridge(x: number, y: number, w: number) {
    this.box(x, y, w, 9, this.shades.pale[1])
    this.box(x, y + 3, w, 3.4, this.lit ? this.shades.panes[0] : this.shades.glass)
    this.box(x, y + 9, w, 1.2, this.shades.edge)
  }

  /** Mist that rises from the street up to `h`. */
  mist(x: number, w: number, h: number, strength: number) {
    const g = this.c.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, `rgba(${this.shades.mist}, ${strength})`)
    g.addColorStop(1, `rgba(${this.shades.mist}, 0)`)
    this.box(x, 0, w, h, g)
  }

  mast(x: number, y: number, h: number, w = 2) {
    this.box(x - w / 2, y, w, h, this.shades.edge)
    this.box(x - w, y + h, w * 2, w * 1.5, this.shades.line)
  }
}
