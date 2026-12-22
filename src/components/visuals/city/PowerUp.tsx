import { useMemo, useRef } from 'react'
import type { CSSProperties } from 'react'
import { useCanvasLoop } from '../../../hooks/useCanvasLoop'
import { DISTRICT_COUNT, cutSeconds } from '../../../game/blackout'
import { LANDMARK_TOPS, NEAR_WINDOWS, STRIP_W, VIEW_H, WINDOW_TONES, type Win } from './cityPlan'
import { LandmarkLights } from './Landmarks'
import { clamp01, drawGlow, glowSprite } from './light'
import { landmarkOpacity, type PowerBand } from './power'

/* Districts getting their power back. The skyline itself is one big still
   drawing. Everything that changes sits in its own layer on top: windows on a
   canvas, landmark lights and the glow as plain opacity fades. That way the city
   is never repainted while the show runs. */

/** What is left of the lights once they have sunk. */
const DIMMED = 0.14
const DIM_SECONDS = 0.7
/** A window reaches full light in FADE_IN and loses its white flash in FLASH. */
const FADE_IN = 0.22
const FLASH = 0.75
/** Upper bound for how long one band keeps moving after its delay. */
const SPREAD = 2

const stripLeft = (d: number) => d * STRIP_W
const percent = (n: number) => `${(n * 100).toFixed(4)}%`

/** 0..1ish: how late the light reaches a window, counted from the landmark. */
function reach(w: Win, district: number): number {
  const dx = (w.x - stripLeft(district) - STRIP_W / 2) / (STRIP_W / 2)
  const dy = (VIEW_H - LANDMARK_TOPS[district] * 0.75 - w.y) / 260
  return Math.min(1.2, Math.hypot(dx * 0.8, dy)) + w.rank * 0.25
}

interface Spark {
  win: Win
  /** When it switches on. Undefined if it is lit already and only flashes. */
  on?: number
  surge?: number
  dimFirst: boolean
}

function sparksOf(band: PowerBand, level: number): Spark[] {
  const { district: d, delay, sweep, surge, lo, hi, dimFirst = false } = band
  return NEAR_WINDOWS[d]
    .filter((w) => w.rank < level && ((w.rank >= lo && w.rank < hi) || surge !== undefined))
    .map((win) => {
      const late = reach(win, d)
      const on =
        sweep === undefined
          ? delay + late * 0.6
          : delay + ((win.x - stripLeft(d)) / STRIP_W) * sweep + win.rank * 0.25
      return {
        win,
        on: win.rank >= lo && win.rank < hi ? on : undefined,
        surge: surge === undefined ? undefined : surge + late * 0.45,
        dimFirst,
      }
    })
}

/** The windows that are switching on. The skyline leaves these out. */
function WindowLights({ bands, levels }: { bands: PowerBand[]; levels: number[] }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const first = Math.min(...bands.map((b) => b.district))
  const last = Math.max(...bands.map((b) => b.district))
  const count = last - first + 1
  const sparks = useMemo(
    () => bands.flatMap((b) => sparksOf(b, levels[b.district])),
    [bands, levels],
  )
  const halo = useMemo(() => glowSprite('156,200,255'), [])

  useCanvasLoop(ref, {
    length: Math.max(...bands.map((b) => Math.max(b.delay, b.surge ?? 0))) + SPREAD,
    draw: (ctx, t, w) => {
      const k = w / (count * STRIP_W)
      ctx.scale(k, k)
      ctx.translate(-stripLeft(first), 0)
      for (const { win, on, surge, dimFirst } of sparks) {
        const { x, y, w: ww, h: wh } = win
        let flash = 0
        if (on !== undefined) {
          const since = t - on
          const before = dimFirst ? 1 - (1 - DIMMED) * clamp01(t / DIM_SECONDS) : 0
          const alpha = before + (1 - before) * clamp01(since / FADE_IN)
          if (alpha > 0) {
            ctx.globalAlpha = alpha
            ctx.fillStyle = WINDOW_TONES[win.tone]
            ctx.fillRect(x, y, ww, wh)
          }
          if (since > 0) flash = clamp01(since / 0.08) * (1 - clamp01(since / FLASH)) ** 2
        }
        if (surge !== undefined && t > surge) {
          const since = t - surge
          flash = Math.max(flash, clamp01(since / 0.12) * (1 - clamp01(since / 0.9)) ** 2)
        }
        if (flash > 0.01) {
          ctx.globalAlpha = flash
          ctx.fillStyle = '#FFFFFF'
          ctx.fillRect(x, y, ww, wh)
          drawGlow(ctx, halo, x + ww / 2, y + wh / 2, 17, flash * 0.45)
        }
      }
    },
  })

  return (
    <canvas
      ref={ref}
      className="absolute inset-y-0 h-full"
      style={{ left: percent(first / DISTRICT_COUNT), width: percent(count / DISTRICT_COUNT) }}
    />
  )
}

