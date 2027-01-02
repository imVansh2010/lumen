import { useState } from 'react'
import type { FindSignalTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import type { MechanicProps } from './types'

/** Find the column that always goes with the result, then use it on a new row. */
export default function FindSignal({
  task,
  solved,
  level,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<FindSignalTask>) {
  const [spotted, setFound] = useState(false)
  const found = spotted || solved
  const [ruledOut, setRuledOut] = useState<number[]>([])
  const [options] = useState(() => shuffle(task.next.options))

  const pick = (i: number) => {
    if (found || ruledOut.includes(i)) return
    if (i === task.answer) {
      sfx.stamp()
      setFound(true)
      onProgress()
      return
    }
    setRuledOut((r) => [...r, i])
    onMistake(level.nudges ? task.misses[i] : 'That column doesn’t always match.')
  }

  const predict = (option: string) => {
    if (solved) return
    if (option === task.next.answer) onSolved()
    else onMistake(`Look at “${task.columns[task.answer]}” in the last row and find rows like it.`)
  }

  const shade = (i: number) =>
    found && i === task.answer ? 'bg-glow/20 text-white' : ruledOut.includes(i) ? 'opacity-35' : ''

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-2xl border-2 border-white/15 bg-navy-900/80">
        <table className="w-full text-center text-white/90">
          <thead>
            <tr>
              {task.columns.map((c, i) => (
                <th key={c} className="p-1.5">
                  <button
                    type="button"
                    disabled={found || ruledOut.includes(i)}
                    onClick={() => pick(i)}
                    className={`w-full rounded-xl border-2 px-2 py-2.5 text-sm font-bold sm:text-base ${
                      found && i === task.answer
                        ? 'border-white bg-white text-navy-950'
                        : ruledOut.includes(i)
                          ? 'border-transparent text-white/40 line-through'
                          : 'border-white/30 text-white hover:border-white'
                    }`}
                  >
                    {c}
                  </button>
                </th>
              ))}
              <th className="border-l-2 border-white/15 px-2 text-sm font-bold text-glow sm:text-base">
                {task.outcome}
              </th>
            </tr>
          </thead>
          <tbody>
            {task.rows.map((row, r) => (
              <tr key={r} className="border-t border-white/10">
                {row.cells.map((cell, i) => (
                  <td key={i} className={`px-2 py-2 text-sm sm:text-base ${shade(i)}`}>
                    {cell}
                  </td>
                ))}
                <td className="border-l-2 border-white/15 px-2 py-2 text-sm font-bold sm:text-base">
                  {row.outcome}
                </td>
              </tr>
            ))}
            {found && (
              <tr className="animate-fade-in border-t-2 border-dashed border-glow/60 bg-glow/10">
                {task.next.cells.map((cell, i) => (
                  <td key={i} className={`px-2 py-2.5 text-sm sm:text-base ${shade(i)}`}>
                    {cell}
                  </td>
                ))}
                <td className="border-l-2 border-white/15 px-2 font-bold text-glow">
                  {solved ? task.next.answer : '?'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {/* Keeps its place once it is solved, so nothing moves. */}
      {found ? (
        <div className={`mt-4 text-center ${solved ? 'invisible' : ''}`}>
          <p className="text-white/80">
            “{task.columns[task.answer]}” matches every row. So what happens in the new one?
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-3">
            {options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => predict(o)}
                className="btn btn-ghost min-w-[8rem] px-6 py-3 text-lg"
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-3 text-center text-sm text-white/60">
          Tap the column that always goes with “{task.outcome}”.
        </p>
      )}
    </div>
  )
}
