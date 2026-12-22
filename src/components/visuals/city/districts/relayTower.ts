import { C, LIGHT } from '../kit'
import type { P3 } from '../mesher'
import type { District } from './types'

/* The middle of Lumen, where the power comes from. */

export const relayTower: District = {
  top: 68,
  places: [
    // Power station
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 7,
        low: 5,
        high: 11,
        styles: ['plain', 'plain', 'band', 'rooms'],
        tops: ['plant', 'crown'],
        clear: [[-10, 10, 14, 25]],
      })
      for (const [x, z, r, h] of [
        [-6.6, 16.4, 3.1, 6.4],
        [1, 16.4, 3.1, 7.6],
        [8.2, 17, 2.6, 5.4],
      ]) {
        m.prism(x, 0, z, 36, r, r, h, k.paint(C.steel, x, z), k.paint(C.navy, x, z))
        m.prism(x, h * 0.7, z, 36, r + 0.06, r + 0.06, 0.34, k.lamp(LIGHT.white, x, z, h))
        m.prism(x, h, z, 36, r * 0.86, r * 0.6, 1, k.paint(C.pale, x, z), k.lamp(LIGHT.blue, x, z))
      }
      m.box(0, 0, 23.4, 19, 3, 3.6, k.wall(C.steel, 0, 23.4, 'plain', 71), k.paint(C.navy, 0, 23.4))
      for (const x of [-6.6, 1, 8.2]) m.box(x, 0.6, 20.6, 0.7, 0.7, 2.6, k.paint(C.pale, x, 20.6))
    },
    // Switchyard
    (k) => {
      const { m } = k
      k.blocks({
        near: -1,
        seed: 16,
        low: 4,
        high: 10,
        styles: ['plain', 'plain', 'rooms', 'band'],
        tops: ['plant', 'flat'],
        clear: [[-11, 11, 13, 26]],
      })
      const lines = [15, 23]
      for (const z of lines) {
        for (const x of [-10, 0, 10]) {
          m.taper(x, 0, z, [1, 1], [0.4, 0.4], 6.4, k.paint(C.pale, x, z))
          m.box(x, 5.2, z, 0.4, 0.3, 3.4, k.paint(C.pale, x, z))
          for (const dz of [-1.5, 1.5])
            m.box(x, 4.7, z + dz, 0.3, 0.5, 0.3, k.lamp(LIGHT.white, x, z))
        }
        for (const dz of [-1.5, 1.5])
          for (const l of [-10, 0])
            for (let i = 0; i < 6; i++) {
              const at = (j: number): P3 => [
                l + (j / 6) * 10,
                4.7 - Math.sin((j / 6) * Math.PI) * 0.9,
                z + dz,
              ]
              m.bar(at(i), at(i + 1), 0.1, k.paint(C.pale, l + i * 1.6, z))
            }
      }
      for (let i = 0; i < 3; i++) {
        const [x, z] = [-6.4 + i * 6.4, 19]
        m.box(x, 0, z, 4.2, 2.2, 2.6, k.paint(C.steel, x, z), k.paint(C.navy, x, z))
        m.box(x, 1.4, z, 4.26, 0.2, 2.66, k.lamp(LIGHT.blue, x, z))
      }
    },
    (k) => {
      k.blocks({
        seed: 52,
        low: 14,
        high: 33,
        styles: ['plain', 'plain', 'plain', 'band', 'line'],
        tops: ['taper', 'crown', 'step', 'taper'],
      })
      k.bridge([-6.4, 10, 12.4], [0, 10, 12.4])
    },
  ],
  // The tallest building in Lumen
  landmark: (k) => {
    const { m } = k
    const glass = (seed: number) => k.wall(C.steel, 0, 0, 'plain', seed)
    k.tower(0, 0, [13.6, 5, 13.6], { style: 'plain', top: 'flat' })
    m.taper(0, 5.8, 0, [9.4, 9.4], [3, 3], 46, glass(3), k.paint(C.navy, 0, 0))
    // Four fins of light up to the needle
    for (let i = 0; i < 4; i++)
      m.place(0, 0, 0, (i * Math.PI) / 2, () => {
        m.bar([4.9, 5.8, 0], [1.6, 52, 0], 0.7, k.paint(C.white, 0, 0))
        m.bar([5.26, 5.8, 0], [1.96, 52, 0], 0.16, k.lamp(LIGHT.white, 0, 0, 20))
      })
    for (const [y, r] of [
      [19, 6.4],
      [36, 4.6],
    ]) {
      m.prism(0, y - 0.8, 0, 40, r - 1.4, r, 0.8, k.paint(C.steel, 0, 0))
      m.prism(0, y, 0, 40, r, r, 0.6, k.lamp(LIGHT.white, 0, 0, y))
      m.prism(
        0,
        y + 0.6,
        0,
        40,
        r + 0.2,
        r - 0.4,
        0.5,
        k.paint(C.white, 0, 0),
        k.paint(C.steel, 0, 0),
      )
    }
    m.prism(0, 51.8, 0, 32, 2.8, 2.8, 0.7, k.lamp(LIGHT.white, 0, 0, 50), k.paint(C.pale, 0, 0))
    m.taper(0, 52.5, 0, [1.3, 1.3], [0.16, 0.16], 15, k.paint(C.white, 0, 0))
    k.beacon(0, 67.4, 0, 0.8)
  },
}