/** How lit the district was before. Playing an old part again adds nothing new. */
const levelBefore = (band: PowerBand, level: number) => (level > band.hi + 0.001 ? level : band.lo)

/** Fades from what was lit before to what is lit now. */
function riseStyle(band: PowerBand, from: number, seconds: number, late: number): CSSProperties {
  const at = `${(band.delay + late).toFixed(2)}s`
  return {
    '--from': band.dimFirst ? DIMMED : from.toFixed(3),
    animation: band.dimFirst
      ? `power-dim ${DIM_SECONDS}s ease-in-out both, power-rise ${seconds}s ease-out ${at} forwards`
      : `power-rise ${seconds}s ease-out ${at} both`,
  } as CSSProperties
}

/** One district's landmark lights as a layer of their own, cropped to its strip. */
function LandmarkRise({ band, level }: { band: PowerBand; level: number }) {
  const { district: d, surge, sweep } = band
  const box = `${stripLeft(d)} 0 ${STRIP_W} ${VIEW_H}`
  const place: CSSProperties = {
    left: percent(d / DISTRICT_COUNT),
    width: percent(1 / DISTRICT_COUNT),
  }
  const before = landmarkOpacity(levelBefore(band, level)) / landmarkOpacity(level)
  const flare = surge ?? band.delay + (sweep ?? 0) / 2
  return (
    <>
      <div
        className="absolute inset-y-0"
        style={{ ...place, ...riseStyle(band, before, 0.9, (sweep ?? 0) / 2) }}
      >
        <svg viewBox={box} className="block h-full w-full overflow-visible">
          <g opacity={landmarkOpacity(level)}>
            <LandmarkLights district={d} />
          </g>
        </svg>
      </div>
      {/* the same lights at full strength, for a moment */}
      <div
        className="absolute inset-y-0"
        style={{ ...place, animation: `power-flare 1.3s ease-out ${flare.toFixed(2)}s both` }}
      >
        <svg viewBox={box} className="block h-full w-full overflow-visible">
          <LandmarkLights district={d} />
        </svg>
      </div>
    </>
  )
}

const GLOW =
  'radial-gradient(ellipse 72% 56% at 50% 64%, rgba(130,184,255,0.36), rgba(130,184,255,0.13) 48%, transparent 76%)'
const glowOpacity = (level: number) => (level > 0 ? 0.2 + level * 0.8 : 0)

/** Light hanging over each lit district. */
function DistrictGlow({
  levels,
  bands,
  blackout,
}: {
  levels: number[]
  bands: PowerBand[]
  blackout: boolean
}) {
  return levels.map((level, d) => {
    const band = bands.find((b) => b.district === d)
    const full = glowOpacity(level)
    return (
      <div
        key={d}
        className="absolute inset-y-0"
        style={{
          left: percent(d / DISTRICT_COUNT),
          width: percent(1 / DISTRICT_COUNT),
          opacity: full,
        }}
      >
        <div
          className="h-full w-full"
          style={{
            background: GLOW,
            ...(blackout
              ? { animation: `lights-out 1s linear ${cutSeconds(d)}s both` }
              : band &&
                riseStyle(band, full ? glowOpacity(levelBefore(band, level)) / full : 0, 1.4, 0.1)),
          }}
        />
      </div>
    )
  })
}

/** Every light layer that sits on the skyline drawing. */
export default function PowerUp({
  levels,
  bands,
  blackout,
}: {
  levels: number[]
  bands: PowerBand[]
  blackout: boolean
}) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {bands.length > 0 && <WindowLights bands={bands} levels={levels} />}
      {bands.map((b) => (
        <LandmarkRise key={b.district} band={b} level={levels[b.district]} />
      ))}
      <DistrictGlow levels={levels} bands={bands} blackout={blackout} />
    </div>
  )
}
