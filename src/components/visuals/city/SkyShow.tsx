import { useMemo, useRef } from 'react'
import type { RefObject } from 'react'
import { useCanvasLoop } from '../../../hooks/useCanvasLoop'
import { DISTRICT_COUNT } from '../../../game/blackout'
import { LANDMARK_TOPS, VIEW_W } from './cityPlan'
import { clamp01, drawGlow, glowSprite } from './light'
import { SWEEP_FROM, SWEEP_TO, type Shell, type Sweep } from './power'

/* Everything that flies through the air while the power comes back, on one
   full-screen canvas. Every shape is worked out from the time alone, so nothing
   has to be remembered between frames. Times are seconds from the start. */

/** How long a shell climbs before it bursts. */
const RISE = 0.7

interface Props {
  /** The city block (see SkyCity), to find the landmarks on screen. */
  city: RefObject<HTMLElement>
  length: number
  /** A spark that leaves `from` and lands on a district's landmark. */
  spark?: { from: RefObject<HTMLElement>; district: number; at: number; hit: number }
  sweep?: Sweep
  shells?: Shell[]
}

interface Point {
  x: number
  y: number
}

const RGB = { white: '225,238,255', blue: '130,184,255', red: '255,96,96' }
const PARTICLES = 120
const GOLDEN = Math.PI * (3 - Math.sqrt(5))
/** Directions spread evenly over a ball and flattened, so a burst looks round
    and full instead of like a ring. */
const DIRECTIONS = Array.from({ length: PARTICLES }, (_, i) => {
  const z = 1 - (2 * (i + 0.5)) / PARTICLES
  const r = Math.sqrt(1 - z * z) * (0.9 + ((i * 37) % 11) / 55)
  return { x: Math.cos(i * GOLDEN) * r, y: Math.sin(i * GOLDEN) * r }
})
const BURST_LIFE = 1.9

/** Height of the sweep over the ground: level above the rooftops, then a gentle
    climb to the tip of the Relay Tower. */
function sweepHeight(x: number): number {
  const u = clamp01((x - 0.6) / (SWEEP_TO - 0.6))
  return 402 + (LANDMARK_TOPS[DISTRICT_COUNT - 1] - 402) * u * u * (3 - 2 * u)
}

/** A tail that narrows and fades behind a moving point, drawn as one shape so it
    has no joints. `rgb` is "r,g,b". */
function drawTrail(
  ctx: CanvasRenderingContext2D,
  at: (t: number) => Point,
  t: number,
  from: number,
  seconds: number,
  width: number,
  rgb: string,
  alpha: number,
) {
  const span = Math.min(seconds, t - from)
  if (span <= 0 || alpha <= 0) return
  const STEPS = 24
  const points = Array.from({ length: STEPS + 1 }, (_, i) => at(t - (i / STEPS) * span))
  const head = points[0]
  const tail = points[STEPS]
  if (Math.hypot(head.x - tail.x, head.y - tail.y) < 1) return
  const left: Point[] = []
  const right: Point[] = []
  points.forEach((p, i) => {
    const a = points[Math.max(0, i - 1)]
    const b = points[Math.min(STEPS, i + 1)]
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1
    const half = ((1 - i / STEPS) * width) / 2
    const nx = (-(b.y - a.y) / len) * half
    const ny = ((b.x - a.x) / len) * half
    left.push({ x: p.x + nx, y: p.y + ny })
    right.unshift({ x: p.x - nx, y: p.y - ny })
  })
  const fade = ctx.createLinearGradient(head.x, head.y, tail.x, tail.y)
  fade.addColorStop(0, `rgba(${rgb},1)`)
  fade.addColorStop(0.35, `rgba(${rgb},0.45)`)
  fade.addColorStop(1, `rgba(${rgb},0)`)
  ctx.globalAlpha = alpha
  ctx.fillStyle = fade
  ctx.beginPath()
  ;[...left, ...right].forEach((p) => ctx.lineTo(p.x, p.y))
  ctx.fill()
}

