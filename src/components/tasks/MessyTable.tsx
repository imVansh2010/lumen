import { useState } from 'react'
import type { MessyTableTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck } from '../ui/icons'
import type { MechanicProps } from './types'

/** Training data in a table, with mistakes hidden in it. */
export default function MessyTable({
  task,
  solved,
  level,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<MessyTableTask>) {
  const [found, setFound] = useState<number[]>([])
  const [cleared, setCleared] = useState<string[]>([])

  const mistakeAt = (r: number, c: number) =>
    task.mistakes.findIndex((m) => m.cells.some(([y, x]) => y === r && x === c))

  const tap = (r: number, c: number) => {
    const hit = mistakeAt(r, c)
    if (hit < 0) {
      setCleared((k) => [...k, `${r}-${c}`])
      onMistake('That one checks out. Compare it with the rest of its row and column.')
      return
    }
    sfx.stamp()
    const next = [...found, hit]
    setFound(next)
    if (next.length === task.mistakes.length) onSolved()
    else onProgress()
  }

  return (
    <div className="mt-6">
      <div className="overflow-x-auto rounded-2xl bg-white shadow-hud">
        <table className="w-full text-left text-navy-950">
          <thead>
            <tr className="bg-slate-100">
              {task.columns.map((c) => (
                <th key={c} className="px-3 py-2 text-sm font-bold text-navy-950/60">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {task.rows.map((row, r) => (
              <tr key={r} className="border-t border-navy-950/10">
                {row.map((cell, c) => {
                  const hit = mistakeAt(r, c)
                  const caught = hit >= 0 && (solved || found.includes(hit))
                  const seen = cleared.includes(`${r}-${c}`)
                  return (
                    <td key={c} className="p-0.5">
                      <button
                        type="button"
                        disabled={solved || caught || seen}
                        onClick={() => tap(r, c)}
                        aria-label={`${task.columns[c]}, row ${r + 1}: ${cell || 'empty'}`}
                        className={`min-h-[2.5rem] w-full rounded-lg px-2.5 py-1.5 text-left font-semibold ${
                          caught
                            ? 'bg-danger-600 text-white'
                            : seen
                              ? 'text-navy-950/40'
                              : 'hover:bg-navy-500/15'
                        }`}
                      >
                        {cell || '\u00a0'}
                      </button>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-white/60">
        {level.clueCount || solved
          ? `${solved ? task.mistakes.length : found.length} of ${task.mistakes.length} mistakes found`
          : `${found.length} found. Keep looking.`}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {task.mistakes.map(
          (m, i) =>
            (solved || found.includes(i)) && (
              <li
                key={m.label}
                className="animate-pop-in inline-flex items-center gap-1.5 rounded-full border border-danger-500/60 bg-danger-600/20 px-3 py-1 text-sm text-white"
              >
                <IconCheck className="h-3.5 w-3.5 text-danger-400" /> {m.label}
              </li>
            ),
        )}
      </ul>
    </div>
  )
}
