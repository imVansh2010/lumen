import type { Group, Material } from 'three'
import { DISTRICTS } from './districts'
import { C, DECK, Kit, LIGHT, type Mover } from './kit'
import { Mesher, type P3, type Paint } from './mesher'
import { AREAS, LANDMARK } from './shows'

/* Where everything stands. The Relay Tower is in the middle, the other five districts
   are around it, left to right in station order. */

const RING = 74
const RELAY = 5
/** From the middle of a deck to its corners. */
const CORNER = DECK / Math.cos(Math.PI / 6)

export interface Spot {
  x: number
  z: number
}

export const CENTERS: Spot[] = DISTRICTS.map((_, d) => {
  if (d === RELAY) return { x: 0, z: 0 }
  const angle = ((234 - d * 72) * Math.PI) / 180
  return { x: Math.cos(angle) * RING * 1.12, z: -Math.sin(angle) * RING }
})

export const group = (district: number, area: number) => district * AREAS + area

/** How far each place is turned away from the front. */
const TURNS = [-Math.PI / 3, Math.PI / 3, Math.PI]
/** The middle of a place, measured from the landmark. */
const MIDDLE = 18
/** Where the light lands, inside each place. In the back it lands on the side the camera
    comes from, or the towers in front would hide it. */
const LANDINGS: Spot[] = [
  { x: 0, z: MIDDLE },
  { x: 0, z: MIDDLE },
  { x: -11, z: 14.2 },
]

/** The middle of an area, measured from the middle of its district. */
export const middleOf = (area: number): Spot =>
  area === LANDMARK
    ? { x: 0, z: 0 }
    : { x: Math.sin(TURNS[area]) * MIDDLE, z: Math.cos(TURNS[area]) * MIDDLE }

/** Where the light lands in a place, measured from the middle of its district. */
export const landingOf = (area: number): Spot => {
  const { x, z } = LANDINGS[area]
  const [sin, cos] = [Math.sin(TURNS[area]), Math.cos(TURNS[area])]
  return { x: x * cos + z * sin, z: z * cos - x * sin }
}

/** The deck a district stands on: a flat hexagon with machinery underneath. */
function base(m: Mesher, d: number) {
  const plain = (color: number): Paint => ({ kind: 'plain', color, group: group(d, LANDMARK) })
  const [ink, deck, steel] = [plain(C.ink), plain(C.deck), plain(C.navy)]
  m.prism(0, -1, 0, 6, CORNER, CORNER, 1, deck, plain(C.road))
  m.prism(0, -2.4, 0, 6, CORNER - 1.4, CORNER - 1.4, 1.4, ink)
  m.prism(0, -3.2, 0, 6, CORNER - 0.2, CORNER - 0.2, 0.8, steel, deck)
  m.prism(0, -7, 0, 6, CORNER * 0.62, CORNER * 0.9, 3.8, ink)
  m.prism(0, -8, 0, 6, CORNER * 0.66, CORNER * 0.66, 1, deck)
  m.prism(0, -15, 0, 6, CORNER * 0.2, CORNER * 0.42, 7, ink)
  m.prism(0, -40, 0, 6, 3.4, 5, 25, deck)
  for (let i = 0; i < 6; i++)
    m.place(0, 0, 0, (i * Math.PI) / 3, () =>
      m.bar([CORNER * 0.84, -4, 0], [4, -17, 0], 1.3, steel),
    )
}

/** The ground of a place: a third of the hexagon, between two avenues. `out` is how far
    it stays from the edge, `gap` from the avenues. */
function plot(m: Mesher, y: number, out: number, gap: number, paint: Paint) {
  const edge = DECK - out
  const tan = Math.tan(Math.PI / 3)
  // Rows of strips, so the light has corners to cross on
  const half = (z: number) => {
    const avenue = z * tan - gap * 2
    const side = (edge - z * 0.5) / 0.866
    return Math.max(0, Math.min(avenue, side))
  }
  const turn = (edge + gap) / 2
  const stops = [gap / 0.866 + 3, 8, 11, turn, 17.5, 20.5, 23, edge]
  const COLUMNS = 8
  for (let k = 0; k < stops.length - 1; k++) {
    const [z0, z1] = [stops[k], stops[k + 1]]
    for (let i = 0; i < COLUMNS; i++) {
      const at = (z: number, j: number): P3 => [half(z) * ((j / COLUMNS) * 2 - 1), y, z]
      m.shape([at(z1, i), at(z1, i + 1), at(z0, i + 1), at(z0, i)], paint)
    }
  }
}

