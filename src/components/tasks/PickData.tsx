import { useState } from 'react'
import type { PickDataTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import EmojiGlyph from '../ui/EmojiGlyph'
import { IconCheck, IconCross } from '../ui/icons'
import type { MechanicProps } from './types'

/** The player picks the training data, then sees how the AI does on new examples. */
export default function PickData({
  task,
  solved,
  revealed,
  onMistake,
  onSolved,
}: MechanicProps<PickDataTask>) {
  const [order] = useState(() => shuffle(task.sets.map((_, i) => i)))
  const [chosen, setPicked] = useState<number[]>([])
  const picked = revealed ? order.filter((i) => task.sets[i].good) : chosen
  const [ran, setRan] = useState(false)
  const full = picked.length === task.pick

  const broken = (t: PickDataTask['tests'][number]) => t.breaks.find((b) => picked.includes(b))
  const passes = (t: PickDataTask['tests'][number]) =>
    picked.includes(t.needs) && broken(t) === undefined

  const toggle = (i: number) => {
    const has = picked.includes(i)
    if (!has && full) return
    sfx.tap(!has)
    setRan(false)
    setPicked(has ? picked.filter((x) => x !== i) : [...picked, i])
  }

  const train = () => {
    setRan(true)
    const failed = task.tests.find((t) => !passes(t))
    if (failed) onMistake(task.sets[broken(failed) ?? failed.needs].note)
    else onSolved()
  }

  const shown = ran || solved
  return (
    <div className="mt-6 space-y-4">
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {order.map((i) => {
          const set = task.sets[i]
          const on = picked.includes(i)
          return (
            <button
              key={set.text}
              type="button"
              disabled={solved || (!on && full)}
              aria-label={set.text}
              aria-pressed={on}
              onClick={() => toggle(i)}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-semibold leading-snug transition-colors ${
                on
                  ? 'border-white bg-navy-600 text-white'
                  : 'border-white/20 bg-navy-900/80 text-white/85 enabled:hover:border-white/60 disabled:opacity-45'
              }`}
            >
              <EmojiGlyph emoji={set.emoji} className="h-10 w-10 shrink-0" />
              <span className="min-w-0 flex-1">{set.text}</span>
              {on && <IconCheck className="h-5 w-5 shrink-0" />}
            </button>
          )
        })}
      </div>

      {!shown && (
        <div className="flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={train}
            disabled={!full}
            className="btn btn-primary px-7 py-3 text-lg"
          >
            Train and test
          </button>
          <span className="text-white/70">
            {picked.length} of {task.pick} picked
          </span>
        </div>
      )}

      {shown && (
        <div className="animate-fade-in rounded-2xl border-2 border-white/15 bg-navy-900/80 p-4">
          <p className="text-white/75">
            {solved
              ? 'Test on new examples'
              : 'Test on new examples. Tap a set to take it out, then pick another.'}
          </p>
          <ul
            className={`mt-3 grid grid-cols-2 gap-2.5 ${task.tests.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'}`}
          >
            {task.tests.map((t) => {
              const ok = solved || passes(t)
              return (
                <li
                  key={t.name}
                  className={`flex flex-col items-center gap-1 rounded-xl border-2 px-2 py-3 text-center ${
                    ok ? 'border-white/20 bg-white/5' : 'border-danger-500 bg-danger-600/20'
                  }`}
                >
                  <EmojiGlyph emoji={t.emoji} className="h-12 w-12" />
                  <span className="text-sm text-white/75">{t.name}</span>
                  <span className="mt-auto flex items-center gap-1.5 font-bold text-white">
                    {ok ? (
                      <IconCheck className="h-4 w-4 shrink-0 text-glow" />
                    ) : (
                      <IconCross className="h-4 w-4 shrink-0 text-danger-400" />
                    )}
                    {ok ? t.truth : t.wrong}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
