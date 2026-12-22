import { BufferAttribute, BufferGeometry, Color, ColorManagement, Matrix4, Vector3 } from 'three'

/* Collects simple shapes into one geometry, so the whole city is a single draw
   call. What each surface is, and when it gets power, travels with its corners;
   the shader does the rest. */

const KINDS = { plain: 0, wall: 1, lamp: 2 } as const

/** Bands around the building, single windows, upright strips, or all glass. */
const STYLES = { ribbon: 0, grid: 1, fins: 2, glass: 3 } as const
export type Style = keyof typeof STYLES

export interface Paint {
  /** wall has windows, lamp shines when powered. */
  kind: keyof typeof KINDS
  color: number
  /** Which area it is wired to (district * 4 + area). */
  group: number
  /** Seconds after its area gets power. Can depend on the place. */
  delay?: number | ((x: number, z: number) => number)
  /** Decides which windows are lit, 0..99. */
  seed?: number
  /** How the windows are laid out on a wall. */
  style?: Style
}

export type P3 = [number, number, number]
/** Size of one window with the wall around it. */
type Cell = [number, number]

const COLOR = new Color()
const CELL: Cell = [0.62, 0.66]
/** Bare wall around the windows, in cells. */
const FRAME = 0.18

/** The shader works in screen colors, so nothing may convert them on the way. */
export function rgb(hex: number): P3 {
  const managed = ColorManagement.enabled
  ColorManagement.enabled = false
  COLOR.setHex(hex)
  ColorManagement.enabled = managed
  return [COLOR.r, COLOR.g, COLOR.b]
}

export class Mesher {
  private pos: number[] = []
  private nor: number[] = []
  private col: number[] = []
  /** kind, group, delay */
  private info: number[] = []
  /** x and y on the surface, window style * 100 + seed */
  private face: number[] = []
  private idx: number[] = []
  private frame = new Matrix4()

  /** Everything `draw` adds stands at x, y, z and is turned around the upright axis, then
      tipped forward by `tip`. */
  place(x: number, y: number, z: number, turn: number, draw: () => void, tip = 0) {
    const before = this.frame.clone()
    this.frame.multiply(new Matrix4().makeTranslation(x, y, z))
    this.frame.multiply(new Matrix4().makeRotationY(turn))
    if (tip) this.frame.multiply(new Matrix4().makeRotationX(tip))
    draw()
    this.frame = before
  }

  /** Where the current place is, for things that are not part of the mesh. */
  here(): Matrix4 {
    return this.frame.clone()
  }

  private polygon(points: P3[], paint: Paint, uv: [number, number][], normals?: P3[]) {
    const [a, b, c] = points
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
    const v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
    const flat: P3 = [
      u[1] * v[2] - u[2] * v[1],
      u[2] * v[0] - u[0] * v[2],
      u[0] * v[1] - u[1] * v[0],
    ]
    const first = this.pos.length / 3
    const color = rgb(paint.color)
    const at = new Vector3()
    points.forEach((p, i) => {
      this.pos.push(
        ...at
          .set(...p)
          .applyMatrix4(this.frame)
          .toArray(),
      )
      this.nor.push(
        ...at
          .set(...(normals?.[i] ?? flat))
          .transformDirection(this.frame)
          .toArray(),
      )
      this.col.push(...color)
      const delay = typeof paint.delay === 'function' ? paint.delay(p[0], p[2]) : paint.delay
      this.info.push(KINDS[paint.kind], paint.group, delay ?? 0)
      this.face.push(uv[i][0], uv[i][1], STYLES[paint.style ?? 'grid'] * 100 + (paint.seed ?? 0))
    })
    for (let i = 1; i < points.length - 1; i++) this.idx.push(first, first + i, first + i + 1)
  }

  /** Counter-clockwise, seen from outside. */
  shape(points: P3[], paint: Paint, normals?: P3[]) {
    this.polygon(
      points,
      paint,
      points.map(() => [0, 0]),
      normals,
    )
  }

  /** An upright wall, counter-clockwise from the lower left. Only whole windows fit on it. */
  private wall(a: P3, b: P3, c: P3, d: P3, paint: Paint, cell: Cell) {
    if (paint.kind !== 'wall') return this.shape([a, b, c, d], paint)
    const w = Math.hypot(b[0] - a[0], b[2] - a[2])
    const cols = Math.max(1, Math.round(w / cell[0] - FRAME * 2))
    const rows = Math.max(1, Math.round((d[1] - a[1]) / cell[1] - FRAME * 2))
    const [l, r, t] = [-FRAME, cols + FRAME, rows + FRAME]
    this.polygon([a, b, c, d], paint, [
      [l, l],
      [r, l],
      [r, t],
      [l, t],
    ])
  }