/** The line of light along the edge of a place. */
function rim(m: Mesher, paint: Paint) {
  const out = CORNER + 0.1
  const at = (deg: number, r: number): P3 => {
    const a = (deg * Math.PI) / 180
    return [Math.sin(a) * r, -0.45, Math.cos(a) * r]
  }
  const points = [at(-59, DECK + 0.12), at(-30, out), at(30, out), at(59, DECK + 0.12)]
  for (let i = 0; i < 3; i++) m.bar(points[i], points[i + 1], 0.42, paint)
}

/** Bridges from the Relay Tower. Each belongs to the landmark of the outer district. */
function bridges(m: Mesher) {
  for (let d = 0; d < RELAY; d++) {
    const c = CENTERS[d]
    const len = Math.hypot(c.x, c.z)
    const from = DECK - 1
    const span = len - from * 2
    const paint = (color: number, kind: Paint['kind'] = 'plain'): Paint => ({
      kind,
      color,
      group: group(d, LANDMARK),
      delay: (_, z) => (span - z) * 0.03,
    })
    m.place((c.x / len) * from, 0, (c.z / len) * from, Math.atan2(c.x, c.z), () => {
      const N = 8
      for (let i = 0; i < N; i++) {
        const z = (span * (i + 0.5)) / N
        m.box(0, -1.4, z, 4.4, 1.3, span / N, paint(C.navy), paint(C.road))
        for (const x of [-2.2, 2.2]) {
          m.box(x, -0.1, z, 0.22, 0.6, span / N, paint(C.steel))
          m.box(x * 1.06, -0.7, z, 0.06, 0.2, span / N, paint(LIGHT.blue, 'lamp'))
        }
        m.box(0, -0.08, z, 0.14, 0.04, (span / N) * 0.6, paint(LIGHT.white, 'lamp'))
      }
    })
  }
}

export interface City {
  movers: Mover[]
  /** Apart from the rest, so they can be hidden with the tower they lead to. */
  bridges: Mesher
  /** They hold the moving parts. */
  roots: Group[]
}

/** Adds the whole city to `m`, with a `pause` after every district. */
export async function planCity(
  m: Mesher,
  material: Material,
  pause: () => Promise<void>,
): Promise<City> {
  const city: City = { movers: [], roots: [], bridges: new Mesher() }
  const kit = (d: number, area: number) => {
    const from = area === LANDMARK ? { x: 0, z: 0 } : LANDINGS[area]
    const k = new Kit(m, city.movers, material, group(d, area), from)
    city.roots.push(k.root)
    return k
  }

  for (const [d, district] of DISTRICTS.entries()) {
    await pause()
    m.place(CENTERS[d].x, 0, CENTERS[d].z, 0, () => {
      base(m, d)
      district.places.forEach((draw, area) =>
        m.place(0, 0, 0, TURNS[area], () => {
          const k = kit(d, area)
          plot(m, 0.12, 1, 1.7, k.ground(C.steel))
          plot(m, 0.16, 1.4, 2.1, k.ground(C.deck))
          rim(m, { ...k.ground(LIGHT.blue), kind: 'lamp' })
          m.place(0, 0.16, 0, 0, () => draw(k))
        }),
      )
      const core = kit(d, LANDMARK)
      // Avenues between the places, all leading to the landmark
      for (const turn of [0, (Math.PI * 2) / 3, (Math.PI * 4) / 3])
        m.place(0, 0, 0, turn, () => {
          for (let i = 0; i < 9; i++) {
            const z = 9 + i * 2.1
            const delay = 0.1 + i * 0.05
            for (const x of [-1.15, 1.15])
              m.box(x, 0.02, z, 0.12, 0.05, 2.1, { ...core.lamp(LIGHT.blue, 0, z), delay })
            m.box(0, 0.02, z, 0.16, 0.05, 1.2, { ...core.lamp(LIGHT.white, 0, z), delay })
          }
        })
      m.place(0, 0.1, 0, 0, () => district.landmark(core))
    })
  }
  bridges(city.bridges)
  return city
}
