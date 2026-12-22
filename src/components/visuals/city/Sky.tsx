import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import { random } from './cityPlan'

/* Everything behind and around the buildings: stars, aurora, clouds. */

const rand = random(77)
const STARS = Array.from({ length: 120 }, (_, i) => ({
  x: rand() * 100,
  y: rand() ** 1.3 * 60,
  size: 1 + rand() * 1.8,
  opacity: 0.3 + rand() * 0.6,
  delay: rand() * 5,
  twinkle: i % 5 === 0,
}))

function Stars() {
  return (
    <>
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.size,
            height: s.size,
            opacity: s.opacity,
            animation: s.twinkle
              ? `twinkle ${3 + s.delay / 2}s ease-in-out ${s.delay}s infinite`
              : undefined,
          }}
        />
      ))}
    </>
  )
}

/* Soft smudges of cloud, kept to the sides so the middle stays clear for Echo. */
const CLOUDS = [
  { top: '22%', left: '4%', opacity: 0.5, sway: 30, seconds: 52, delay: 0 },
  { top: '36%', left: '20%', opacity: 0.38, sway: 22, seconds: 68, delay: -14 },
  { top: '16%', left: '72%', opacity: 0.4, sway: 34, seconds: 80, delay: -40 },
  { top: '40%', left: '82%', opacity: 0.3, sway: 18, seconds: 60, delay: -30 },
]

function Clouds() {
  return (
    <>
      {CLOUDS.map((c) => (
        <div
          key={c.top}
          className="absolute h-14 w-52"
          style={
            {
              top: c.top,
              left: c.left,
              opacity: c.opacity,
              '--sway': `${c.sway}px`,
              animation: `cloud-sway ${c.seconds}s ease-in-out ${c.delay}s infinite`,
            } as CSSProperties
          }
        >
          <div className="absolute left-0 top-4 h-9 w-24 rounded-full bg-white/10 blur-[6px]" />
          <div className="absolute left-12 top-0 h-14 w-28 rounded-full bg-white/10 blur-[8px]" />
          <div className="absolute left-28 top-5 h-9 w-24 rounded-full bg-white/10 blur-[6px]" />
        </div>
      ))}
    </>
  )
}

function Aurora() {
  return (
    <div
      className="absolute -top-24 left-0 h-[70%] w-[140%] blur-2xl"
      style={{
        background:
          'linear-gradient(100deg, transparent, rgba(124,199,255,0.24), rgba(120,130,235,0.12), transparent)',
        animation: 'aurora-sway 16s ease-in-out infinite',
      }}
    />
  )
}

/* A shooting star: a glowing head drags a fading tail along its path.
   `dx`/`dy` are in vw so the fall is proportional at every viewport, and the
   angle is derived from them so the streak always lies exactly along its
   direction of travel — head leading, tail behind. Each star streaks once
   when it is spawned; ShootingStars unmounts it afterwards. */
function ShootingStar({
  top,
  left,
  dx,
  dy,
  duration,
}: {
  top: string
  left: string
  dx: number
  dy: number
  /** Seconds the streak takes to cross the sky. */
  duration: number
}) {
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return (
    <div
      className="pointer-events-none absolute"
      style={
        {
          top,
          left,
          animation: `shoot ${duration}s linear forwards`,
          '--dx': `${dx}vw`,
          '--dy': `${dy}vw`,
        } as CSSProperties
      }
      aria-hidden
    >
      <span
        className="relative block h-[1.5px] w-[clamp(48px,6vw,130px)]"
        style={{ transform: `rotate(${angle}deg)` }}
      >
        <span
          className="absolute inset-0 rounded-full"
          style={{
            background:
              'linear-gradient(90deg, rgba(156,200,255,0) 0%, rgba(156,200,255,0.6) 55%, rgba(255,255,255,0.95) 100%)',
          }}
        />
        <span
          className="absolute -right-[3px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full bg-white"
          style={{ boxShadow: '0 0 8px 2px rgba(156,200,255,0.7)' }}
        />
      </span>
    </div>
  )
}

/* One randomly thrown star: born in an outer quarter of the sky and sent
   only *further outwards* — so it can never cross the centre column where
   Echo floats on the title screen, or where the cast stands on stage. */
function makeShot(id: number) {
  const fromLeft = Math.random() < 0.5
  const duration = 1.4 + Math.random() * 1.4
  return {
    id,
    top: `${2 + Math.random() * 18}%`,
    left: fromLeft ? `${2 + Math.random() * 28}%` : `${70 + Math.random() * 28}%`,
    dx: (fromLeft ? -1 : 1) * (16 + Math.random() * 10),
    dy: 8 + Math.random() * 7,
    duration,
    /** Unmount just past the end of the streak — it is invisible by then. */
    removeAfter: duration * 1000 + 400,
  }
}

/* Shooting stars on a random schedule: every few seconds a star is born at a
   fresh spot, streaks once, and is removed. Nothing loops, so the sky never
   repeats the same pattern. */
function ShootingStars() {
  const [shots, setShots] = useState<ReturnType<typeof makeShot>[]>([])

  useEffect(() => {
    let nextId = 0
    const timers = new Set<number>()

    const schedule = (gapMs: number) => {
      timers.add(
        window.setTimeout(() => {
          const shot = makeShot(nextId++)
          setShots((s) => [...s, shot])
          timers.add(
            window.setTimeout(() => {
              setShots((s) => s.filter((x) => x.id !== shot.id))
            }, shot.removeAfter),
          )
          // Often enough to catch one, rare enough that each still feels
          // like a small event.
          schedule(4000 + Math.random() * 6000)
        }, gapMs),
      )
    }
    // The first one shows up quickly, but never at a fixed moment.
    schedule(2000 + Math.random() * 4000)

    return () => {
      for (const t of timers) window.clearTimeout(t)
    }
  }, [])

  return (
    <>
      {shots.map((s) => (
        <ShootingStar
          key={s.id}
          top={s.top}
          left={s.left}
          dx={s.dx}
          dy={s.dy}
          duration={s.duration}
        />
      ))}
    </>
  )
}

export default function Sky() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {/* Dark overhead, so white text stays readable, and a glow at the horizon
          for the skyline to stand against. */}
      <div
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(to bottom, #070F22, #0B1A38 35%, #17315F 68%, #24508F 100%)',
        }}
      />
      <Aurora />
      <Stars />
      <ShootingStars />
      <Clouds />
    </div>
  )
}
