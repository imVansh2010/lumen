import { useState } from 'react'
import type { DebugPromptTask, PromptKey } from '../../game/tasks'
import { recipeName } from '../../game/tasks'
import { trimOptions } from '../../game/difficulty'
import { shuffle } from '../../game/shuffle'
import { sfx } from '../../game/audio'
import { RecipeStrip } from './PromptLab'
import { IconCheck } from '../ui/icons'
import type { MechanicProps } from './types'

export default function DebugPrompt({
  task,
  solved,
  level,
  onMistake,
  onSolved,
}: MechanicProps<DebugPromptTask>) {
  const [found, setFound] = useState(false)
  const [wrongKeys, setWrongKeys] = useState<PromptKey[]>([])
  const [wrongFixes, setWrongFixes] = useState<string[]>([])
  const [fixes] = useState(() => shuffle(trimOptions(task.fixes, task.answer, level.maxOptions)))

  const pickKey = (key: PromptKey) => {
    if (found || solved) return
    if (key === task.missing) {
      sfx.stamp()
      setFound(true)
      return
    }
    setWrongKeys((w) => (w.includes(key) ? w : [...w, key]))
    onMistake(
      `The ${recipeName(key)} isn't what went wrong here. Compare the reply with what you wanted.`,
    )
  }

  const pickFix = (fix: string) => {
    if (solved) return
    if (fix === task.answer) {
      onSolved()
      return
    }
    setWrongFixes((w) => [...w, fix])
    onMistake("That change wouldn't fix this reply. Which one adds the missing piece?")
  }

  const marks: Partial<Record<PromptKey, 'good' | 'bad'>> = {}
  wrongKeys.forEach((k) => (marks[k] = 'bad'))
  if (found || solved) marks[task.missing] = 'good'

  return (
    <div className="mt-6 space-y-4">
      <div className="rounded-3xl border-2 border-glow/40 bg-glow/10 p-4">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-glow/80">What you wanted</p>
        <p className="mt-1 text-lg text-white">{task.wanted}</p>
      </div>

      <div className="space-y-3 rounded-3xl border-2 border-white/10 bg-navy-950/70 p-4">
        <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-white px-4 py-3 text-navy-950">
          {task.prompt}
        </div>
        <div className="flex items-start gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-glow/40 bg-navy-800 text-lg">
            🤖
          </span>
          <div className="whitespace-pre-line rounded-2xl rounded-tl-sm border border-danger-500/50 bg-navy-800/90 px-4 py-3 text-white/90">
            {task.reply}
          </div>
        </div>
      </div>

      <div>
        <p className="mb-2 text-center font-mono text-xs uppercase tracking-[0.2em] text-white/60">
          {found || solved
            ? `Found it: ${recipeName(task.missing)}`
            : 'Step 1 · tap the weak letter'}
        </p>
        <RecipeStrip onPick={found || solved ? undefined : pickKey} marks={marks} />
      </div>

      {(found || solved) && (
        <div className="animate-fade-in">
          <p className="mb-2 text-center font-mono text-xs uppercase tracking-[0.2em] text-white/60">
            Step 2 · pick the best fix
          </p>
          <div className="grid gap-2 sm:grid-cols-2">
            {fixes.map((f) => {
              const wrong = wrongFixes.includes(f)
              const right = solved && f === task.answer
              return (
                <button
                  key={f}
                  type="button"
                  disabled={solved || wrong}
                  onClick={() => pickFix(f)}
                  className={`rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                    right
                      ? 'border-white bg-white text-navy-950'
                      : wrong
                        ? 'border-danger-500 bg-danger-600/25 text-white/70'
                        : 'border-white/15 bg-white/5 text-white hover:border-white/50'
                  }`}
                >
                  {f} {right && <IconCheck className="inline h-4 w-4" />}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
