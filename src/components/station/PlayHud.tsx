import EchoOrb from '../visuals/EchoOrb'
import { IconClock } from '../ui/icons'

function Hearts({ left, total }: { left: number; total: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${left} of ${total} lives left`}>
      {Array.from({ length: total }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${i < left ? 'text-danger-500' : 'text-white/15'}`}
          style={i === left ? { animation: 'nope 0.45s ease-in-out' } : undefined}
        >
          <path
            fill="currentColor"
            d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2 0 3.6 1.1 4.3 2.6.7-1.5 2.3-2.6 4.3-2.6 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
          />
        </svg>
      ))}
    </span>
  )
}

/** Countdown for a timed part. */
export function SurgeClock({
  remaining,
  total,
  bonusKey,
  bonus,
}: {
  remaining: number
  total: number
  bonusKey: number
  bonus: number
}) {
  const seconds = Math.ceil(Math.max(0, remaining) / 1000)
  const ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0
  const urgent = remaining <= 8000

  return (
    <span className="relative shrink-0">
      <span
        role="timer"
        aria-label={`${seconds} seconds left`}
        className={`relative flex items-center gap-2 overflow-hidden rounded-full border-2 bg-navy-900 px-4 py-1 ${
          urgent ? 'border-danger-500 text-danger-400' : 'border-glow/50 text-white'
        }`}
      >
        {/* The time that is left, as a fill behind the number. */}
        <span
          className={`absolute inset-0 origin-left transition-transform duration-300 ease-linear ${
            urgent ? 'bg-danger-600/40' : 'bg-glow/25'
          }`}
          style={{ transform: `scaleX(${ratio})` }}
          aria-hidden
        />
        <IconClock className="relative h-5 w-5" />
        <span className="relative min-w-[3.25rem] text-right font-mono text-lg font-bold tabular-nums">
          {seconds}s
        </span>
      </span>
      {bonusKey > 0 && (
        <span
          key={bonusKey}
          className="absolute left-1/2 top-full mt-1 -translate-x-1/2 text-sm font-bold text-glow"
          style={{ animation: 'bonus-rise 1.6s ease-out both' }}
        >
          +{bonus}s
        </span>
      )}
    </span>
  )
}

/** The glitch's health and the player's lives in a Check-In. */
export function GlitchBar({
  line,
  cleared,
  total,
  lives,
  maxLives,
  hit,
  solved,
}: {
  line: string
  cleared: number
  total: number
  lives: number
  maxLives: number
  hit: number
  solved: boolean
}) {
  const left = Math.max(0, 1 - cleared / Math.max(1, total))
  return (
    <div
      key={hit}
      className="mt-5 flex items-center gap-4 rounded-3xl border-2 border-danger-500/60 bg-danger-600/10 p-3 sm:p-4"
      style={hit > 0 ? { animation: 'shake 0.4s ease-in-out both' } : undefined}
    >
      {/* Knocked back once for every round the player wins. Checking `solved`
          keeps a mistake, which remounts this bar, from replaying it. */}
      <span
        key={cleared}
        className="shrink-0"
        style={solved ? { animation: 'glitch-recoil 0.55s ease-out backwards' } : undefined}
      >
        <EchoOrb mood="glitch" size="3.5rem" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-sm italic text-white/80 sm:text-base">“{line}”</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-sm text-danger-400">Glitch</span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-navy-800">
            <div
              className="h-full rounded-full bg-danger-500 transition-[width] duration-700"
              style={{ width: `${left * 100}%` }}
            />
          </div>
          <Hearts left={lives} total={maxLives} />
        </div>
      </div>
    </div>
  )
}
