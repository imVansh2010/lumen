import { useState } from 'react'
import type { CleanSetTask, OrderStepsTask, Task } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import TaskArt from '../TaskArt'
import EmojiGlyph from '../EmojiGlyph'
import { IconCheck, IconCross } from '../ui/icons'

/* The original pick-one task widgets: specimen card, option grid, crates,
   prompt A/B, the dataset tiles and the step orderer. */

function LabelChip({ text, wrong }: { text: string; wrong?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-1 ${
        wrong ? 'border-danger-500/70 bg-danger-600/20' : 'border-white/30 bg-white/10'
      }`}
    >
      <span className={wrong ? 'text-danger-400' : 'text-white/60'}>
        {wrong ? (
          <IconCross className="h-4 w-4" />
        ) : (
          <span className="block h-2 w-2 rounded-[1px] border border-white/50" aria-hidden />
        )}
      </span>
      <span
        className={`font-display text-sm font-bold uppercase tracking-widest ${
          wrong ? 'text-danger-400' : 'text-white'
        }`}
      >
        Label: “{text}”
      </span>
    </span>
  )
}

export function ItemCard({ task }: { task: Task }) {
  return (
    <div
      className="rounded-3xl border-2 border-white/15 bg-navy-900/80 p-5 text-center sm:p-6"
      style={{ animation: 'belt-drop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both' }}
    >
      <TaskArt task={task} />
      <div className="mt-3.5 flex flex-col items-center gap-2.5">
        {task.kind === 'fixLabel' && <LabelChip text={task.badLabel} wrong />}
        {task.kind === 'sortCrate' && <LabelChip text={task.label} />}
        {task.kind === 'cleanSet' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              Set: “{task.label}”
            </span>
          </span>
        )}
        {task.kind === 'judgeClaim' && (
          <>
            <p className="max-w-md font-display text-lg font-bold text-white">“{task.claim}”</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-3 py-1 text-sm text-white/70">
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-glow/60">
                source
              </span>
              {task.source}
            </span>
          </>
        )}
        {task.kind === 'pickBetter' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              Same job · two prompts
            </span>
          </span>
        )}
        {task.kind === 'orderSteps' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              {task.steps.length} steps · unsorted
            </span>
          </span>
        )}
      </div>
    </div>
  )
}

export function ConveyorBelt() {
  return (
    <div className="relative mt-4 h-6 overflow-hidden rounded-full border-2 border-white/10 bg-navy-800">
      <div
        className="absolute inset-y-0 left-0 w-[140%]"
        style={{ animation: 'belt-scroll 1.2s linear infinite' }}
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.14) 0 14px, transparent 14px 40px)',
            transform: 'skewX(-24deg)',
          }}
        />
      </div>
    </div>
  )
}

export function SetTiles({
  task,
  selected,
  solved,
  attempt,
  onToggle,
}: {
  task: CleanSetTask
  selected: number[]
  solved: boolean
  attempt: number
  onToggle: (i: number) => void
}) {
  return (
    <div key={attempt} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {task.options.map((o, i) => {
        const picked = selected.includes(i)
        const revealed = solved && task.oddOnes.includes(i)
        return (
          <button
            key={o.name}
            type="button"
            disabled={solved}
            onClick={() => onToggle(i)}
            aria-pressed={picked}
            aria-label={o.name}
            className={`flex min-h-[7rem] flex-col items-center justify-center gap-1 rounded-3xl border-2 px-2 py-3 transition-all ${
              revealed
                ? 'border-danger-500 bg-danger-600/25 opacity-70'
                : picked
                  ? 'border-white bg-white/20 shadow-glow-white'
                  : 'border-white/20 bg-white/5 hover:border-white/50 hover:bg-white/10'
            }`}
          >
            <EmojiGlyph emoji={o.emoji} className={`h-11 w-11 ${revealed ? 'grayscale' : ''}`} />
            <span className="px-1 text-center text-xs font-bold leading-tight text-white/85">
              {o.name}
            </span>
            {picked && !solved && <IconCheck className="h-4 w-4 text-white" />}
            {revealed && <IconCross className="h-4 w-4 text-danger-400" />}
          </button>
        )
      })}
    </div>
  )
}

export function OptionChoices({
  options,
  answer,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  options: string[]
  answer: string
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (option: string) => void
}) {
  // The parent gives this component a new key for every task and run, so this
  // initial shuffle is stable while answering but fresh next time.
  const [order] = useState(() => shuffle(options))

  return (
    <div
      key={attempt}
      className={`mt-6 grid gap-3 sm:mt-7 sm:gap-4 ${
        order.length > 4
          ? 'grid-cols-2 lg:grid-cols-5'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      }`}
    >
      {order.map((option) => {
        const isWrong = wrongIds.includes(option)
        const isRight = solved && option === answer
        return (
          <button
            key={option}
            type="button"
            disabled={solved}
            onClick={() => onPick(option)}
            aria-label={option}
            className={`btn font-body min-h-[5rem] px-5 py-4 text-base sm:text-lg ${
              isRight
                ? 'border-2 border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-2 border-danger-500 bg-danger-600/30 text-white'
                  : 'btn-ghost'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            {option} {isRight && <IconCheck className="h-5 w-5" />}
          </button>
        )
      })}
    </div>
  )
}

