import { useState } from 'react'
import type { Gem, TrainSorterTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck, IconCross } from '../ui/icons'
import GemIcon from './GemIcon'
import { describeGem } from '../../game/gems'
import type { MechanicProps } from './types'

const FEATURES: (keyof Gem)[] = ['color', 'shape', 'size']

/** Whatever every training pick has in common becomes the rule. That is how a
    sorter with too few kinds of examples picks up a shortcut. */
function learn(picks: Gem[]): Partial<Gem> {
  const rule: Partial<Gem> = {}
  for (const f of FEATURES) {
    const first = picks[0]?.[f]
    if (first !== undefined && picks.every((p) => p[f] === first)) {
      ;(rule as Record<string, string>)[f] = first
    }
  }
  return rule
}

function matches(rule: Partial<Gem>, gem: Gem): boolean {
  return FEATURES.every((f) => rule[f] === undefined || rule[f] === gem[f])
}

function ruleText(rule: Partial<Gem>): string {
  const parts = (['size', 'color', 'shape'] as const).map((f) => rule[f]).filter(Boolean)
  if (parts.length === 0) return 'nothing in particular'
  if (parts.length === 1) return parts[0] as string
  return `${parts.slice(0, -1).join(', ')} and ${parts[parts.length - 1]}`
}

type Result = { gem: Gem; said: boolean; truth: boolean }

export default function GemTrainer({
  task,
  solved,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<TrainSorterTask>) {
  const [picked, setPicked] = useState<number[]>([])
  const [results, setResults] = useState<Result[] | null>(null)
  const [learned, setLearned] = useState<Partial<Gem> | null>(null)

  const isTarget = (g: Gem) => String(g[task.target.feature]) === task.target.value

  const toggle = (i: number) => {
    if (solved || results) return
    sfx.tap(!picked.includes(i))
    setPicked((p) =>
      p.includes(i) ? p.filter((x) => x !== i) : p.length < task.pick ? [...p, i] : p,
    )
  }

  const train = () => {
    if (picked.length < task.pick) return
    const rule = learn(picked.map((i) => task.pool[i]))
    const res = task.tests.map((gem) => ({ gem, said: matches(rule, gem), truth: isTarget(gem) }))
    setLearned(rule)
    setResults(res)
    const misses = res.filter((r) => r.said !== r.truth)
    if (misses.length === 0) {
      onSolved()
      return
    }
    const m = misses[0]
    const called = m.said ? `"${task.target.name}"` : `"not ${task.target.name}"`
    const lesson =
      Object.keys(rule).length === 0
        ? `Your picks had nothing in common, so Bolt learned no rule at all.`
        : `Every gem you picked was ${ruleText(rule)}, so Bolt thinks that's what "${task.target.name}" means.`
    onMistake(`${lesson} He called the ${describeGem(m.gem)} ${called}.`)
  }

  const retry = () => {
    sfx.click()
    setResults(null)
    setLearned(null)
    onProgress()
    setPicked([])
  }

  return (
    <div className="mt-6">
      {/* training pool */}
      <div className="rounded-3xl border-2 border-white/15 bg-navy-900/70 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm text-glow/80">
            Pick {task.pick} examples of “{task.target.name}”
          </p>
          <p className="font-mono text-xs text-white/60">
            {picked.length} / {task.pick}
          </p>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-8">
          {task.pool.map((gem, i) => {
            const on = picked.includes(i)
            return (
              <button
                key={i}
                type="button"
                disabled={solved || Boolean(results)}
                onClick={() => toggle(i)}
                aria-pressed={on}
                className={`grid aspect-square place-items-center rounded-2xl border-2 transition-colors ${
                  on
                    ? 'border-white bg-white/20'
                    : 'border-white/15 bg-white/5 hover:border-white/50'
                }`}
              >
                <GemIcon gem={gem} />
              </button>
            )
          })}
        </div>
        {!results && (
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={train}
              disabled={picked.length < task.pick}
              className="btn btn-primary px-7 py-3 text-lg"
            >
              Train Bolt and run the test
            </button>
          </div>
        )}
      </div>

      {/* test belt */}
      {results && (
        <div className="mt-4 rounded-3xl border-2 border-white/15 bg-navy-900/70 p-4 animate-fade-in">
          <p className="text-sm text-glow/80">Bolt learned: {learned ? ruleText(learned) : ''}</p>
          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
            {results.map((r, i) => {
              const ok = r.said === r.truth
              return (
                <div
                  key={i}
                  className={`flex flex-col items-center gap-1 rounded-2xl border-2 p-2 ${
                    ok ? 'border-glow/40 bg-glow/10' : 'border-danger-500 bg-danger-600/25'
                  }`}
                  style={{ animation: `belt-drop 0.4s ease-out ${i * 0.12}s both` }}
                >
                  <GemIcon gem={r.gem} className="h-12 w-12" />
                  <span className="text-center text-xs font-bold leading-tight text-white">
                    {r.said ? task.target.name : `not ${task.target.name}`}
                  </span>
                  {ok ? (
                    <IconCheck className="h-4 w-4 text-glow" />
                  ) : (
                    <IconCross className="h-4 w-4 text-danger-400" />
                  )}
                </div>
              )
            })}
          </div>
          {!solved && (
            <div className="mt-4 flex justify-center">
              <button type="button" onClick={retry} className="btn btn-ghost px-6 py-2.5">
                Pick new training gems
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
