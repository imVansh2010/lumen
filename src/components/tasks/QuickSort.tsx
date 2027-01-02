import { useEffect, useState } from 'react'
import type { QuickSortTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import EmojiGlyph from '../ui/EmojiGlyph'
import { IconArrow } from '../ui/icons'
import type { MechanicProps } from './types'

/** One card at a time, two bins. Arrow keys work too, so it can be played fast. */
export default function QuickSort({
  task,
  solved,
  revealed,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<QuickSortTask>) {
  const [order] = useState(() => shuffle(task.cards.map((_, i) => i)))
  const [index, setIndex] = useState(0)
  const [flash, setFlash] = useState<0 | 1 | null>(null)
  /** Tries at this card that went into the wrong bin. */
  const [misses, setMisses] = useState(0)
  const [tally, setTally] = useState<[number, number]>([0, 0])

  const card = task.cards[order[Math.min(index, order.length - 1)]]

  const drop = (bin: 0 | 1) => {
    if (solved || index >= order.length) return
    if (bin !== card.bin) {
      setMisses((n) => n + 1)
      onMistake(card.why)
      return
    }
    sfx.sort()
    setMisses(0)
    setFlash(bin)
    setTally((t) => (bin === 0 ? [t[0] + 1, t[1]] : [t[0], t[1] + 1]))
    const next = index + 1
    setIndex(next)
    if (next >= order.length) onSolved()
    else onProgress()
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Holding a key down would sort every card into the same bin.
      if (e.repeat) return
      if (e.key === 'ArrowLeft') drop(0)
      if (e.key === 'ArrowRight') drop(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  const done = index >= order.length || solved

  if (revealed)
    return (
      <div className="mt-6 grid animate-fade-in gap-3 sm:grid-cols-2 sm:gap-5">
        {task.bins.map((bin, b) => (
          <div
            key={bin}
            className={`rounded-3xl border-2 bg-navy-900 p-5 ${b === 0 ? 'border-glow/50' : 'border-danger-500/60'}`}
          >
            <p className="font-display text-lg font-bold text-white">{bin}</p>
            <ul className="mt-3 space-y-2">
              {task.cards
                .filter((c) => c.bin === b)
                .map((c) => (
                  <li key={c.text} className="flex items-center gap-3 leading-snug text-white/90">
                    {c.emoji && <EmojiGlyph emoji={c.emoji} className="h-7 w-7 shrink-0" />}
                    {c.text}
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    )

  return (
    <div className="mt-6">
      <div className="flex justify-center gap-1.5">
        {order.map((_, i) => (
          <span
            key={i}
            className={`h-2 w-6 rounded-full ${i < index ? 'bg-glow' : i === index && !done ? 'bg-white' : 'bg-white/15'}`}
          />
        ))}
      </div>

      <div className="mt-5 grid grid-cols-[1fr_minmax(0,1.4fr)_1fr] items-center gap-3 sm:gap-5">
        <BinButton
          label={task.bins[0]}
          count={tally[0]}
          side="left"
          flash={flash === 0}
          onClick={() => drop(0)}
          disabled={done}
          onFlashEnd={() => setFlash(null)}
        />

        <div className="min-h-[11rem]">
          {!done ? (
            <div
              // A new key plays the shake again after every miss.
              key={`${index}-${misses}`}
              className={`flex min-h-[11rem] flex-col items-center justify-center gap-3 rounded-3xl border-2 bg-navy-900/90 p-5 text-center shadow-hud ${
                misses ? 'border-danger-500' : 'border-white/30'
              }`}
              style={{
                animation: misses
                  ? 'nope 0.45s ease-in-out'
                  : 'belt-drop 0.4s cubic-bezier(0.16, 1, 0.3, 1) both',
              }}
            >
              {card.emoji && <EmojiGlyph emoji={card.emoji} className="h-14 w-14" />}
              <p className="font-display text-lg font-bold leading-snug text-white sm:text-xl">
                {card.text}
              </p>
            </div>
          ) : (
            <div className="grid min-h-[11rem] place-items-center rounded-3xl border-2 border-glow/50 bg-glow/10 p-5 text-center font-display text-xl font-bold text-white">
              All {order.length} sorted
            </div>
          )}
        </div>

        <BinButton
          label={task.bins[1]}
          count={tally[1]}
          side="right"
          flash={flash === 1}
          onClick={() => drop(1)}
          disabled={done}
          onFlashEnd={() => setFlash(null)}
        />
      </div>
      <p className="mt-3 hidden text-center text-sm text-white/40 sm:block">
        Tip: the ← and → keys sort too
      </p>
    </div>
  )
}

function BinButton({
  label,
  count,
  side,
  flash,
  disabled,
  onClick,
  onFlashEnd,
}: {
  label: string
  count: number
  side: 'left' | 'right'
  flash: boolean
  disabled: boolean
  onClick: () => void
  onFlashEnd: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      onAnimationEnd={onFlashEnd}
      className={`flex min-h-[9rem] flex-col items-center justify-center gap-2 rounded-3xl border-2 px-2 py-4 transition-colors ${
        side === 'left'
          ? 'border-glow/50 bg-glow/10 hover:bg-glow/20'
          : 'border-danger-500/60 bg-danger-600/15 hover:bg-danger-600/25'
      }`}
      style={flash ? { animation: 'bin-flash 0.5s ease-out' } : undefined}
    >
      <IconArrow dir={side} className="h-6 w-6 text-white/70" />
      <span className="text-center font-display text-base font-bold leading-tight text-white sm:text-lg">
        {label}
      </span>
      <span className="font-mono text-xs text-white/60">{count}</span>
    </button>
  )
}
