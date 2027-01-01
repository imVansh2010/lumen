import { LEVEL_ORDER, LEVELS, type Level } from '../game/difficulty'
import TotLink from './ui/TotLink'
import Bolt from './visuals/Bolt'

interface Props {
  current: Level | null
  onPick: (level: Level) => void
  onClose?: () => void
}

/** Full-screen chooser for Rookie / Pro / Expert. Shown on the first visit to
    the map, and any time after from the map's level button. */
export default function LevelPicker({ current, onPick, onClose }: Props) {
  return (
    <div
      className="absolute inset-0 z-50 flex overflow-y-auto bg-navy-950 px-4 py-8"
      style={{ animation: 'appear 0.4s ease-out' }}
    >
      <TotLink className="absolute left-4 top-4" />
      {/* `m-auto` centers it, and still lets a small screen scroll up to the top. */}
      <div className="m-auto w-full max-w-4xl animate-fade-in">
        <div className="flex flex-col items-center text-center">
          <Bolt mood="happy" size="5.5rem" />
          <h2 className="mt-3 text-balance font-display text-3xl font-extrabold text-white sm:text-4xl">
            How hard should Bolt push you?
          </h2>
          <p className="mt-2 max-w-xl text-white/75">
            Every level teaches the same lessons. You can switch any time from the map.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {LEVEL_ORDER.map((id, index) => {
            const l = LEVELS[id]
            const on = current === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onPick(id)}
                style={{ animation: `rise-in 0.5s ease-out ${0.3 + index * 0.12}s backwards` }}
                className={`group relative flex flex-col items-start gap-2 overflow-hidden rounded-3xl border-2 p-5 text-left transition-colors ${
                  on
                    ? 'border-white bg-white/15'
                    : id === 'expert'
                      ? 'border-danger-500/60 bg-danger-600/10 hover:bg-danger-600/20'
                      : 'border-white/20 bg-navy-900/80 hover:border-glow/60 hover:bg-glow/10'
                }`}
              >
                <span className="font-display text-2xl font-extrabold text-white">{l.name}</span>
                <span className="text-white/75">{l.blurb}</span>
                {on && <span className="mt-1 text-sm text-white">Current level</span>}
              </button>
            )
          })}
        </div>

        {onClose && (
          <div className="mt-6 flex justify-center">
            <button type="button" onClick={onClose} className="btn btn-ghost">
              Keep my level
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
