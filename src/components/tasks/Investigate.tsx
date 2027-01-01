import { useState } from 'react'
import type { InvestigateTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import EmojiGlyph from '../ui/EmojiGlyph'
import type { MechanicProps } from './types'

/** Spend a few checks on a claim, then decide what it is worth. */
export default function Investigate({
  task,
  solved,
  revealed,
  onMistake,
  onSolved,
}: MechanicProps<InvestigateTask>) {
  const [opened, setUsed] = useState<number[]>([])
  // With the answer come as many notes as there was time for.
  const used = revealed
    ? [...new Set([...opened, ...task.checks.keys()])].slice(0, task.limit)
    : opened
  const [ruledOut, setRuledOut] = useState<string[]>([])
  const [options] = useState(() => shuffle(task.options))
  const left = task.limit - used.length
  const ready = used.length > 0 || solved

  const check = (i: number) => {
    if (left <= 0 || used.includes(i)) return
    sfx.click()
    setUsed((u) => [...u, i])
  }

  const decide = (option: string) => {
    if (option === task.answer) {
      onSolved()
      return
    }
    setRuledOut((r) => [...r, option])
    onMistake('That doesn’t match what you found. Read your notes again.')
  }

  return (
    <div className="mt-6 space-y-4">
      <div className="flex items-center gap-4 rounded-2xl border-2 border-white/15 bg-navy-900/80 p-4">
        <EmojiGlyph emoji={task.emoji} className="h-14 w-14 shrink-0" />
        <div>
          <p className="text-lg font-semibold leading-snug text-white">{task.claim}</p>
          <p className="mt-1 text-sm text-glow/80">{task.source}</p>
        </div>
      </div>

      <div>
        <p className="text-sm text-white/70">
          {left > 0 && !solved
            ? `You have time for ${left} ${left === 1 ? 'check' : 'checks'}. Which ones will tell you the most?`
            : 'Your notes'}
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {task.checks.map((c, i) => {
            const open = used.includes(i)
            return (
              <button
                key={c.name}
                type="button"
                disabled={open || left <= 0 || solved}
                onClick={() => check(i)}
                className={`rounded-2xl border-2 px-4 py-3 text-left ${
                  open
                    ? 'border-glow/50 bg-glow/10'
                    : left <= 0 || solved
                      ? 'border-white/10 opacity-40'
                      : 'border-white/20 bg-white/5 hover:border-white/60'
                }`}
              >
                <span className="block font-bold text-white">{c.name}</span>
                {open && (
                  <span className="mt-1 block animate-fade-in text-white/85">{c.finds}</span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Dimmed until something has been checked. It is there from the start, so the round doesn't
          grow or look off center. */}
      <div className={`transition-opacity ${ready ? '' : 'opacity-50'}`}>
        <p className="text-center text-sm text-glow/80">
          {ready ? 'Your decision' : 'Check a source, then decide'}
        </p>
        <div className="mt-2 grid gap-2 sm:grid-cols-3">
          {options.map((o) => (
            <button
              key={o}
              type="button"
              disabled={!ready || solved || ruledOut.includes(o)}
              onClick={() => decide(o)}
              className={`btn px-4 py-3 text-base ${solved && o === task.answer ? 'btn-primary disabled:opacity-100' : 'btn-ghost'} ${ruledOut.includes(o) ? 'opacity-40' : ''} ${ready ? '' : 'disabled:opacity-100'}`}
            >
              {o}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
