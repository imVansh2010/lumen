import type { Pen } from './pen'

/* One building per district that nobody else has. `x` is its middle. The 3D city has
   the same six. Each is a plain shape with one idea on it, so it reads from far away. */

type Landmark = (p: Pen, x: number) => void

/** Sorting Yard: a freight tower. Containers are filed in an open rack, and a crane
    on the roof moves them. */
const freight: Landmark = (p, x) => {
  const { shades: s } = p
  const [w, h] = [116, 372]
  const l = x - w / 2
  p.block(l, 0, w, 52, 'pale')
  // Lift shaft
  p.tower(l + w - 36, 52, 36, h - 20, 'steel', 'line', 12)
  // Rack
  const [rows, cols] = [8, 2]
  const [cw, ch] = [(w - 40) / cols, (h - 60) / rows]
  p.box(l, 52, w - 36, h - 58, s.navy[2])
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      if ((r * 3 + c * 5) % 7 === 0) continue
      const tone = (['steel', 'pale'] as const)[(r + c) % 2]
      p.box(l + 4 + c * cw, 56 + r * ch, cw - 4, ch - 8, s[tone][0])
    }
  p.box(l - 2, h - 8, w - 32, 3, s.edge)
  // Crane
  const top = h - 6
  p.box(l + 26, top, 7, 74, s.pale[0])
  p.box(l - 46, top + 44, 150, 6, s.pale[0])
  for (const end of [l - 42, l + 98])
    p.line(
      [
        [l + 29, top + 73],
        [end, top + 49],
      ],
      1.6,
      s.edge,
    )
  p.box(l - 32, top + 8, 1.6, 36, s.edge)
  p.box(l - 42, top - 8, 22, 16, p.lit ? s.panes[2] : s.steel[0])
}

/** Pattern Plaza: a tapering tower inside a net of triangles. */
const diagrid: Landmark = (p, x) => {
  const { c, shades: s } = p
  const h = 452
  const half = (y: number) => 52 - 24 * (y / h) ** 1.4 + 5 * Math.sin((y / h) * Math.PI)
  const outline = (side: number): [number, number][] =>
    Array.from({ length: 24 }, (_, i) => [x + side * half((i / 23) * h), (i / 23) * h])
  c.save()
  p.shape([...outline(-1), ...outline(1).reverse()], p.front('steel', 0, h))
  // The net ends where the tower does
  c.clip()
  p.shape(
    [...outline(1).map(([a, b]): [number, number] => [a - 13, b]), ...outline(1).reverse()],
    s.steel[2],
  )
  const [ROWS, ACROSS] = [6, 2]
  const at = (row: number, i: number): [number, number] => {
    const y = (row / ROWS) * h
    return [x + half(y) * (((i + (row % 2) * 0.5) / ACROSS) * 2 - 1), y]
  }
  for (let r = 0; r < ROWS; r++)
    for (let i = -1; i <= ACROSS + 1; i++)
      for (const next of [i, r % 2 ? i + 1 : i - 1])
        p.line([at(r, i), at(r + 1, next)], 4, s.pale[p.lit ? 1 : 0])
  c.restore()
  p.box(x - half(h) - 2, h, half(h) * 2 + 4, 5, s.line)
  p.mast(x, h, 44)
}

/** Signal Square: a broadcast tower with a screen as tall as a street. */
const broadcast: Landmark = (p, x) => {
  const { shades: s } = p
  p.block(x - 62, 0, 124, 176, 'steel')
  p.block(x - 42, 176, 84, 98, 'navy')
  // Screen
  p.box(x - 50, 48, 88, 108, p.lit ? '#22426F' : s.glass)
  if (p.lit) [34, 56, 84].forEach((v, i) => p.box(x - 36 + i * 22, 62, 14, v, s.panes[1]))
  // Studio ring and antenna
  p.box(x - 9, 274, 18, 30, s.steel[0])
  p.box(x - 40, 300, 80, 15, s.pale[0])
  p.box(x - 37, 305, 74, 5, p.lit ? s.panes[0] : s.glass)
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
  p.beacon(x, 402, 3.2)
}

/** Word Workshop: a library of long slabs, each pushed a little to one side. */
const slabs: Landmark = (p, x) => {
  const list = [
    [-6, 128, 72],
    [12, 112, 64],
    [-14, 116, 70],
    [8, 102, 60],
    [-6, 104, 60],
  ]
  let y = 0
  list.forEach(([dx, w, h], i) => {
    p.box(x + dx * 0.4 - 32, y, 64, h + 6, p.shades.navy[2])
    p.block(x + dx - w / 2, y + 7, w, h - 7, i % 2 ? 'pale' : 'steel')
    if (p.lit) p.box(x + dx - w / 2, y + 5, w, 2.4, p.shades.line)
    y += h
  })
}

/** Vault Gate: two closed blocks holding a ring between them. */
const vault: Landmark = (p, x) => {
  const { c, shades: s } = p
  for (const side of [-1, 1]) {
    const l = side < 0 ? x - 78 : x + 34
    p.block(l, 0, 44, 350, side < 0 ? 'steel' : 'navy', 10)
    p.box(l + 15.5, 40, 3, 284, p.lit ? s.panes[1] : s.glass)
  }
  p.block(x - 34, 0, 68, 128, 'navy', 0)
  p.block(x - 34, 258, 68, 40, 'pale', 0)
  const ring = (r: number, width: number, color: string) => {
    c.beginPath()
    c.arc(x, 193, r, 0, Math.PI * 2)
    c.lineWidth = width
    c.strokeStyle = color
    c.stroke()
  }
  ring(49, 15, s.pale[0])
  ring(41, 3, p.lit ? s.panes[0] : s.glass)
}

/** Relay Tower: the tallest, a smooth spire with a line of light up to its needle. */
const relay: Landmark = (p, x) => {
  const { shades: s } = p
  p.block(x - 60, 0, 120, 74, 'steel')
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
  p.shape(
    [
      [x - 5, 74],
      [x + 1, 74],
      [x + 0.5, 520],
      [x - 2.5, 520],
    ],
    p.lit ? s.panes[1] : s.edge,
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
  p.beacon(x, 648, 3.4)
}

export const LANDMARKS: Landmark[] = [freight, diagrid, broadcast, slabs, vault, relay]
