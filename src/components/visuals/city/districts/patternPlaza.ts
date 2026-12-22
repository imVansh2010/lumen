import { C, LIGHT } from '../kit'
import type { P3 } from '../mesher'
import type { District } from './types'

/* A big open square with an inlaid floor, arcades beside it and offices behind it. */

export const patternPlaza: District = {
  top: 52,
  places: [
    // The plaza
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 3,
        low: 4,
        high: 9,
        styles: ['glass', 'ribbon'],
        tops: ['crown', 'plant'],
        clear: [[-11, 11, 12, 27]],
      })
      const [w, d] = [2.2, 1.9]
      const tones = [C.pale, C.steel, C.white, C.navy]
      for (let row = 0; row < 7; row++)
        for (let i = 0; i < 19; i++) {
          const x = -9.9 + i * (w / 2)
          const z = 12.6 + row * d
          const up = (i + row) % 2 === 0
          const tip: P3[] = up
            ? [
                [x - w / 2, 0.06, z + d],
                [x + w / 2, 0.06, z + d],
                [x, 0.06, z],
              ]
            : [
                [x + w / 2, 0.06, z],
                [x - w / 2, 0.06, z],
                [x, 0.06, z + d],
              ]
          m.shape(tip, k.paint(tones[(Math.floor(i / 2) + row * 3 + (up ? 0 : 1)) % 4], x, z))
        }
      // Pools with a line of light, and a roof on thin posts
      for (const [x, z] of [
        [-5.4, 18],
        [5.4, 21.4],
      ]) {
        m.box(x, 0.06, z, 5.4, 0.36, 3, k.paint(C.white, x, z), k.lamp(LIGHT.deep, x, z))
        m.box(x, 0.42, z, 4.6, 0.02, 2.2, k.lamp(LIGHT.blue, x, z))
      }
      m.box(4.6, 3, 15.6, 9, 0.24, 3, k.paint(C.white, 4.6, 15.6))
      m.box(4.6, 2.92, 15.6, 8.6, 0.08, 2.6, k.lamp(LIGHT.white, 4.6, 15.6))
      for (const x of [0.6, 4.6, 8.6]) m.box(x, 0, 15.6, 0.18, 3, 0.18, k.paint(C.pale, x, 15.6))
      for (const x of [-9.6, -3.2, 3.2, 9.6]) {
        m.box(x, 0, 26, 0.16, 3.2, 0.16, k.paint(C.pale, x, 26))
        m.box(x, 3.2, 26, 0.5, 0.14, 0.5, k.lamp(LIGHT.white, x, 26))
      }
    },
    // Arcades: long glass roofs over the shops
    (k) => {
      const { m } = k
      k.blocks({
        near: -1,
        seed: 21,
        low: 5,
        high: 12,
        styles: ['glass', 'grid'],
        tops: ['crown', 'plant', 'pad'],
        clear: [[-9.5, 9.5, 15, 24]],
      })
      for (const z of [16.2, 20.4, 24.6]) {
        m.box(0, 0, z, 19, 1.7, 3.2, k.wall(C.steel, 0, z, 'glass', z * 3))
        const N = 6
        for (let i = 0; i < N; i++) {
          const at = (j: number): [number, number] => {
            const a = (j / N) * Math.PI
            return [1.7 + Math.sin(a) * 1.3, z + Math.cos(a) * 1.6]
          }
          const [[y0, z0], [y1, z1]] = [at(i), at(i + 1)]
          for (let b = 0; b < 8; b++) {
            const l = -9.5 + b * 2.4
            const lit = (b + i) % 2 === 0
            m.shape(
              [
                [l, y0, z0],
                [l + 2.2, y0, z0],
                [l + 2.2, y1, z1],
                [l, y1, z1],
              ],
              lit ? k.lamp(LIGHT.blue, l, z) : k.paint(C.pale, l, z),
            )
          }
        }
      }
    },
    (k) => {
      k.blocks({
        seed: 33,
        low: 12,
        high: 27,
        styles: ['glass', 'ribbon', 'glass', 'fins'],
        tops: ['taper', 'crown', 'step'],
      })
      k.bridge([-9.8, 8, 11.9], [0, 8, 11.9])
    },
  ],
  // A tapering tower in a net of triangles
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [14, 2.6, 14], { style: 'glass', top: 'flat' })
    const H = 44
    const SIDES = 12
    const ROWS = 11
    const r = (u: number) => 5.6 - 2.7 * u ** 1.4 + 0.5 * Math.sin(u * Math.PI)
    for (let i = 0; i < ROWS; i++) {
      const [a, b] = [i / ROWS, (i + 1) / ROWS]
      const wall = k.wall(C.navy, 0, 0, 'ribbon', 20 + i * 3)
      m.prism(0, 3 + a * H, 0, SIDES, r(a) - 0.25, r(b) - 0.25, H / ROWS, wall)
    }
    const at = (row: number, i: number): P3 => {
      const a = ((i + (row % 2) * 0.5) / SIDES) * Math.PI * 2
      const out = r(row / ROWS) + 0.05
      return [Math.cos(a) * out, 3 + (row / ROWS) * H, Math.sin(a) * out]
    }
    for (let row = 0; row < ROWS; row++)
      for (let i = 0; i < SIDES; i++)
        for (const next of [i, row % 2 ? i + 1 : i - 1])
          m.bar(at(row, i), at(row + 1, next), 0.3, k.paint(C.white, 0, 0))
    m.prism(0, 3 + H, 0, 24, 3.2, 3.2, 0.5, k.lamp(LIGHT.white, 0, 0, H), k.paint(C.pale, 0, 0))
    m.box(0, 3.5 + H, 0, 0.2, 5, 0.2, k.paint(C.white, 0, 0))
  },
}
