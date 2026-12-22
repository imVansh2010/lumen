import { C, LIGHT, type Kit } from '../kit'
import type { District } from './types'

/* Studios, dishes and screens as tall as a building. */

/** A screen on the front of a building. */
function screen(k: Kit, x: number, y: number, z: number, w: number, h: number, kind: number) {
  const { m } = k
  m.box(x, y, z, w + 0.4, h + 0.4, 0.3, k.paint(C.pale, x, z))
  m.box(x, y + 0.2, z + 0.16, w, h, 0.06, k.lamp(LIGHT.deep, x, z, y))
  const bar = (bx: number, by: number, bw: number, bh: number, color = LIGHT.white) =>
    m.box(x + bx, y + 0.2 + by, z + 0.2, bw, bh, 0.06, k.lamp(color, x, z, y + 1))
  if (kind === 0)
    [0.4, 0.62, 0.85].forEach((v, i) =>
      bar(
        -w * 0.28 + i * w * 0.28,
        h * 0.06,
        w * 0.16,
        h * v * 0.9,
        i % 2 ? LIGHT.white : LIGHT.blue,
      ),
    )
  else {
    bar(-w * 0.14, h * 0.7, w * 0.56, h * 0.16)
    for (let i = 0; i < 2; i++)
      bar(i * -w * 0.05, h * (0.18 + i * 0.24), w * (0.8 - i * 0.1), h * 0.1, LIGHT.blue)
  }
}

export const signalSquare: District = {
  top: 50,
  places: [
    // The square
    (k) => {
      const { m } = k
      k.blocks({
        near: 1,
        seed: 6,
        low: 5,
        high: 10,
        styles: ['plain', 'plain', 'band'],
        tops: ['plant', 'crown'],
        clear: [[-10, 10, 11, 27]],
      })
      // Turned to the viewer, so the screens can be read
      m.place(0, 0, 19, 0.95, () => {
        for (const [x, h, kind] of [
          [-7.4, 8, 0],
          [0, 9.6, 1],
          [7.4, 8, 0],
        ]) {
          k.tower(x, -3.6, [6.8, h, 2.8], { color: C.navy, style: 'plain', top: 'plant' })
          screen(k, x, 1.6, -2.05, 5.9, h - 2.2, kind)
        }
        // Wide steps to sit on
        for (let i = 0; i < 4; i++) {
          const z = 1.8 + i * 1.2
          m.box(
            0,
            0,
            z,
            15 - i * 1.4,
            0.25 + i * 0.3,
            1.15,
            k.paint(i % 2 ? C.pale : C.steel, 0, z),
          )
        }
        k.strip(0, 0.6, 15, 0.2, LIGHT.white)
      })
    },
    // Dishes on low roofs
    (k) => {
      k.blocks({
        near: -1,
        seed: 12,
        low: 4,
        high: 9,
        styles: ['plain', 'plain', 'rooms', 'band'],
        tops: ['plant', 'crown'],
        clear: [[-10, 10, 14, 25]],
      })
      const list: [number, number, number, number][] = [
        [-7.4, 15.6, 3, 2.4],
        [0.4, 15.4, 4.4, 2.8],
        [8, 16, 2.6, 2.2],
        [-4.4, 22.4, 2.2, 3.4],
        [5, 22.6, 3, 2.7],
      ]
      for (const [x, z, h, r] of list) {
        k.tower(x, z, [r * 2 + 0.6, h, r * 2 + 0.2], { style: 'plain', top: 'flat' })
        k.dish(x, h + 0.86, z, r, 0.5)
      }
    },
    // Studio towers
    (k) => {
      k.blocks({
        seed: 27,
        low: 10,
        high: 23,
        styles: ['plain', 'plain', 'plain', 'line', 'band'],
        tops: ['crown', 'step', 'plant'],
      })
    },
  ],
  // The broadcast tower
  landmark: (k) => {
    const { m } = k
    k.tower(0, 0, [12.5, 11, 11], { style: 'plain', top: 'flat' })
    screen(k, 0, 2.4, 5.7, 8.6, 7.4, 0)
    k.tower(0, 0, [8, 12, 7.4], { color: C.navy, style: 'plain', top: 'crown' }, 11.9)
    m.prism(0, 24.6, 0, 16, 1.7, 1.3, 5, k.paint(C.steel, 0, 0))
    m.prism(0, 29.6, 0, 36, 3.4, 5.6, 1, k.paint(C.steel, 0, 0))
    m.prism(0, 30.6, 0, 36, 5.6, 5.6, 0.7, k.lamp(LIGHT.white, 0, 0, 30))
    m.prism(0, 31.3, 0, 36, 5.9, 5.2, 0.7, k.paint(C.white, 0, 0), k.paint(C.steel, 0, 0))
    m.taper(0, 32, 0, [1.8, 1.8], [0.24, 0.24], 17, k.paint(C.pale, 0, 0))
    k.beacon(0, 49, 0, 0.7)
  },
}
