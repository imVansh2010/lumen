import { C, LIGHT, ease } from '../kit'
import type { P3 } from '../mesher'
import type { District } from './types'

/* Banks and data halls: closed walls, few windows, and light where nobody may pass. */

export const vaultGate: District = {
  top: 43,
  places: [
    // Checkpoint: gates with a curtain of light
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 5,
        low: 4,
        high: 9,
        styles: ['fins', 'grid'],
        tops: ['flat', 'crown'],
        clear: [[-11, 11, 15, 26]],
      })
      m.box(0, 0.02, 20, 22, 0.05, 11, k.paint(C.steel, 0, 20))
      for (let i = 0; i < 5; i++) {
        const x = -10 + i * 5
        for (const z of [16.4, 21.4]) {
          m.box(x, 0, z, 1.2, 5.2, 1.8, k.paint(C.pale, x, z), k.paint(C.white, x, z))
          m.box(x, 3.9, z, 1.26, 0.2, 1.86, k.lamp(LIGHT.white, x, z))
          if (i === 4) continue
          m.box(x + 2.5, 4.6, z, 3.8, 0.5, 1, k.paint(C.steel, x, z))
          for (let y = 0; y < 5; y++)
            m.box(x + 2.5, 0.5 + y * 0.8, z, 3.8, 0.09, 0.09, k.lamp(LIGHT.blue, x, z, y))
        }
        if (i < 4) k.strip(x + 2.5, 19, 0.2, 11, LIGHT.white)
      }
      k.tower(0, 25.6, [9, 2.4, 2.4], { style: 'glass', top: 'crown' })
    },
    // Server halls: the same block again and again
    (k) => {
      const { m } = k
      k.blocks({
        near: -1,
        seed: 19,
        low: 4,
        high: 8,
        styles: ['grid'],
        tops: ['plant'],
        clear: [[-11, 11, 14, 26]],
      })
      for (let row = 0; row < 3; row++)
        for (let i = 0; i < 5; i++) {
          const [x, z] = [-9.2 + i * 4.6, 15 + row * 4.6]
          m.box(x, 0, z, 3.8, 4.2 - row * 0.5, 3.5, k.paint(row % 2 ? C.navy : C.steel, x, z))
          const top = 4.2 - row * 0.5
          for (let y = 0; y < 3; y++)
            m.box(
              x,
              0.8 + y * 1,
              z,
              3.86,
              0.16,
              3.56,
              k.lamp(y % 2 ? LIGHT.white : LIGHT.blue, x, z, y),
            )
          for (const dx of [-0.9, 0.9]) {
            m.prism(
              x + dx,
              top,
              z,
              18,
              0.75,
              0.75,
              0.3,
              k.paint(C.pale, x, z),
              k.paint(C.ink, x, z),
            )
            m.prism(x + dx, top + 0.3, z, 18, 0.26, 0.26, 0.06, k.lamp(LIGHT.blue, x, z))
          }
        }
    },
    (k) => {
      k.blocks({
        seed: 47,
        low: 11,
        high: 24,
        styles: ['fins', 'fins', 'grid'],
        tops: ['crown', 'flat', 'step'],
      })
    },
  ],
  // Two closed blocks that hold a ring between them
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [14.6, 3, 9], { color: C.navy, style: 'ribbon', top: 'flat' })
    for (const side of [-1, 1]) {
      const x = side * 6.6
      m.box(
        x,
        3.8,
        0,
        4.2,
        37,
        7,
        k.paint(side < 0 ? C.steel : C.navy, 0, 0),
        k.paint(C.pale, 0, 0),
      )
      for (let i = 0; i < 9; i++) {
        const y = 6.6 + i * 3.6
        m.box(x, y, 0, 4.26, 0.26, 4.6, k.lamp(i % 3 ? LIGHT.blue : LIGHT.white, 0, 0, y))
        m.box(x, y + 0.8, 0, 2.4, 0.26, 7.06, k.lamp(LIGHT.white, 0, 0, y))
      }
      m.box(x, 40.8, 0, 4, 0.2, 6.8, k.lamp(LIGHT.white, 0, 0, 38), k.paint(C.navy, 0, 0))
    }
    m.box(0, 31, 0, 9, 4, 5.4, k.wall(C.pale, 0, 0, 'ribbon', 61), k.paint(C.navy, 0, 0))
    m.box(0, 3.8, 0, 9, 7, 5.4, k.wall(C.steel, 0, 0, 'ribbon', 67), k.paint(C.navy, 0, 0))
    const ring = (y: number) => (p: typeof m) => {
      const N = 48
      const at = (i: number, r: number, z: number): P3 => {
        const a = (i / N) * Math.PI * 2
        return [Math.cos(a) * r, y + Math.sin(a) * r, z]
      }
      for (let i = 0; i < N; i++) {
        const j = i + 1
        const bolt = i % 6 < 1
        const [r0, r1, z] = [4.6, bolt ? 6.9 : 6.4, 2.2]
        const face = k.paint(bolt ? C.pale : C.white, 0, 0)
        p.shape([at(i, r0, z), at(i, r1, z), at(j, r1, z), at(j, r0, z)], face)
        const [l0, l1, front] = [5.2, 5.75, z + 0.05]
        p.shape(
          [at(i, l0, front), at(i, l1, front), at(j, l1, front), at(j, l0, front)],
          k.lamp(LIGHT.white, 0, 0, 20),
        )
        p.shape([at(j, r0, -z), at(j, r1, -z), at(i, r1, -z), at(i, r0, -z)], face)
        p.shape([at(i, r1, z), at(i, r1, -z), at(j, r1, -z), at(j, r1, z)], k.paint(C.steel, 0, 0))
        p.shape(
          [at(j, r0, z), at(j, r0, -z), at(i, r0, -z), at(i, r0, z)],
          k.lamp(LIGHT.white, 0, 0, 20),
        )
      }
    }
    k.mover(ring(0), (mesh, s) => {
      mesh.position.y = 20.8
      mesh.rotation.z = ease(s - 0.6, 5) * Math.PI
    })
  },
}
