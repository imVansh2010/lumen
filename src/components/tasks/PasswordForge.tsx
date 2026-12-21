import { useState } from 'react'
import type { PasswordTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import type { MechanicProps } from './types'

type Piece = PasswordTask['pieces'][number]

/** A rough strength score: length counts most, mixing kinds of characters
    helps, and anything guessable drags it right down. */
function strength(pieces: Piece[]): { score: number; label: string } {
  const pw = pieces.map((p) => p.text).join('')
  let kinds = 0
  if (/[a-z]/.test(pw)) kinds++
  if (/[A-Z]/.test(pw)) kinds++
  if (/[0-9]/.test(pw)) kinds++
  if (/[^A-Za-z0-9]/.test(pw)) kinds++
  let score = Math.min(100, pw.length * 4.5 + kinds * 6)
  if (pieces.some((p) => p.personal)) score = Math.min(score, 25)
  if (pieces.some((p) => p.common)) score = Math.min(score, 30)
  const label = score >= 75 ? 'Strong' : score >= 45 ? 'Okay' : pw ? 'Weak' : 'Empty'
  return { score, label }
}

export default function PasswordForge({
  task,
  solved,
  onMistake,
  onSolved,
}: MechanicProps<PasswordTask>) {
  const [order] = useState(() => shuffle(task.pieces.map((_, i) => i)))
  const [built, setBuilt] = useState<number[]>([])

  const pieces = built.map((i) => task.pieces[i])
  const { score, label } = strength(pieces)

  const add = (i: number) => {
    if (solved) return
    if (built.includes(i)) {
      sfx.tap(false)
      setBuilt((b) => b.filter((x) => x !== i))
      return
    }
    if (built.length >= task.maxPieces) return
    sfx.tap(true)
    setBuilt((b) => [...b, i])
  }

  const lock = () => {
    if (solved || built.length === 0) return
    const personal = pieces.find((p) => p.personal)
    if (personal) {
      onMistake(
        `"${personal.text}" is ${personal.personal}. Anyone who reads ${task.profile.name}'s profile could try it.`,
      )
      return
    }
    const common = pieces.find((p) => p.common)
    if (common) {
      onMistake(
        `"${common.text}" shows up on every list of most-used passwords. It gets tried first.`,
      )
      return
    }
    if (score < 75) {
      onMistake('Still too easy to crack. Make it longer, and mix in a number or a symbol.')
      return
    }
    onSolved()
  }

  const barColor = score >= 75 ? 'bg-glow' : score >= 45 ? 'bg-white' : 'bg-danger-500'

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_1.4fr]">
      <div className="rounded-3xl border-2 border-white/15 bg-white p-4 text-navy-950">
        <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-navy-950/50">
          Public profile
        </p>
        <p className="mt-1 font-display text-xl font-bold">{task.profile.name}</p>
        <ul className="mt-2 space-y-1 text-sm">
          {task.profile.facts.map((f) => (
            <li key={f}>• {f}</li>
          ))}
        </ul>
      </div>

      <div className="space-y-3">
        <div className="rounded-3xl border-2 border-white/15 bg-navy-950/80 p-4">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/50">
            New password · up to {task.maxPieces} pieces
          </p>
          <p className="mt-1 min-h-[2.25rem] break-all font-mono text-2xl text-white">
            {pieces.map((p) => p.text).join('') || '…'}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full bg-navy-800">
              <div
                className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                style={{ width: `${score}%` }}
              />
            </div>
            <span className="w-16 text-right font-display text-sm font-bold text-white">
              {label}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {order.map((i) => {
            const on = built.includes(i)
            return (
              <button
                key={i}
                type="button"
                disabled={solved}
                onClick={() => add(i)}
                className={`rounded-xl border-2 px-3 py-2 font-mono text-base transition-all ${
                  on
                    ? 'border-white bg-white text-navy-950'
                    : 'border-white/20 bg-white/5 text-white hover:border-white/60'
                }`}
              >
                {task.pieces[i].text}
              </button>
            )
          })}
        </div>

        {!solved && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={lock}
              disabled={built.length === 0}
              className="btn btn-primary px-7 py-3 text-lg"
            >
              Lock it in
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
