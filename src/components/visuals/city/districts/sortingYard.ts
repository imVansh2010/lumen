import { C, LIGHT, ease } from '../kit'
import type { District } from './types'

/* An automated freight hub: containers, sorting halls and towers that file parcels. */

const BOXES = [C.steel, C.pale]

export const sortingYard: District = {
  top: 47,
  places: [
    // Container terminal
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 4,
        low: 4,
        high: 10,
        styles: ['plain', 'plain', 'band', 'rooms'],
        tops: ['plant', 'flat', 'pad'],
        clear: [[-10, 10, 14, 25]],
      })
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 4; i++) {
          const [x, z] = [-7.8 + i * 5, 14.6 + row * 4.4]
          const high = 1 + ((i * 2 + row * 3) % 3)
          for (let y = 0; y < high; y++)
            m.box(x, y * 1.7, z, 4.4, 1.6, 2, k.paint(BOXES[(i + row + y) % 2], x, z))
        }
      for (const z of [16.8, 21.2]) {
        for (const x of [-12, 11.4]) m.box(x, 0, z, 0.5, 7.6, 2.4, k.paint(C.pale, x, z))
        m.box(-0.3, 7.2, z, 24.4, 0.7, 0.7, k.paint(C.pale, 0, z))
        k.mover(
          (p) => {
            p.box(0, 6.5, z, 2.2, 0.8, 1.9, k.paint(C.white, 0, z))
            p.box(0, 5.4, z, 0.12, 1.1, 0.12, k.paint(C.pale, 0, z))
            p.box(0, 4.7, z, 3, 0.8, 1.3, k.paint(C.steel, 0, z))
          },
          (mesh, s) => {
            mesh.position.x = Math.sin(Math.max(0, s) * 0.32 + z) * 7.5
          },
        )
      }
    },
    // Sorting halls
    (k) => {
      const { m } = k
      k.blocks({
        near: -1,
        seed: 9,
        low: 4,
        high: 11,
        styles: ['plain', 'plain', 'band', 'line'],
        tops: ['plant', 'crown'],
        clear: [[-11, 11, 13.5, 24]],
      })
      for (const z of [14.6, 19.4, 24.2]) {
        m.box(0, 0, z, 22, 2.4, 3.6, k.wall(C.steel, 0, z, 'plain', z), k.paint(C.navy, 0, z))
        // Light through the roof, and doors for the trucks
        m.box(0, 2.4, z, 20, 0.3, 1.2, k.paint(C.navy, 0, z), k.lamp(LIGHT.blue, 0, z))
        for (let i = 0; i < 4; i++)
          m.box(-7.8 + i * 5.2, 0, z + 1.85, 2.2, 1.3, 0.12, k.lamp(LIGHT.white, i * 3, z))
      }
    },
    // Freight towers
    (k) => {
      k.blocks({
        seed: 17,
        low: 11,
        high: 26,
        styles: ['plain', 'plain', 'plain', 'line', 'band', 'rooms'],
        tops: ['pad', 'plant', 'crown', 'step'],
      })
      k.bridge([-6.4, 9, 12.4], [6.4, 9, 12.4])
    },
  ],
  // The rack: parcels filed in an open frame, with a crane on top
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [13, 3.6, 13], { style: 'plain', top: 'flat' })
    k.tower(4, 0, [3.4, 34, 9], { color: C.navy, style: 'line', top: 'plant' }, 4.2)
    const [rows, y0, step] = [8, 4.2, 3.9]
    m.box(-1.6, y0, 0, 6.6, rows * step, 7.8, k.paint(C.navy, 0, 0))
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < 4; i++) {
        if ((r * 3 + i * 5) % 7 === 0) continue
        const [x, z] = [-3.5 + (i % 2) * 3.8, i < 2 ? -2.2 : 2.2]
        const paint = k.paint(BOXES[(r + i + Math.floor(i / 2)) % 2], 0, 0)
        m.box(x, y0 + 0.4 + r * step, z, 3.5, step - 0.8, 4.1, paint)
      }
    m.box(-1.6, y0 + rows * step, 0, 7.8, 0.4, 9.2, k.paint(C.pale, 0, 0))
    m.box(-1.6, 36, 0, 1.2, 5.4, 1.2, k.paint(C.pale, 0, 0))
    k.mover(
      (p) => {
        p.box(1.6, 41.4, 0, 17, 0.6, 0.9, k.paint(C.white, 0, 0))
        p.box(0, 42, 0, 1.4, 1.6, 1.4, k.paint(C.steel, 0, 0))
        p.bar([0, 44.6, 0], [9.6, 42, 0], 0.12, k.paint(C.pale, 0, 0))
        p.bar([0, 44.6, 0], [-6.4, 42, 0], 0.12, k.paint(C.pale, 0, 0))
        p.box(0, 43.6, 0, 0.3, 1.2, 0.3, k.paint(C.pale, 0, 0))
        p.box(8, 34, 0, 0.08, 7.4, 0.08, k.paint(C.pale, 0, 0))
        p.box(8, 32.8, 0, 2.8, 1.2, 1.3, k.paint(C.white, 0, 0))
      },
      (mesh, s) => {
        mesh.position.x = -1.6
        mesh.rotation.y = -0.5 + 0.9 * ease(s - 1, 7)
      },
    )
  },
}
