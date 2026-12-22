import { C, LIGHT } from '../kit'
import type { District } from './types'

/* A publishing campus: printing halls, an archive, newsrooms and the library. */

export const wordWorkshop: District = {
  top: 44,
  places: [
    // Print works: sawtooth roofs, and paper running between rollers
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 8,
        low: 4,
        high: 10,
        styles: ['plain', 'plain', 'rooms', 'band'],
        tops: ['plant', 'flat', 'crown'],
        clear: [[-10, 10, 14, 25]],
      })
      m.box(
        0,
        0,
        16.4,
        20,
        3.4,
        6.2,
        k.wall(C.steel, 0, 16.4, 'plain', 8),
        k.paint(C.navy, 0, 16.4),
      )
      for (let i = 0; i < 5; i++) {
        const x = -8 + i * 4
        const [l, r, n, f] = [x - 1.95, x + 1.95, 13.4, 19.4]
        m.shape(
          [
            [l, 3.4, f],
            [r, 3.4, f],
            [r, 5.2, f],
          ],
          k.paint(C.pale, x, 16),
        )
        m.shape(
          [
            [r, 3.4, n],
            [l, 3.4, n],
            [r, 5.2, n],
          ],
          k.paint(C.pale, x, 16),
        )
        m.shape(
          [
            [l, 3.4, n],
            [l, 3.4, f],
            [r, 5.2, f],
            [r, 5.2, n],
          ],
          k.lamp(LIGHT.blue, x, 16),
        )
        m.shape(
          [
            [r, 3.4, f],
            [r, 3.4, n],
            [r, 5.2, n],
            [r, 5.2, f],
          ],
          k.paint(C.navy, x, 16),
        )
      }
      m.box(0, 0, 23.6, 19, 1, 3.4, k.paint(C.navy, 0, 23.6), k.paint(C.steel, 0, 23.6))
      for (let i = 0; i < 4; i++) {
        const x = -7.5 + i * 5
        m.box(x, 1, 23.6, 0.7, 1.4, 3.2, k.paint(C.white, x, 23.6))
        if (i < 3) m.box(x + 2.5, 1.7, 23.6, 4.3, 0.08, 2.6, k.lamp(LIGHT.white, x, 23.6))
      }
    },
    // Archive: long closed stacks with a slot of light between shelves
    (k) => {
      const { m } = k
      k.blocks({
        near: -1,
        seed: 14,
        low: 4,
        high: 9,
        styles: ['plain', 'plain', 'line', 'rooms'],
        tops: ['flat', 'crown'],
        clear: [[-10.5, 10.5, 14, 26]],
      })
      for (let i = 0; i < 5; i++) {
        const x = -8.8 + i * 4.4
        const h = 5.4 - Math.abs(i - 2) * 0.5
        const z = 19.6
        m.box(x, 0, z, 3.2, h, 11, k.wall(C.steel, x, z, 'plain', i * 7), k.paint(C.pale, x, z))
        m.box(x, h, z, 0.3, 0.08, 10, k.lamp(LIGHT.white, x, z))
      }
    },
    (k) => {
      k.blocks({
        seed: 41,
        low: 10,
        high: 23,
        styles: ['plain', 'plain', 'plain', 'rooms', 'band', 'line'],
        tops: ['step', 'crown', 'plant'],
      })
      k.bridge([-3.2, 8.4, 18.1], [3.2, 8.4, 18.1])
    },
  ],
  // The library: slabs like a stack of books, each pushed to one side
  landmark: (k) => {
    const { m } = k
    const list: [number, number, number, number, number][] = [
      [0, 0, 14, 5.2, 12],
      [1.5, -0.6, 11.6, 5.6, 11],
      [-1.5, 0.6, 12.4, 6, 10],
      [1.2, 0.8, 10.6, 5.2, 10.4],
      [-1, -0.6, 11.2, 5.8, 9],
      [1.2, 0.4, 9.4, 5, 8.6],
    ]
    let y = 0
    list.forEach(([x, z, w, h, d], i) => {
      m.box(0, y, 0, 7, 0.9, 7, k.lamp(LIGHT.blue, 0, 0, y))
      const look = { color: i % 2 ? C.pale : C.steel, style: 'plain' } as const
      k.tower(x, z, [w, h, d], { ...look, top: 'flat', seed: i * 11 }, y + 0.9)
      m.box(x, y + 0.8, z, w, 0.12, d, k.lamp(LIGHT.white, 0, 0, y))
      y += h + 0.9
    })
    m.box(0.8, y + 0.1, 0, 5, 1, 4.4, k.paint(C.navy, 0, 0), k.paint(C.pale, 0, 0))
  },
}