export default function SkyShow({ city, length, spark, sweep, shells = [] }: Props) {
  const ref = useRef<HTMLCanvasElement>(null)
  const map = useRef({ left: 0, bottom: 0, scale: 1, origin: { x: 0, y: 0 } })
  const sprites = useMemo(
    () => ({
      white: glowSprite(RGB.white),
      blue: glowSprite(RGB.blue),
      red: glowSprite(RGB.red),
    }),
    [],
  )

  useCanvasLoop(ref, {
    length,
    layout: (canvas) => {
      const own = canvas.getBoundingClientRect()
      const box = city.current?.getBoundingClientRect()
      if (box) {
        map.current.left = box.left - own.left
        map.current.bottom = box.bottom - own.top
        map.current.scale = box.width / VIEW_W
      }
      const from = spark?.from.current?.getBoundingClientRect()
      if (from) {
        map.current.origin = {
          x: from.left + from.width / 2 - own.left,
          y: from.top + from.height / 2 - own.top,
        }
      }
    },
    draw: (ctx, t, w, h) => {
      const { left, bottom, scale, origin } = map.current
      const cityX = (x: number) => left + x * VIEW_W * scale
      const cityY = (up: number) => bottom - up * scale
      const centerX = (d: number) => cityX((d + 0.5) / DISTRICT_COUNT)
      const top = (d: number): Point => ({ x: centerX(d), y: cityY(LANDMARK_TOPS[d]) })
      ctx.globalCompositeOperation = 'lighter'
      ctx.lineCap = 'round'

      /** Light landing on a roof: a flash and a ring that runs outward. */
      const impact = (p: Point, at: number, size: number, rings: number) => {
        const since = t - at
        if (since < 0 || since > 2.2) return
        const flash = (1 - clamp01(since / 0.7)) ** 2
        drawGlow(ctx, sprites.white, p.x, p.y, size * (0.35 + since * 0.5), flash)
        drawGlow(ctx, sprites.blue, p.x, p.y, size * 1.5, (1 - clamp01(since / 1.1)) ** 2 * 0.6)
        ctx.strokeStyle = `rgb(${RGB.blue})`
        for (let i = 0; i < rings; i++) {
          const u = clamp01((since - i * 0.22) / 1.4)
          if (u <= 0 || u >= 1) continue
          ctx.globalAlpha = (1 - u) ** 2 * 0.55
          ctx.lineWidth = 1 + 2 * (1 - u)
          ctx.beginPath()
          ctx.arc(p.x, p.y, size * (1 - (1 - u) ** 3) * 1.5, 0, Math.PI * 2)
          ctx.stroke()
        }
      }

      if (spark) {
        const end = top(spark.district)
        const path = (time: number): Point => {
          const raw = clamp01((time - spark.at) / (spark.hit - spark.at))
          const u = raw * raw * (1.6 - 0.6 * raw)
          const v = 1 - u
          // Curves sideways first, then drops onto the roof.
          const cx = origin.x + (end.x - origin.x) * 0.75
          const cy = origin.y + (end.y - origin.y) * 0.12
          return {
            x: v * v * origin.x + 2 * v * u * cx + u * u * end.x,
            y: v * v * origin.y + 2 * v * u * cy + u * u * end.y,
          }
        }
        if (t >= spark.at && t < spark.hit + 0.25) {
          const gone = 1 - clamp01((t - spark.hit) / 0.25)
          drawTrail(ctx, path, t, spark.at, 0.3, h * 0.008, RGB.white, 0.9 * gone)
          if (t < spark.hit) {
            const p = path(t)
            const grow = clamp01((t - spark.at) / 0.15)
            drawGlow(ctx, sprites.blue, p.x, p.y, h * 0.06 * grow, 0.8)
            drawGlow(ctx, sprites.white, p.x, p.y, h * 0.025 * grow, 1)
          }
        }
        impact(end, spark.hit, h * 0.14, 1)
      }

      if (sweep) {
        const path = (time: number): Point => {
          const u = clamp01((time - sweep.at) / (sweep.hit - sweep.at))
          const x = SWEEP_FROM + (SWEEP_TO - SWEEP_FROM) * u
          return { x: cityX(x), y: cityY(sweepHeight(x)) }
        }
        if (t >= sweep.at && t < sweep.hit + 0.5) {
          const gone = 1 - clamp01((t - sweep.hit) / 0.5)
          drawTrail(ctx, path, t, sweep.at, 0.7, h * 0.016, RGB.blue, 0.7 * gone)
          drawTrail(ctx, path, t, sweep.at, 0.35, h * 0.007, RGB.white, gone)
          if (t < sweep.hit) {
            const p = path(t)
            drawGlow(ctx, sprites.blue, p.x, p.y, h * 0.11, 0.7)
            drawGlow(ctx, sprites.white, p.x, p.y, h * 0.035, 1)
          }
        }
        // Embers that fall away behind it.
        const GAP = 0.035
        for (let i = Math.ceil(Math.max(0, t - sweep.at - 0.9) / GAP); ; i++) {
          const born = sweep.at + i * GAP
          if (born > t || born > sweep.hit) break
          const age = t - born
          const p = path(born)
          const side = ((i * 29) % 17) / 17 - 0.5
          drawGlow(
            ctx,
            sprites.white,
            p.x + side * h * 0.07 * age,
            p.y + (0.03 + 0.16 * age) * age * h,
            h * 0.006,
            (1 - clamp01(age / 0.9)) * 0.8,
          )
        }
        const last = top(DISTRICT_COUNT - 1)
        // On a phone the last tower is past the edge, so keep the flash in view.
        impact({ x: Math.min(last.x, w * 0.92), y: last.y }, sweep.hit, h * 0.42, 3)
      }

      // Bursts are sized by height, but never wider than a phone can show.
      const unit = Math.min(h, w * 1.1)
      for (const s of shells) {
        const since = t - s.at
        if (since < 0 || since > RISE + BURST_LIFE) continue
        const x = Math.max(w * 0.1, Math.min(w * 0.9, centerX(s.district) + s.drift * unit))
        const y = s.y * h
        const roof = cityY(LANDMARK_TOPS[s.district] * 0.7)
        const climb = (time: number): Point => {
          const u = 1 - (1 - clamp01((time - s.at) / RISE)) ** 2.2
          return { x: x - s.drift * unit * 0.15 * (1 - u), y: roof + (y - roof) * u }
        }
        const sprite = sprites[s.color]
        const color = `rgb(${RGB[s.color]})`

        if (since < RISE + 0.2) {
          const gone = 1 - clamp01((since - RISE) / 0.2)
          drawTrail(ctx, climb, t, s.at, 0.25, h * 0.0045, RGB.white, 0.6 * gone)
        }
        const age = since - RISE
        if (age < 0) continue

        const radius = s.size * unit
        drawGlow(ctx, sprites.white, x, y, radius * 0.7, (1 - clamp01(age / 0.3)) ** 2)
        drawGlow(ctx, sprite, x, y, radius * 1.7, (1 - clamp01(age / 1)) ** 2 * 0.4)

        // Fast at first, then the air slows them down and they start to sink.
        const spread = (a: number) => radius * (1 - Math.exp(-3.4 * a))
        const sink = (a: number) => h * 0.045 * a * a
        const tail = Math.max(0, age - 0.1 - age * 0.12)
        const [r1, r0, y1, y0] = [spread(age), spread(tail), sink(age), sink(tail)]
        const fade = 1 - clamp01((age - 0.7) / (BURST_LIFE - 0.7))
        const streaks = (every: number, offset: number, alpha: number, stroke: string) => {
          ctx.globalAlpha = alpha
          ctx.strokeStyle = stroke
          ctx.beginPath()
          for (let i = offset; i < PARTICLES; i += every) {
            const d = DIRECTIONS[i]
            ctx.moveTo(x + d.x * r0, y + d.y * r0 + y0)
            ctx.lineTo(x + d.x * r1 + 0.01, y + d.y * r1 + y1)
          }
          ctx.stroke()
        }
        ctx.lineWidth = unit * 0.0028 * (0.45 + 0.55 * fade)
        // Three groups that shimmer out of step as they burn down.
        for (let g = 0; g < 3; g++) {
          const shimmer = age < 0.6 ? 1 : 0.65 + 0.35 * Math.sin(age * 22 + g * 2.1)
          streaks(3, g, fade * shimmer, color)
        }
        const hot = 1 - clamp01(age / 0.55)
        if (hot > 0) {
          ctx.lineWidth = unit * 0.002
          streaks(1, 0, hot, '#FFFFFF')
        }
      }
    },
  })

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" />
}
