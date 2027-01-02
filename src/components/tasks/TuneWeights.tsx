import { useMemo, useState } from 'react'
import type { TuneWeightsTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck, IconCross } from '../ui/icons'
import GemIcon from './GemIcon'
import type { MechanicProps } from './types'

/** The right weights that are closest to where they start. */
function rightWeights(task: TuneWeightsTask): number[] {
  const start = task.clues.map((c) => c.start)
  const fits = (weights: number[]) =>
    task.items.every(
      (item) => item.clues.reduce((sum, c) => sum + weights[c], 0) >= task.threshold === item.truth,
    )
  const moved = (weights: number[]) =>
    weights.reduce((sum, w, i) => sum + Math.abs(w - start[i]), 0)
  let best = start
  let least = Infinity
  const search = (weights: number[]) => {
    if (weights.length < start.length) {
      for (let w = -100; w <= 100; w += task.step) search([...weights, w])
    } else if (moved(weights) < least && fits(weights)) {
      best = weights
      least = moved(weights)
    }
  }
  search([])
  return best
}

const signed = (n: number) => (n > 0 ? `+${n}` : `${n}`)

/** The player is the training step: move the weights until the scores sort every
    gem the right way. Scores follow along live, verdicts only come with a test. */
export default function TuneWeights({
  task,
  solved,
  revealed,
  onMistake,
  onSolved,
}: MechanicProps<TuneWeightsTask>) {
  const [chosen, setWeights] = useState(() => task.clues.map((c) => c.start))
  const answer = useMemo(() => (revealed ? rightWeights(task) : null), [revealed, task])
  const weights = answer ?? chosen
  const [tested, setTested] = useState(false)

  const scoreOf = (clues: number[]) => clues.reduce((sum, c) => sum + weights[c], 0)
  const isRight = (item: TuneWeightsTask['items'][number]) =>
    scoreOf(item.clues) >= task.threshold === item.truth

  const move = (i: number, by: number) => {
    sfx.tap(by > 0)
    setTested(false)
    setWeights((w) => w.map((n, k) => (k === i ? Math.max(-100, Math.min(100, n + by)) : n)))
  }

  const test = () => {
    setTested(true)
    const wrong = task.items.filter((item) => !isRight(item))
    if (wrong.length === 0) {
      onSolved()
      return
    }
    const [first] = wrong
    const score = scoreOf(first.clues)
    onMistake(
      `${task.items.length - wrong.length} of ${task.items.length} right. The ${first.name} scored ${score}, so it came out as ${score >= task.threshold ? task.yes : task.no}, and it’s really ${first.truth ? task.yes : task.no}.`,
    )
  }

  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-2 rounded-3xl border-2 border-white/15 bg-navy-900/70 p-4">
        <p className="text-sm text-glow/80">The weight of each clue</p>
        {task.clues.map((clue, i) => (
          <div key={clue.name} className="flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2">
            <span className="flex-1 font-semibold text-white">{clue.name}</span>
            <button
              type="button"
              disabled={solved}
              onClick={() => move(i, -task.step)}
              aria-label={`Lower ${clue.name}`}
              className="grid h-10 w-10 place-items-center rounded-xl border-2 border-white/20 text-xl font-bold text-white hover:border-white/60"
            >
              −
            </button>
            <span className="w-12 text-center font-display text-lg font-bold text-glow">
              {signed(weights[i])}
            </span>
            <button
              type="button"
              disabled={solved}
              onClick={() => move(i, task.step)}
              aria-label={`Raise ${clue.name}`}
              className="grid h-10 w-10 place-items-center rounded-xl border-2 border-white/20 text-xl font-bold text-white hover:border-white/60"
            >
              +
            </button>
          </div>
        ))}
        <p className="px-1 text-sm text-white/70">
          {task.threshold} points or more counts as {task.yes}.
        </p>
        {/* Keeps its place when it goes, so nothing moves. */}
        <button
          type="button"
          onClick={test}
          className={`btn btn-primary w-full py-3 text-lg ${solved ? 'invisible' : ''}`}
        >
          Test the weights
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {task.items.map((item) => {
          const score = scoreOf(item.clues)
          const right = isRight(item)
          const shown = tested || solved
          return (
            <div
              key={item.name}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-3 text-center transition-colors ${
                !shown
                  ? 'border-white/15 bg-navy-900/70'
                  : right
                    ? 'border-glow/50 bg-glow/10'
                    : 'border-danger-500 bg-danger-600/25'
              }`}
            >
              <GemIcon gem={item.gem} sparkly={item.sparkly} />
              <span className="text-sm leading-tight text-white/80">
                Should be <strong className="text-white">{item.truth ? task.yes : task.no}</strong>
              </span>
              {/* the score against the line it has to reach */}
              <span className="relative mt-1 h-2 w-full overflow-hidden rounded-full bg-white/10">
                <span
                  className={`absolute inset-y-0 left-0 rounded-full transition-[width,background-color] duration-300 ${score >= task.threshold ? 'bg-glow' : 'bg-white/40'}`}
                  style={{ width: `${Math.max(0, Math.min(100, score / 1.5))}%` }}
                />
                <span
                  className="absolute inset-y-0 w-0.5 bg-white"
                  style={{ left: `${task.threshold / 1.5}%` }}
                />
              </span>
              <span className="flex items-center gap-1 font-display text-lg font-bold text-white">
                {score}
                {shown &&
                  (right ? (
                    <IconCheck className="h-4 w-4 text-glow" />
                  ) : (
                    <IconCross className="h-4 w-4 text-danger-400" />
                  ))}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
