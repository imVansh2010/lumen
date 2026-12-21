import { LEVEL_ORDER, LEVELS, type Level } from '../game/difficulty'
import Bolt from './visuals/Bolt'

interface Props {
  current: Level | null
  onPick: (level: Level) => void
  onClose?: () => void
}

/** Full-screen chooser for Rookie / Pro / Expert. Shown on the first visit to
    the map, and any time after from the map's level chip. */
export default function LevelPicker({ current, onPick, onClose }: Props) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-navy-950/90 px-4 py-8 backdrop-blur-sm">
      <div className="w-full max-w-4xl animate-fade-in">
        <div className="flex flex-col items-center text-center">
          <Bolt mood="happy" size="5.5rem" />
          <h2 className="mt-3 font-display text-3xl font-extrabold text-white sm:text-4xl">
            How hard should Bolt push you?
          </h2>
          <p className="mt-2 max-w-xl text-white/75">
            Every level teaches the same lessons. You can switch any time from the map.
          </p>
        </div>

        <div className="mt-7 grid gap-4 sm:grid-cols-3">
          {LEVEL_ORDER.map((id) => {
            const l = LEVELS[id]
            const on = current === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onPick(id)}
                className={`flex flex-col items-start gap-2 rounded-3xl border-2 p-5 text-left transition-all hover:-translate-y-1 ${
                  on
                    ? 'border-white bg-white/15 shadow-glow-white'
                    : id === 'expert'
                      ? 'border-danger-500/60 bg-danger-600/10 hover:bg-danger-600/20'
                      : 'border-white/20 bg-navy-900/80 hover:border-glow/60 hover:bg-glow/10'
                }`}
              >
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-glow/80">
                  {l.grade}
                </span>
                <span className="font-display text-2xl font-extrabold text-white">{l.name}</span>
                <span className="text-white/75">{l.blurb}</span>
                {on && (
                  <span className="mt-1 font-mono text-[0.625rem] uppercase tracking-[0.22em] text-white">
                    Current level
                  </span>
                )}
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
