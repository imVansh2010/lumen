import type { Pen } from './pen'

/* One building per district that nobody else has. `x` is its middle. The 3D city has
   the same six. */

type Landmark = (p: Pen, x: number) => void

/** Sorting Yard: a freight tower. Containers are filed in an open rack, and a crane
    on the roof moves them. */
const freight: Landmark = (p, x) => {
  const { shades: s } = p
  const [w, h] = [116, 372]
  const l = x - w / 2
  p.block(l, 0, w, 52, 'pale')
  p.windows(l, 0, w - 14, 52, 'glass', 11)
  // Lift shaft
  p.tower(l + w - 34, 52, 34, h - 20, 'steel', 'fins', 12)
  // Rack
  const [rows, cols] = [15, 3]
  const [cw, ch] = [(w - 38) / cols, (h - 60) / rows]
  p.box(l, 52, w - 34, h - 58, s.navy[2])
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if ((r * 5 + c * 3) % 7 === 0) continue
      const tone = (['steel', 'pale', 'navy'] as const)[(r * 2 + c) % 3]
      const [bx, by] = [l + 3 + c * cw, 55 + r * ch]
      p.box(bx, by, cw - 3, ch - 6, s[tone][0])
      p.box(bx, by + ch - 7.4, cw - 3, 1.4, s.edge)
      if (p.lit && (r + c) % 2) p.box(bx + 3, by + 4, cw - 9, 2.6, s.panes[1])
    }
  for (let r = 0; r <= rows; r++) p.box(l - 2, 52 + r * ch - 1.5, w - 32, 2, s.edge)
  for (let c = 0; c <= cols; c++) p.box(l + c * cw - 0.5, 52, 2.2, h - 58, s.edge)
  // Crane
  const top = h - 6
  p.box(l + 26, top, 7, 58, s.pale[0])
  p.box(l - 46, top + 44, 150, 5, s.pale[0])
  p.line(
    [
      [l + 29, top + 74],
      [l - 42, top + 49],
    ],
    1.4,
    s.edge,
  )
  p.line(
    [
      [l + 29, top + 74],
      [l + 98, top + 49],
    ],
    1.4,
    s.edge,
  )
  p.box(l + 26, top + 58, 7, 17, s.pale[0])
  p.box(l - 32, top + 8, 1.4, 36, s.edge)
  p.box(l - 42, top - 6, 21, 14, p.lit ? s.panes[2] : s.steel[0])
}

/** Pattern Plaza: a tapering tower inside a net of triangles. */
const diagrid: Landmark = (p, x) => {
  const { shades: s } = p
  const h = 452
  const half = (y: number) => 52 - 24 * (y / h) ** 1.4 + 5 * Math.sin((y / h) * Math.PI)
  const ROWS = 11
  const outline = (side: number): [number, number][] =>
    Array.from({ length: 24 }, (_, i) => [x + side * half((i / 23) * h), (i / 23) * h])
  p.shape([...outline(-1), ...outline(1).reverse()], p.front('steel', 0, h))
  p.shape(
    [...outline(1).map(([a, b]): [number, number] => [a - 13, b]), ...outline(1).reverse()],
    s.steel[2],
  )
  // Lit floors show through the net
  for (let y = 12; y < h - 14; y += 9) {
    const k = Math.floor(y / 27)
    const r = half(y) - 5
    p.box(x - r, y, r * 2 - 10, 5, p.lit && k % 5 !== 3 ? s.panes[(k * 2) % 3] : s.glass)
  }
  const at = (row: number, i: number): [number, number] => {
    const y = (row / ROWS) * h
    return [x + half(y) * ((i + (row % 2) * 0.5) / 2 - 1), y]
  }
  for (let r = 0; r < ROWS; r++)
    for (let i = 0; i <= 4; i++) {
      const down = r % 2 ? i + 1 : i - 1
      for (const next of [i, down]) {
        const [a, b] = [at(r, i), at(r + 1, next)]
        if (Math.abs(a[0] - x) > half(a[1]) + 1 || Math.abs(b[0] - x) > half(b[1]) + 1) continue
        p.line([a, b], 3, p.lit ? s.pale[1] : s.edge)
      }
    }
  p.box(x - half(h) - 2, h, half(h) * 2 + 4, 5, s.line)
  p.mast(x, h, 44)
}

/** Signal Square: a broadcast tower with a screen as tall as a street. */
const broadcast: Landmark = (p, x) => {
  const { shades: s } = p
  p.tower(x - 62, 0, 124, 176, 'steel', 'ribbon', 31)
  p.tower(x - 42, 176, 84, 98, 'navy', 'fins', 32)
  // Screen
  p.box(x - 50, 48, 72, 108, s.edge)
  p.box(x - 47, 51, 66, 102, p.lit ? '#1D4C96' : s.glass)
  if (p.lit) {
    ;[30, 52, 41, 66, 84].forEach((v, i) => p.box(x - 40 + i * 11, 60, 7, v * 0.72, s.panes[i % 3]))
    p.box(x - 40, 134, 34, 4, s.panes[0])
    p.box(x - 40, 143, 50, 4, s.panes[2])
  }
  // Studio ring and antenna
  p.box(x - 9, 274, 18, 30, s.steel[0])
  p.box(x - 40, 300, 80, 15, s.pale[0])
  p.box(x - 37, 304, 74, 5, p.lit ? s.panes[0] : s.glass)
  p.box(x - 28, 315, 56, 6, s.steel[0])
  p.shape(
    [
      [x - 6, 321],
      [x + 6, 321],
      [x + 1.5, 402],
      [x - 1.5, 402],
    ],
    s.pale[0],
  )
  for (const y of [338, 354, 370]) p.box(x - 13, y, 26, 2.4, s.edge)
  p.box(x - 3, 402, 6, 5, s.line)
}

