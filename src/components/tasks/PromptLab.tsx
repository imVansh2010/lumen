import { useState } from 'react'
import type { PromptLabTask, PromptKey } from '../../game/tasks'
import { PROMPT_RECIPE } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import { IconCheck, IconCross } from '../ui/icons'
import type { MechanicProps } from './types'

function recipe(key: PromptKey | 'test') {
  return PROMPT_RECIPE.find((r) => r.key === key)!
}

/** The PROMPT letters as a strip of tiles. Exported for the briefing and the
    debug task so the recipe always looks the same. */
export function RecipeStrip({
  active,
  onPick,
  marks,
}: {
  active?: PromptKey | 'test' | null
  onPick?: (key: PromptKey) => void
  marks?: Partial<Record<PromptKey, 'good' | 'bad'>>
}) {
  return (
    <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
      {PROMPT_RECIPE.map((r) => {
        const mark = r.key !== 'test' ? marks?.[r.key] : undefined
        const clickable = Boolean(onPick) && r.key !== 'test'
        const Tag = clickable ? 'button' : 'div'
        return (
          <Tag
            key={r.key}
            {...(clickable
              ? { type: 'button' as const, onClick: () => onPick?.(r.key as PromptKey) }
              : {})}
            className={`flex flex-col items-center rounded-2xl border-2 px-1 py-2 text-center transition-all ${
              mark === 'bad'
                ? 'border-danger-500 bg-danger-600/25'
                : mark === 'good' || active === r.key
                  ? 'border-white bg-white/15'
                  : 'border-white/15 bg-navy-900/70'
            } ${clickable ? 'hover:border-white/60 hover:bg-white/10' : ''}`}
          >
            <span
              className={`font-display text-2xl font-extrabold ${
                r.key === 'test' ? 'text-danger-400' : 'text-glow'
              }`}
            >
              {r.letter}
            </span>
            <span className="text-[0.6875rem] font-bold leading-tight text-white/85 sm:text-xs">
              {r.name}
            </span>
          </Tag>
        )
      })}
    </div>
  )
}

export default function PromptLab({
  task,
  solved,
  onMistake,
  onSolved,
}: MechanicProps<PromptLabTask>) {
  const [orders] = useState(() => task.slots.map((s) => shuffle(s.options.map((_, i) => i))))
  const [choice, setChoice] = useState<(number | null)[]>(() => task.slots.map(() => null))
  const [bad, setBad] = useState<number[]>([])
  const [ran, setRan] = useState(false)

  const pick = (slot: number, opt: number) => {
    if (solved) return
    sfx.tap(true)
    setChoice((c) => c.map((v, i) => (i === slot ? opt : v)))
    setBad((b) => b.filter((x) => x !== slot))
    setRan(false)
  }

  const ready = choice.every((c) => c !== null)
  const assembled = task.slots
    .map((s, i) => (choice[i] === null ? null : s.options[choice[i] as number].text))
    .filter(Boolean)
    .join(' ')

  const test = () => {
    if (!ready || solved) return
    const wrong = task.slots
      .map((s, i) => (s.options[choice[i] as number].good ? -1 : i))
      .filter((i) => i >= 0)
    setRan(true)
    if (wrong.length === 0) {
      onSolved()
      return
    }
    setBad(wrong)
    const first = task.slots[wrong[0]]
    const note = first.options[choice[wrong[0]] as number].note
    onMistake(
      `${recipe(first.key).name}: ${note}${wrong.length > 1 ? ` (${wrong.length} parts need a tweak.)` : ''}`,
    )
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-3xl border-2 border-glow/40 bg-glow/10 p-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-glow/80">The job</p>
        <p className="mt-1 text-lg text-white">{task.goal}</p>
      </div>

      <div className="space-y-3">
        {task.slots.map((slot, si) => {
          const r = recipe(slot.key)
          const isBad = bad.includes(si)
          return (
            <div
              key={slot.key}
              className={`rounded-3xl border-2 p-3 sm:p-4 ${
                isBad ? 'border-danger-500 bg-danger-600/15' : 'border-white/10 bg-navy-900/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-800 font-display text-xl font-extrabold text-glow">
                  {r.letter}
                </span>
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold uppercase tracking-widest text-white">
                    {r.name}
                  </p>
                  <p className="text-sm text-white/60">{r.ask}</p>
                </div>
                {isBad && <IconCross className="ml-auto h-5 w-5 text-danger-400" />}
                {solved && <IconCheck className="ml-auto h-5 w-5 text-glow" />}
              </div>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {orders[si].map((oi) => {
                  const on = choice[si] === oi
                  return (
                    <button
                      key={oi}
                      type="button"
                      disabled={solved}
                      onClick={() => pick(si, oi)}
                      aria-pressed={on}
                      className={`rounded-2xl border-2 px-3 py-2.5 text-left text-sm leading-snug transition-all sm:text-base ${
                        on
                          ? isBad
                            ? 'border-danger-500 bg-danger-600/30 text-white'
                            : 'border-white bg-white text-navy-950'
                          : 'border-white/15 bg-white/5 text-white/85 hover:border-white/50'
                      }`}
                    >
                      {slot.options[oi].text}
                    </button>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>

      <div className="rounded-3xl border-2 border-white/15 bg-navy-950/80 p-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">Your prompt</p>
        <p className="mt-1 min-h-[3rem] font-mono text-sm leading-relaxed text-white/90 sm:text-base">
          {assembled || 'Pick one piece for each letter.'}
        </p>
      </div>

      {!solved && (
        <div className="flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={test}
            disabled={!ready}
            className="btn btn-primary gap-2 px-7 py-3 text-lg"
          >
            <span className="font-extrabold text-danger-600">T</span> Test it
          </button>
          {ran && bad.length > 0 && (
            <p className="text-sm text-white/60">Tweak the red part and test again.</p>
          )}
        </div>
      )}

      {solved && (
        <div className="flex items-start gap-2 animate-fade-in">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-glow/40 bg-navy-800 text-lg">
            🤖
          </span>
          <div className="whitespace-pre-line rounded-2xl rounded-tl-sm border border-glow/25 bg-navy-800/90 px-4 py-3 text-white/90">
            {task.result}
          </div>
        </div>
      )}
    </div>
  )
}
