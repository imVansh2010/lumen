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
        styles: ['plain', 'plain', 'band'],
        tops: ['crown', 'plant'],
        clear: [[-11, 11, 12, 27]],
      })
      const [w, d] = [4.4, 3.3]
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 9; i++) {
          const x = -8.8 + i * (w / 2)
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
          m.shape(tip, k.paint(up ? C.steel : C.navy, x, z))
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
      for (const x of [-9.6, 9.6]) {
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
        styles: ['plain', 'plain', 'rooms'],
        tops: ['crown', 'plant', 'pad'],
        clear: [[-9.5, 9.5, 15, 24]],
      })
      for (const z of [16.2, 20.4, 24.6]) {
        m.box(0, 0, z, 19, 1.7, 3.2, k.wall(C.steel, 0, z, 'plain', z * 3))
        // Round glass, with a line of light along the top
        const N = 10
        const at = (j: number): [number, number] => {
          const a = (j / N) * Math.PI
          return [1.7 + Math.sin(a) * 1.3, z + Math.cos(a) * 1.6]
        }
        for (let i = 0; i < N; i++) {
          const [[y0, z0], [y1, z1]] = [at(i), at(i + 1)]
          m.shape(
            [
              [-9.5, y0, z0],
              [9.5, y0, z0],
              [9.5, y1, z1],
              [-9.5, y1, z1],
            ],
            k.paint(C.pale, 0, z),
          )
        }
        for (const side of [-1, 1]) {
          const end = Array.from({ length: N + 1 }, (_, j): P3 => [side * 9.5, ...at(j)])
          m.shape(side > 0 ? end : end.reverse(), k.lamp(LIGHT.blue, side * 9, z))
        }
        m.box(0, 2.96, z, 19, 0.1, 0.4, k.lamp(LIGHT.white, 0, z))
      }
    },
    (k) => {
      k.blocks({
        seed: 33,
        low: 12,
        high: 27,
        styles: ['plain', 'plain', 'plain', 'plain', 'band', 'line'],
        tops: ['taper', 'crown', 'step'],
      })
      k.bridge([-6.4, 8, 12.4], [0, 8, 12.4])
    },
  ],
  // A tapering tower in a net of triangles
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [14, 2.6, 14], { style: 'plain', top: 'flat' })
    const H = 44
    const SIDES = 8
    const ROWS = 6
    const r = (u: number) => 5.6 - 2.7 * u ** 1.4 + 0.5 * Math.sin(u * Math.PI)
    for (let i = 0; i < ROWS; i++) {
      const [a, b] = [i / ROWS, (i + 1) / ROWS]
      const wall = k.wall(C.navy, 0, 0, 'plain', 20 + i * 3)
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
          m.bar(at(row, i), at(row + 1, next), 0.36, k.paint(C.white, 0, 0))
    m.prism(0, 3 + H, 0, 24, 3.2, 3.2, 0.5, k.lamp(LIGHT.white, 0, 0, H), k.paint(C.pale, 0, 0))
    m.box(0, 3.5 + H, 0, 0.2, 5, 0.2, k.paint(C.white, 0, 0))
  },
}
