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
  onPick,
  marks,
}: {
  onPick?: (key: PromptKey) => void
  marks?: Partial<Record<PromptKey, 'bad'>>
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
            className={`flex flex-col items-center rounded-2xl border-2 px-1 py-2 text-center transition-colors ${
              mark === 'bad'
                ? 'border-danger-500 bg-danger-600/25'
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
  revealed,
  onMistake,
  onSolved,
}: MechanicProps<PromptLabTask>) {
  const [orders] = useState(() => task.slots.map((s) => shuffle(s.options.map((_, i) => i))))
  const [chosen, setChoice] = useState<(number | null)[]>(() => task.slots.map(() => null))
  const [missed, setBad] = useState<number[]>([])
  const choice = revealed ? task.slots.map((s) => s.options.findIndex((o) => o.good)) : chosen
  const bad = revealed ? [] : missed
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
      `${recipe(first.key).name}: ${note}${wrong.length > 1 ? ` (${wrong.length} parts need a change.)` : ''}`,
    )
  }

  return (
    <div className="mt-5 space-y-3">
      <div className="rounded-3xl border-2 border-glow/40 bg-glow/10 px-4 py-3 sm:flex sm:items-baseline sm:gap-4">
        <p className="shrink-0 text-glow/80">What you need</p>
        <p className="text-lg text-white">{task.goal}</p>
      </div>

      <div className="grid gap-3 lg:grid-cols-2">
        {task.slots.map((slot, si) => {
          const r = recipe(slot.key)
          const isBad = bad.includes(si)
          return (
            <div
              key={slot.key}
              className={`rounded-3xl border-2 p-3 ${
                isBad ? 'border-danger-500 bg-danger-600/15' : 'border-white/10 bg-navy-900/70'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-navy-800 font-display text-xl font-extrabold text-glow">
                  {r.letter}
                </span>
                <div className="flex min-w-0 flex-wrap items-baseline gap-x-3">
                  <p className="font-display font-bold text-white">{r.name}</p>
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
                      className={`rounded-2xl border-2 px-3 py-2 text-left text-sm leading-snug transition-colors ${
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
        <div className="flex flex-col rounded-3xl border-2 border-white/15 bg-navy-950/80 px-4 py-3">
          <p className="text-sm text-white/60">{solved ? 'The AI’s answer' : 'Your prompt'}</p>
          {solved ? (
            <p className="mt-1 animate-fade-in whitespace-pre-line text-sm leading-snug text-white">
              {task.result}
            </p>
          ) : (
            <p className="mb-2 mt-1 text-sm leading-snug text-white/90">
              {assembled || 'Pick one option for each part.'}
            </p>
          )}
          {!solved && (
            <div className="mt-auto flex items-center gap-4">
              <button
                type="button"
                onClick={test}
                disabled={!ready}
                className="btn btn-primary shrink-0 gap-2 px-6 py-2.5 text-lg"
              >
                <span className="font-extrabold text-danger-600">T</span> Test it
              </button>
              {ran && bad.length > 0 && (
                <p className="text-sm text-white/70">Change the red part and test again.</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
