import { useId } from 'react'
import type { CSSProperties } from 'react'
import { DISTRICT_COUNT, cutSeconds } from '../../../game/blackout'
import {
  FAR_OUTLINE,
  MID,
  NEAR,
  NEAR_WINDOWS,
  WINDOW_TONES,
  VIEW_H,
  VIEW_W,
  shoulder,
  type Tower,
  type Win,
} from './cityPlan'
import { LandmarkBody, LandmarkLights } from './Landmarks'
import { landmarkOpacity, type PowerBand } from './power'

const DISTRICTS = Array.from({ length: DISTRICT_COUNT }, (_, d) => d)
const DARK_WINDOW = '#162A50'

/* Hundreds of windows share one <path> per color, which keeps the whole city to
   a few dozen elements. */
const toPath = (wins: Win[]) => wins.map((w) => `M${w.x} ${w.y}h${w.w}v${w.h}h-${w.w}z`).join('')

function outline({ x, w, top, shape }: Tower): string {
  const r = x + w
  const s = top + shoulder(shape, w)
  switch (shape) {
    case 'step':
      return `M${x} ${VIEW_H}V${s}H${x + w * 0.16}V${top + 14}H${x + w * 0.32}V${top}H${x + w * 0.68}V${top + 14}H${x + w * 0.84}V${s}H${r}V${VIEW_H}Z`
    case 'slant':
      return `M${x} ${VIEW_H}V${s}L${r} ${top}V${VIEW_H}Z`
    case 'round':
      return `M${x} ${VIEW_H}V${s}A${w / 2} ${w / 2} 0 0 1 ${r} ${s}V${VIEW_H}Z`
    default:
      return `M${x} ${VIEW_H}V${top}H${r}V${VIEW_H}Z`
  }
}

function TowerBody({ tower: t, fill, edge }: { tower: Tower; fill: string; edge: string }) {
  const s = t.top + shoulder(t.shape, t.w)
  return (
    <>
      <path d={outline(t)} fill={fill} stroke={edge} strokeWidth={1.5} />
      {/* the shaded side */}
      <rect x={t.x} y={s} width={t.w * 0.22} height={VIEW_H - s} fill="#040A18" opacity={0.35} />
    </>
  )
}

/** The lit windows of one district. The ones a band is about to switch on are left
    out, because PowerUp draws those. */
function DistrictWindows({ wins, level, band }: { wins: Win[]; level: number; band?: PowerBand }) {
  const lit = wins.filter((w) => w.rank < level && !(band && w.rank >= band.lo && w.rank < band.hi))
  return WINDOW_TONES.map((color, tone) => (
    <path key={color} d={toPath(lit.filter((w) => w.tone === tone))} fill={color} />
  ))
}

const ALL_NEAR_WINDOWS = toPath(NEAR_WINDOWS.flat())

/** The city itself: a hazy outline far off, a dim middle row, then the districts
    with their landmarks. */
export default function Skyline({
  levels,
  blackout = false,
  bands = [],
  viewBox = `0 0 ${VIEW_W} ${VIEW_H}`,
}: {
  /** How much of each district is lit (0..1), left to right. */
  levels: number[]
  /** Plays the left-to-right power-down. */
  blackout?: boolean
  /** Districts that are powering up. Their new lights are left to PowerUp. */
  bands?: PowerBand[]
  /** Crop, for small views such as the repair bay's window. */
  viewBox?: string
}) {
  const id = useId().replace(/:/g, '')
  const near = `url(#near-${id})`
  const litDistricts = DISTRICTS.filter((d) => levels[d] > 0)
  const cut = (d: number): CSSProperties | undefined =>
    blackout ? { animation: `lights-out 1s linear ${cutSeconds(d)}s both` } : undefined

  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice" className="block h-auto w-full">
      <defs>
        {/* Measured from the city, not from each shape, so the light is even. */}
        <linearGradient
          id={`near-${id}`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="130"
          x2="0"
          y2="560"
        >
          <stop offset="0" stopColor="#183260" />
          <stop offset="0.55" stopColor="#0E2047" />
          <stop offset="1" stopColor="#0A1730" />
        </linearGradient>
        <linearGradient
          id={`mid-${id}`}
          gradientUnits="userSpaceOnUse"
          x1="0"
          y1="200"
          x2="0"
          y2="560"
        >
          <stop offset="0" stopColor="#1D3B6E" />
          <stop offset="1" stopColor="#1A3563" />
        </linearGradient>
      </defs>

      <path d={FAR_OUTLINE} fill="#2A4E88" opacity={0.45} />
      <g opacity={0.8}>
        {MID.map((t, i) => (
          <path key={i} d={outline(t)} fill={`url(#mid-${id})`} stroke="#23457D" />
        ))}
      </g>
      {NEAR.map((t, i) => (
        <TowerBody key={i} tower={t} fill={near} edge="#24467F" />
      ))}
      <path d={ALL_NEAR_WINDOWS} fill={DARK_WINDOW} />

      {/* Everything that glows is grouped by district, so a power cut takes the
          lights and leaves the buildings standing. */}
      {litDistricts.map((d) => {
        const band = bands.find((b) => b.district === d)
        return (
          <g key={d} style={cut(d)}>
            <DistrictWindows wins={NEAR_WINDOWS[d]} level={levels[d]} band={band} />
          </g>
        )
      })}

      {DISTRICTS.map((d) => (
        <LandmarkBody key={d} district={d} fill={near} />
      ))}
      {litDistricts
        .filter((d) => !bands.some((b) => b.district === d))
        .map((d) => (
          <g key={d} opacity={landmarkOpacity(levels[d])}>
            <g style={cut(d)}>
              <LandmarkLights district={d} />
            </g>
          </g>
        ))}
    </svg>
  )
}