/** Word Workshop: a library of long slabs, each pushed a little to one side. */
const slabs: Landmark = (p, x) => {
  const list = [
    [-6, 128, 62],
    [12, 112, 52],
    [-14, 118, 58],
    [8, 104, 48],
    [-8, 110, 56],
    [10, 90, 46],
  ]
  let y = 0
  list.forEach(([dx, w, h], i) => {
    p.box(x + dx * 0.4 - 32, y, 64, h + 6, p.shades.navy[2])
    p.tower(
      x + dx - w / 2,
      y + 6,
      w,
      h - 6,
      i % 2 ? 'pale' : 'steel',
      i % 2 ? 'glass' : 'fins',
      40 + i,
    )
    if (p.lit) p.box(x + dx - w / 2, y + 4.4, w, 1.8, p.shades.line)
    y += h
  })
  p.box(x - 20, y, 40, 10, p.shades.steel[0])
}

/** Vault Gate: two closed blocks holding a ring between them. */
const vault: Landmark = (p, x) => {
  const { c, shades: s } = p
  for (const side of [-1, 1]) {
    const l = side < 0 ? x - 78 : x + 34
    p.block(l, 0, 44, 350, side < 0 ? 'steel' : 'navy', 10)
    // Hardly any windows: slots of light
    for (let i = 0; i < 8; i++) {
      p.box(l + 7, 26 + i * 38, 20, 3, p.lit ? s.panes[i % 3] : s.glass)
      p.box(l + 7, 33 + i * 38, 12, 3, p.lit ? s.panes[2] : s.glass)
    }
  }
  p.block(x - 34, 0, 68, 128, 'navy', 0)
  p.block(x - 34, 258, 68, 40, 'pale', 0)
  p.windows(x - 34, 254, 68, 44, 'ribbon', 53)
  const ring = (r: number, width: number, color: string) => {
    c.beginPath()
    c.arc(x, 193, r, 0, Math.PI * 2)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  ring(49, 15, s.steel[0])
  ring(55.5, 2, s.edge)
  ring(41, 3, p.lit ? s.panes[0] : s.glass)
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const at = (r: number): [number, number] => [x + Math.cos(a) * r, 193 + Math.sin(a) * r]
    p.line([at(45), at(53)], 2.4, s.steel[2])
  }
  for (const y of [40, 74, 104]) p.box(x - 24, y, 48, 3, p.lit ? s.panes[1] : s.glass)
}

/** Relay Tower: the tallest, three fins that end in a needle. */
const relay: Landmark = (p, x) => {
  const { shades: s } = p
  p.tower(x - 60, 0, 120, 74, 'steel', 'glass', 61)
  p.shape(
    [
      [x - 46, 74],
      [x + 46, 74],
      [x + 15, 520],
      [x - 15, 520],
    ],
    p.front('steel', 74, 520),
  )
  p.shape(
    [
      [x + 24, 74],
      [x + 46, 74],
      [x + 15, 520],
      [x + 9, 520],
    ],
    s.steel[2],
  )
  for (let i = 0; i < 44; i++) {
    if (i % 11 === 10) continue
    const y = 84 + i * 9.6
    const half = 46 - (31 * (y - 74)) / 446
    p.box(
      x - half + 5,
      y,
      half * 1.48 - 5,
      5,
      p.lit && i % 9 !== 4 ? s.panes[Math.floor(i / 3) % 3] : s.glass,
    )
  }
  p.shape(
    [
      [x - 5, 74],
      [x + 3, 74],
      [x + 1, 600],
      [x - 2, 600],
    ],
    p.lit ? s.pale[1] : s.edge,
  )
  for (const [y, half] of [
    [196, 60],
    [376, 45],
  ]) {
    p.box(x - half, y, half * 2, 13, s.pale[0])
    p.box(x - half + 3, y + 4, half * 2 - 6, 4.4, p.lit ? s.panes[0] : s.glass)
    p.box(x - half + 8, y - 5, half * 2 - 16, 5, s.steel[2])
  }
  p.box(x - 20, 520, 40, 7, s.pale[0])
  p.shape(
    [
      [x - 5, 527],
      [x + 5, 527],
      [x + 1, 648],
      [x - 1, 648],
    ],
    s.pale[0],
  )
  p.box(x - 3, 648, 6, 6, s.line)
}

export const LANDMARKS: Landmark[] = [freight, diagrid, broadcast, slabs, vault, relay]
