import { C, LIGHT, ease } from '../kit'
import type { District } from './types'

/* An automated freight hub: containers, sorting halls and towers that file parcels. */

const BOXES = [C.steel, C.pale, C.navy, C.white]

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
        styles: ['ribbon', 'grid'],
        tops: ['plant', 'flat', 'pad'],
        clear: [[-10, 10, 14, 25]],
      })
      for (let row = 0; row < 4; row++)
        for (let i = 0; i < 6; i++) {
          const [x, z] = [-9 + i * 3.6, 14.4 + row * 3.1]
          const high = 1 + ((i * 7 + row * 5) % 4)
          for (let y = 0; y < high; y++)
            m.box(x, y * 1.15, z, 3.2, 1.08, 1.3, k.paint(BOXES[(i + row * 2 + y) % 4], x, z))
        }
      for (const z of [15.95, 22.15]) {
        for (const x of [-12, 11.4]) m.box(x, 0, z, 0.5, 7.6, 2.4, k.paint(C.pale, x, z))
        m.box(-0.3, 7.2, z, 24.4, 0.7, 0.7, k.paint(C.pale, 0, z))
        m.box(-0.3, 7.9, z, 24.4, 0.1, 0.2, k.lamp(LIGHT.white, 0, z))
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
        styles: ['ribbon', 'fins'],
        tops: ['plant', 'crown'],
        clear: [[-11, 11, 13.5, 24]],
      })
      for (const z of [14.6, 19.4, 24.2]) {
        m.box(0, 0, z, 22, 2.4, 3.6, k.wall(C.steel, 0, z, 'ribbon', z), k.paint(C.navy, 0, z))
        // Light through the roof, and a door for every truck
        for (let i = 0; i < 9; i++) {
          const x = -9.6 + i * 2.4
          m.box(x, 2.4, z, 1.5, 0.35, 2.6, k.paint(C.pale, x, z), k.lamp(LIGHT.blue, x, z))
          m.box(x, 0, z + 1.85, 1.4, 1.1, 0.12, k.lamp(LIGHT.white, x, z))
        }
      }
    },
    // Freight towers
    (k) => {
      k.blocks({
        seed: 17,
        low: 11,
        high: 26,
        styles: ['fins', 'ribbon', 'grid'],
        tops: ['pad', 'plant', 'crown', 'step'],
      })
      k.bridge([-4.9, 9, 11.9], [4.9, 9, 11.9])
    },
  ],
  // The rack: parcels filed in an open frame, with a crane on top
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [13, 3.6, 13], { style: 'glass', top: 'flat' })
    k.tower(4, 0, [3.4, 34, 9], { color: C.navy, style: 'fins', top: 'plant' }, 4.4)
    const [rows, y0] = [15, 4.4]
    for (let r = 0; r <= rows; r++)
      m.box(-1.6, y0 + r * 2.1, 0, 7.8, 0.16, 9.2, k.paint(C.pale, 0, 0))
    for (const x of [-5.4, -1.6, 2.2])
      for (const z of [-4.4, 0, 4.4]) m.box(x, y0, z, 0.24, rows * 2.1, 0.24, k.paint(C.pale, 0, 0))
    for (let r = 0; r < rows; r++)
      for (let i = 0; i < 6; i++) {
        if ((r * 5 + i * 3) % 7 === 0) continue
        const [x, z] = [-3.5 + (i % 2) * 3.8, -3 + Math.floor(i / 2) * 3]
        const y = y0 + 0.16 + r * 2.1
        m.box(x, y, z, 3.1, 1.35, 2.5, k.paint(BOXES[(r + i * 2) % 3], 0, 0))
        if ((r + i) % 2) m.box(x, y + 0.5, z, 3.16, 0.24, 2.56, k.lamp(LIGHT.white, 0, 0, y))
      }
    m.box(-1.6, 36, 0, 1.2, 5.4, 1.2, k.paint(C.pale, 0, 0))
    k.mover(
      (p) => {
        p.box(1.6, 41.4, 0, 17, 0.6, 0.9, k.paint(C.white, 0, 0))
        p.box(0, 42, 0, 1.4, 1.6, 1.4, k.paint(C.steel, 0, 0))
        p.box(1.6, 41.3, 0, 17, 0.1, 0.3, k.lamp(LIGHT.white, 0, 0, 40))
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
