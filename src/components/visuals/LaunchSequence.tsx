import type { CSSProperties } from 'react'
import { random } from './city/cityPlan'

/** Whole move from button press to the story's first line. */
export const LAUNCH_MS = 2400
/** When the clouds cover the screen, and the title can be swapped for the story. */
export const LAUNCH_SWAP_MS = 1170

const STREAKS = Array.from({ length: 48 }, (_, i) => ({
  // Uneven angles and lengths, but the same ones every time.
  angle: (i / 48) * 360 + ((i * 37) % 7),
  length: 10 + ((i * 11) % 7) * 5,
  delay: ((i * 13) % 12) * 45,
}))

/* One side of the cloud curtain: a solid body with puffs along its right edge,
   and a few paler puffs inside so it isn't a flat sheet when it fills the
   screen. The right-hand side is the same drawing mirrored. */
function cloudSide(seed: number) {
  const rand = random(seed)
  const edge = Array.from({ length: 9 }, (_, i) => ({
    x: 480 + rand() * 90,
    y: i * 112 + rand() * 40,
    r: 82 + rand() * 48,
  }))
  const inner = Array.from({ length: 11 }, (_, i) => ({
    x: 60 + rand() * 440,
    y: i * 90 + rand() * 40,
    r: 150 + rand() * 130,
  }))
  return { edge, inner }
}

/* Back to front. The nearest layer starts furthest out, so it moves fastest. */
const LAYERS = [
  { fill: '#3F63A0', out: '-104%' },
  { fill: '#2E5088', out: '-122%' },
  { fill: '#1F3C6E', out: '-140%' },
].flatMap((layer, i) => [
  { ...layer, right: false, ...cloudSide(20 + i) },
  { ...layer, right: true, ...cloudSide(40 + i) },
])

/** The dive from the title into the story: speed lines, then clouds that
    close in from both sides and part again on the city. */
export default function LaunchSequence() {
  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden" aria-hidden>
      <div className="absolute left-1/2 top-1/2">
        {STREAKS.map((s, i) => (
          <span key={i} className="absolute" style={{ transform: `rotate(${s.angle}deg)` }}>
            <span
              className="absolute h-[2px] rounded-full"
              style={{
                width: `${s.length}vmax`,
                transformOrigin: 'left center',
                background: 'linear-gradient(to right, transparent, #9CC8FF 60%, #FFFFFF)',
                animation: `launch-streak 0.6s cubic-bezier(0.55, 0, 0.9, 0.5) ${s.delay}ms both`,
              }}
            />
          </span>
        ))}
      </div>

      <svg className="absolute h-0 w-0">
        <radialGradient id="puff">
          <stop stopColor="#BBD6FF" stopOpacity="0.16" />
          <stop offset="1" stopColor="#BBD6FF" stopOpacity="0" />
        </radialGradient>
        {/* Soft rims from a gradient: a blur this large would drop frames. */}
        {LAYERS.filter((l) => !l.right).map((l) => (
          <radialGradient key={l.fill} id={`edge-${l.fill.slice(1)}`}>
            <stop offset="0.55" stopColor={l.fill} />
            <stop offset="1" stopColor={l.fill} stopOpacity="0" />
          </radialGradient>
        ))}
      </svg>
      {LAYERS.map((layer, i) => (
        <div
          key={i}
          className="absolute inset-y-0 left-0 w-[72%]"
          style={layer.right ? { left: 'auto', right: 0, transform: 'scaleX(-1)' } : undefined}
        >
          <svg
            viewBox="0 0 700 900"
            preserveAspectRatio="xMaxYMid slice"
            className="h-full w-full"
            style={
              {
                '--out': layer.out,
                animation: `launch-cloud ${LAUNCH_MS}ms both`,
              } as CSSProperties
            }
          >
            <g fill={layer.fill}>
              <rect x="-400" y="-300" width="850" height="1500" />
            </g>
            <g fill={`url(#edge-${layer.fill.slice(1)})`}>
              {layer.edge.map((c, n) => (
                <circle key={n} cx={c.x} cy={c.y} r={c.r * 1.55} />
              ))}
            </g>
            <g fill="url(#puff)">
              {layer.inner.map((c, n) => (
                <circle key={n} cx={c.x} cy={c.y} r={c.r} />
              ))}
            </g>
          </svg>
        </div>
      ))}
    </div>
  )
}
