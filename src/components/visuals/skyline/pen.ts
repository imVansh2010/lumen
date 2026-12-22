import { random } from '../city/random'

/* Draws buildings. Heights go up from the ground, and light comes from the upper
   left: a building shows its front and, on the right, a narrow darker side. */

export type Tone = 'steel' | 'navy' | 'pale'
/** A front is one smooth sheet of glass with at most one kind of light on it: nothing,
    a few rooms, one bright floor, or one upright line. */
export type Facade = 'plain' | 'rooms' | 'band' | 'line'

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
  /** Warning light on the tip of a mast. */
  beacon: string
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
  beacon: '#3A2434',
}
const LIT: Shades = {
  steel: ['#314664', '#4B658B', '#1D2C45'],
  navy: ['#2B3F5E', '#445D82', '#1F304B'],
  pale: ['#7F92AE', '#A3B5CF', '#46587A'],
  edge: '#93A9C8',
  glass: '#18263E',
  panes: ['#FBFCFF', '#E6EEFA', '#BACCE6'],
  farPanes: ['#9DB2CF', '#8299BA', '#6C84A8'],
  mist: '112, 132, 166',
  line: '#EEF4FF',
  beacon: '#FF5B5B',
}

/** One room, with the wall around it. */
const ROOM = [11, 14]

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

  /** A block with a front, a side and, without a roof on top, a bright edge. */
  block(
    x: number,
    y: number,
    w: number,
    h: number,
    tone: Tone,
    side = Math.min(14, w * 0.2),
    edge = true,
  ) {
    this.box(x, y, w - side, h, this.front(tone, y, y + h))
    this.box(x + w - side, y, side, h, this.shades[tone][2])
    if (edge) this.box(x, y + h - 1.4, w - side, 1.4, this.shades.edge)
  }

  /** The light on a front. Most of the wall stays empty on purpose: with windows all over,
      the skyline turns into a field of stripes. */
  accent(x: number, y: number, w: number, h: number, kind: Facade, seed: number, far = false) {
    const pane = this.lit ? (far ? this.shades.farPanes : this.shades.panes)[1] : this.shades.glass
    if (kind === 'band') this.box(x, y + h * 0.8, w, 5, pane)
    if (kind === 'line') this.box(x + w * 0.24, y + h * 0.16, 3, h * 0.76, pane)
    if (kind !== 'rooms' || !this.lit) return
    const rand = random(seed)
    const cols = Math.max(2, Math.floor((w - 10) / ROOM[0]))
    const left = x + (w - cols * ROOM[0]) / 2
    const floors = Math.floor((h - 30) / ROOM[1])
    // Three small groups of rooms, one in each third of the building
    for (let i = 0; i < 3; i++) {
      const wide = Math.min(cols, 2 + Math.floor(rand() * 2))
      const col = Math.floor(rand() * (cols - wide + 1))
      const floor = Math.floor(((i + rand() * 0.8) / 3) * floors)
      for (let r = 0; r < 2; r++)
        for (let k = 0; k < wide - r; k++)
          this.box(
            left + (col + k) * ROOM[0] + 2.5,
            y + 22 + (floor + r) * ROOM[1],
            ROOM[0] - 5,
            ROOM[1] - 6,
            pane,
          )
    }
  }

  /** The usual: a block with its light. Navy ones stand in the back row. */
  tower(
    x: number,
    y: number,
    w: number,
    h: number,
    tone: Tone,
    kind: Facade,
    seed: number,
    edge = true,
  ) {
    const side = Math.min(14, w * 0.2)
    this.block(x, y, w, h, tone, side, edge)
    this.accent(x, y, w - side, h, kind, seed, tone === 'navy')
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
    this.beacon(x, y + h)
  }

  /** The red light that warns aircraft. */
  beacon(x: number, y: number, r = 2.8) {
    const { c } = this
    c.fillStyle = this.shades.beacon
    c.beginPath()
    c.arc(x, y + r * 0.6, r, 0, Math.PI * 2)
    c.fill()
  }
}
