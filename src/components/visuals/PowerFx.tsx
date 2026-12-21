import type { CSSProperties } from 'react'
import { DISTRICT_COUNT } from '../../game/blackout'
import type { PowerBand } from './SkyCity'

/* Effects that sit on top of the skyline while districts get their power
   back: a soft glow behind each lit district, a beam of light that drops onto
   the district being fixed, and fireworks once a district is fully online.
   Everything is plain CSS animation with `both` fill, so reduced-motion
   players (where index.css shortens every animation) just see the end state. */

/** Center of district `d` as a fraction of the city's width. */
const centerOf = (d: number) => (d + 0.5) / DISTRICT_COUNT

/** Same point, but measured on the full-screen layer. The skyline block is
    never narrower than 900px and stays centered, so this matches it. */
const screenX = (d: number) => `calc(50% + ${(centerOf(d) - 0.5).toFixed(4)} * max(100vw, 900px))`

/** Light spilling over a lit district. Goes inside the skyline block, on top
    of the towers, and blends as light so it brightens instead of covering. */
export function DistrictGlow({ levels, bands }: { levels: number[]; bands: PowerBand[] }) {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      {levels.map((level, d) => {
        const band = bands.find((b) => b.district === d)
        return (
          <span
            key={d}
            className="absolute bottom-0 h-[85%]"
            style={{
              left: `${(d / DISTRICT_COUNT) * 100}%`,
              width: `${100 / DISTRICT_COUNT}%`,
              background:
                'radial-gradient(ellipse 70% 80% at 50% 100%, rgba(156,200,255,0.34), rgba(156,200,255,0.1) 55%, transparent 78%)',
              mixBlendMode: 'screen',
              opacity: 0.2 + level * 0.8,
              transition: 'opacity 1.2s ease-out',
              animation: band ? `district-bloom 2.6s ease-out ${band.delay}s both` : undefined,
              ...(level <= 0 ? { opacity: 0 } : null),
            }}
          />
        )
      })}
    </div>
  )
}

/** A column of light that drops onto a district, then fades. */
export function PowerBeam({ district, delay }: { district: number; delay: number }) {
  return (
    <div
      className="pointer-events-none absolute inset-y-0 z-[1] w-24 -translate-x-1/2"
      style={{ left: screenX(district) }}
      aria-hidden
    >
      <span
        className="absolute inset-y-0 left-1/2 w-24 -translate-x-1/2"
        style={{
          background:
            'linear-gradient(to bottom, transparent, rgba(156,200,255,0.25) 30%, rgba(156,200,255,0.5))',
          filter: 'blur(14px)',
          transformOrigin: 'top',
          animation: `beam-drop 1.4s cubic-bezier(0.2, 0.7, 0.3, 1) ${delay}s both`,
        }}
      />
      <span
        className="absolute inset-y-0 left-1/2 w-1 -translate-x-1/2 rounded-full bg-white"
        style={{
          boxShadow: '0 0 12px 3px rgba(255,255,255,0.8)',
          transformOrigin: 'top',
          animation: `beam-drop 1.4s cubic-bezier(0.2, 0.7, 0.3, 1) ${delay}s both`,
        }}
      />
    </div>
  )
}

const SPARK_COLORS = ['#FFFFFF', '#9CC8FF', '#EF4444']
const SPARKS = 26

/** One burst: a bright flash, then sparks flying out and falling a little. */
function Burst({ x, y, delay, hue }: { x: string; y: string; delay: number; hue: number }) {
  return (
    <span className="absolute" style={{ left: x, top: y }}>
      <span
        className="absolute h-3 w-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-white"
        style={{
          boxShadow: '0 0 24px 10px rgba(255,255,255,0.7)',
          animation: `burst-flash 0.7s ease-out ${delay}s both`,
        }}
      />
      {Array.from({ length: SPARKS }, (_, i) => {
        const angle = (i / SPARKS) * Math.PI * 2
        const reach = 6.5 + ((i * 7) % 5) * 0.7
        return (
          <span
            key={i}
            className="absolute h-2 w-2 -translate-x-1/2 translate-y-1/2 rounded-full"
            style={
              {
                background: SPARK_COLORS[(i + hue) % SPARK_COLORS.length],
                boxShadow: `0 0 8px 1px ${SPARK_COLORS[(i + hue) % SPARK_COLORS.length]}`,
                '--dx': `${(Math.cos(angle) * reach).toFixed(2)}rem`,
                '--dy': `${(Math.sin(angle) * reach).toFixed(2)}rem`,
                animation: `spark-fly 1.8s cubic-bezier(0.15, 0.7, 0.35, 1) ${delay + 0.05}s both`,
              } as CSSProperties
            }
          />
        )
      })}
    </span>
  )
}

/** Five bursts over a district that just came fully back online, placed in
    the sky band above the rooftops. */
export function Fireworks({ district, delay }: { district: number; delay: number }) {
  const x = screenX(district)
  return (
    <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden>
      <Burst x={`calc(${x} - 4rem)`} y="44%" delay={delay} hue={0} />
      <Burst x={`calc(${x} + 5rem)`} y="36%" delay={delay + 0.4} hue={1} />
      <Burst x={`calc(${x} - 1rem)`} y="31%" delay={delay + 0.85} hue={2} />
      <Burst x={`calc(${x} + 9rem)`} y="42%" delay={delay + 1.25} hue={0} />
      <Burst x={`calc(${x} - 9rem)`} y="34%" delay={delay + 1.6} hue={1} />
    </div>
  )
}
