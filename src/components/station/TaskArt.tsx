import type { ReactNode } from 'react'
import { hasTaskArt } from '../../game/tasks'
import type { Task } from '../../game/tasks'
import EmojiGlyph from '../ui/EmojiGlyph'

const FRAME =
  'mx-auto w-full max-w-md overflow-hidden rounded-2xl border-2 border-white/20 bg-navy-950'

function Plate({ children }: { children: ReactNode }) {
  return (
    <div
      className={`${FRAME} flex h-[9.75rem] items-center justify-center px-5 py-4 sm:h-[11.5rem]`}
    >
      {children}
    </div>
  )
}

export default function TaskArt({ task }: { task: Task }) {
  if (!hasTaskArt(task)) return null

  if (task.kind === 'cleanSet') {
    return (
      <Plate>
        <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
          {task.options.map((option) => (
            <span
              key={option.name}
              aria-hidden
              className="grid h-12 w-12 place-items-center rounded-xl border border-white/15 bg-navy-900/80 sm:h-16 sm:w-16"
            >
              <EmojiGlyph emoji={option.emoji} className="h-10 w-10 sm:h-12 sm:w-12" />
            </span>
          ))}
        </div>
      </Plate>
    )
  }

  if (task.kind === 'predictNext') {
    return (
      <Plate>
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
          {task.sequence.map((step, i) => (
            <span
              key={`${step}-${i}`}
              className="rounded-xl bg-navy-800 px-2.5 py-2 text-center font-display text-2xl leading-none text-white sm:px-3 sm:text-3xl"
            >
              {step}
            </span>
          ))}
          <span className="rounded-xl border border-dashed border-glow/60 bg-glow/10 px-2.5 py-2 text-center font-display text-2xl leading-none text-glow sm:px-3 sm:text-3xl">
            ?
          </span>
        </div>
      </Plate>
    )
  }

  if ((task.kind === 'fixLabel' || task.kind === 'sortCrate') && task.image) {
    const label = task.kind === 'fixLabel' ? task.badLabel : task.label
    return (
      <img
        src={task.image}
        alt={`Sample photo tagged “${label}”`}
        className={`${FRAME} aspect-[3/2] object-cover`}
        draggable={false}
      />
    )
  }

  if (task.kind !== 'fixLabel' && task.kind !== 'sortCrate' && task.kind !== 'judgeClaim') {
    return null
  }

  const name =
    task.kind === 'fixLabel' ? task.badLabel : task.kind === 'sortCrate' ? task.label : task.claim

  return (
    <Plate>
      <EmojiGlyph
        emoji={task.emoji}
        label={name}
        className="block h-24 w-24 select-none sm:h-[7.5rem] sm:w-[7.5rem]"
      />
    </Plate>
  )
}