  /** A box standing on `y`. Undersides are never seen and left out. */
  box(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    side: Paint,
    top = side,
    cell = CELL,
  ) {
    this.taper(x, y, z, [w, d], [w, d], h, side, top, cell)
  }

  /** A box that is wider or narrower at the top. */
  taper(
    x: number,
    y: number,
    z: number,
    [w0, d0]: [number, number],
    [w1, d1]: [number, number],
    h: number,
    side: Paint,
    top = side,
    cell = CELL,
  ) {
    const corners = (w: number, d: number, up: number): P3[] => [
      [x - w / 2, up, z + d / 2],
      [x + w / 2, up, z + d / 2],
      [x + w / 2, up, z - d / 2],
      [x - w / 2, up, z - d / 2],
    ]
    const [low, high] = [corners(w0, d0, y), corners(w1, d1, y + h)]
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4
      this.wall(low[i], low[j], high[j], high[i], side, cell)
    }
    this.shape(high, top.kind === 'wall' ? { ...top, kind: 'plain' } : top)
  }

  /** An upright cylinder or cone with `n` sides, radius r0 below and r1 on top. Many sides
      look round. */
  prism(
    x: number,
    y: number,
    z: number,
    n: number,
    r0: number,
    r1: number,
    h: number,
    side: Paint,
    top = side,
    turn = 0,
  ) {
    const angle = (i: number) => (i / n) * Math.PI * 2 + turn
    const at = (i: number, r: number, up: number): P3 => [
      x + Math.cos(angle(i)) * r,
      up,
      z - Math.sin(angle(i)) * r,
    ]
    const out = (i: number): P3 => [Math.cos(angle(i)) * h, r0 - r1, -Math.sin(angle(i)) * h]
    for (let i = 0; i < n; i++) {
      const [a, b] = [out(i), out(i + 1)]
      if (side.kind === 'wall') {
        this.wall(
          at(i, r0, y),
          at(i + 1, r0, y),
          at(i + 1, r1, y + h),
          at(i, r1, y + h),
          side,
          CELL,
        )
        continue
      }
      this.shape(
        [at(i, r0, y), at(i + 1, r0, y), at(i + 1, r1, y + h), at(i, r1, y + h)],
        side,
        n >= 12 ? [a, b, b, a] : undefined,
      )
    }
    if (r1 > 0.05)
      this.shape(
        Array.from({ length: n }, (_, i) => at(i, r1, y + h)),
        top.kind === 'wall' ? { ...top, kind: 'plain' } : top,
      )
  }

  /** A straight bar between two points: cables, struts, rails. */
  bar(a: P3, b: P3, thick: number, paint: Paint) {
    const along = new Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize()
    const side = new Vector3(0, 1, 0).cross(along)
    if (side.lengthSq() < 1e-4) side.set(1, 0, 0)
    side.normalize()
    const up = along.clone().cross(side)
    const corner = (p: P3, s: number, u: number): P3 => [
      p[0] + (side.x * s + up.x * u) * (thick / 2),
      p[1] + (side.y * s + up.y * u) * (thick / 2),
      p[2] + (side.z * s + up.z * u) * (thick / 2),
    ]
    const ring: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ]
    ring.forEach(([s0, u0], i) => {
      const [s1, u1] = ring[(i + 1) % 4]
      this.shape(
        [corner(a, s0, u0), corner(a, s1, u1), corner(b, s1, u1), corner(b, s0, u0)],
        paint,
      )
    })
    this.shape(
      ring.map(([s, u]) => corner(a, -s, u)),
      paint,
    )
    this.shape(
      ring.map(([s, u]) => corner(b, s, u)),
      paint,
    )
  }

  build(): BufferGeometry {
    const g = new BufferGeometry()
    const set = (name: string, data: number[], size: number) =>
      g.setAttribute(name, new BufferAttribute(new Float32Array(data), size))
    set('position', this.pos, 3)
    set('normal', this.nor, 3)
    set('aColor', this.col, 3)
    set('aInfo', this.info, 3)
    set('aFace', this.face, 3)
    g.setIndex(this.idx)
    return g
  }
}