export function CrateChoices({
  crates,
  correctCrate,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  crates: string[]
  correctCrate: number
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (index: number) => void
}) {
  // Crate order is shuffled too, while each crate keeps its own identity.
  const [order] = useState(() => shuffle(crates.map((_, i) => i)))

  return (
    <div
      key={attempt}
      className={`mt-6 grid gap-3 sm:mt-7 sm:gap-4 ${
        crates.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
      }`}
    >
      {order.map((crateIndex, position) => {
        const crate = crates[crateIndex]
        const isWrong = wrongIds.includes(`crate-${crateIndex}`)
        const isRight = solved && crateIndex === correctCrate
        return (
          <button
            key={crate}
            type="button"
            disabled={solved}
            onClick={() => onPick(crateIndex)}
            aria-label={`Sort into ${crate}`}
            className={`btn min-h-[6rem] flex-col gap-1 px-4 py-4 text-xl ${
              isRight
                ? 'border-2 border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-2 border-danger-500 bg-danger-600/30 text-white'
                  : 'btn-ghost'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-glow/70">
              Crate {String.fromCharCode(65 + position)}
            </span>
            {crate}
            {isRight && <IconCheck className="h-5 w-5" />}
          </button>
        )
      })}
    </div>
  )
}

export function PromptChoices({
  a,
  b,
  answer,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  a: string
  b: string
  answer: 'A' | 'B'
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (key: 'A' | 'B') => void
}) {
  // A random left/right order each run; the A/B labels stay with their prompt,
  // so the explanation can still say “Prompt B”.
  const [order] = useState<('A' | 'B')[]>(() => (Math.random() < 0.5 ? ['A', 'B'] : ['B', 'A']))

  return (
    <div key={attempt} className="mt-6 grid gap-3 sm:mt-7 sm:gap-4 lg:grid-cols-2">
      {order.map((key) => {
        const isWrong = wrongIds.includes(key)
        const isRight = solved && answer === key
        const text = key === 'A' ? a : b
        return (
          <button
            key={key}
            type="button"
            disabled={solved}
            onClick={() => onPick(key)}
            aria-label={`Prompt ${key}: ${text}`}
            className={`flex flex-col items-start gap-2 rounded-3xl border-2 p-4 text-left transition-all sm:p-5 ${
              isRight
                ? 'border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-danger-500 bg-danger-600/30 text-white'
                  : 'border-white/20 bg-white/5 text-white hover:border-white/50 hover:bg-white/10'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            <span
              className={`font-mono text-[0.6875rem] font-medium uppercase tracking-[0.22em] ${
                isRight ? 'text-navy-950/70' : 'text-glow/70'
              }`}
            >
              Prompt {key}
            </span>
            <span className="font-body text-base font-semibold leading-snug sm:text-lg">
              “{text}”
            </span>
            {isRight && <IconCheck className="h-5 w-5 self-end" />}
          </button>
        )
      })}
    </div>
  )
}

/** One random shuffle per attempt. The order is held while the player places
    steps, so the puzzle does not move under their finger. */
function shuffledSteps(task: OrderStepsTask): number[] {
  const order = shuffle(task.steps.map((_, i) => i))
  // A recipe that arrives already solved is not a puzzle.
  if (order.every((step, i) => step === i)) order.push(order.shift() as number)
  return order
}

export function StepOrder({
  task,
  solved,
  onMistake,
  onSolved,
}: {
  task: OrderStepsTask
  solved: boolean
  onMistake: () => void
  onSolved: () => void
}) {
  const [placed, setPlaced] = useState<number[]>([])
  const [display] = useState(() => shuffledSteps(task))

  const toggle = (step: number) => {
    if (solved) return
    sfx.tap(!placed.includes(step))
    setPlaced((p) => (p.includes(step) ? p.filter((x) => x !== step) : [...p, step]))
  }

  const check = () => {
    if (solved || placed.length < task.steps.length) return
    if (placed.every((step, i) => step === i)) {
      onSolved()
      return
    }
    setPlaced([])
    onMistake()
  }

  return (
    <div className="mt-6">
      <div className="grid gap-2">
        {display.map((step) => {
          const position = placed.indexOf(step)
          return (
            <button
              key={step}
              type="button"
              disabled={solved}
              onClick={() => toggle(step)}
              aria-pressed={position >= 0}
              aria-label={task.steps[step]}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                position >= 0
                  ? 'border-white bg-white/15'
                  : 'border-white/20 bg-white/5 hover:border-white/50 hover:bg-white/10'
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${
                  position >= 0 ? 'bg-glow text-navy-950' : 'bg-navy-800 text-white/60'
                }`}
              >
                {position >= 0 ? position + 1 : '·'}
              </span>
              <span className="text-white/90">{task.steps[step]}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={check}
          disabled={solved || placed.length < task.steps.length}
          className="btn btn-primary gap-2 px-7 py-3 text-lg disabled:cursor-not-allowed disabled:opacity-40"
        >
          <IconCheck className="h-5 w-5" /> Check the order
        </button>
        <p className="text-sm text-white/55">
          {placed.length === 0
            ? 'Tap the steps in the order they should happen.'
            : `${placed.length} of ${task.steps.length} placed. Tap a step again to take it out.`}
        </p>
      </div>
    </div>
  )
}
