import { useState } from 'react'
import type { PackPromptTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import type { MechanicProps } from './types'

const words = (text: string) => text.split(/\s+/).filter(Boolean).length

/** Every word counts: choose what goes into the prompt and what stays out. */
export default function PackPrompt({
  task,
  solved,
  revealed,
  onMistake,
  onSolved,
}: MechanicProps<PackPromptTask>) {
  const [tray] = useState(() => shuffle(task.pieces))
  const [chosen, setPicked] = useState<string[]>([])
  const picked = revealed ? task.pieces.filter((p) => p.need).map((p) => p.text) : chosen
  const used = picked.reduce((sum, t) => sum + words(t), 0)
  const over = used > task.limit

  const toggle = (text: string) => {
    sfx.tap(!picked.includes(text))
    setPicked((p) => (p.includes(text) ? p.filter((x) => x !== text) : [...p, text]))
  }

  const send = () => {
    const stray = task.pieces.find((p) => !p.need && picked.includes(p.text))
    const missing = task.pieces.find((p) => p.need && !picked.includes(p.text))
    if (stray ?? missing) onMistake((stray ?? missing)!.note)
    else onSolved()
  }

  // In the order the pieces were written, so the finished prompt reads well.
  const prompt = task.pieces.filter((p) => picked.includes(p.text)).map((p) => p.text)

  return (
    <div className="mt-6 space-y-4">
      <p className="text-center text-white/80">{task.goal}</p>
      <div className="paper rounded-2xl p-4">
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-navy-950/50">Your prompt</span>
          <span className={`font-bold ${over ? 'text-danger-600' : 'text-navy-950/60'}`}>
            {used} / {task.limit} words
          </span>
        </div>
        <p className="mt-2 min-h-[3.5rem] text-lg leading-relaxed">
          {prompt.length > 0 ? (
            prompt.join(' ')
          ) : (
            <span className="text-navy-950/40">Tap pieces below to add them.</span>
          )}
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {tray.map((p) => {
          const on = picked.includes(p.text)
          return (
            <button
              key={p.text}
              type="button"
              disabled={solved}
              aria-pressed={on}
              onClick={() => toggle(p.text)}
              className={`rounded-xl border-2 px-3 py-2 text-left font-semibold ${
                on
                  ? 'border-white bg-white/20 text-white'
                  : 'border-white/20 bg-white/5 text-white/85 hover:border-white/60'
              }`}
            >
              {p.text}
            </button>
          )
        })}
      </div>
      {solved ? (
        <div className="animate-fade-in rounded-2xl border border-glow/25 bg-navy-800/90 px-4 py-3 text-white/90">
          <p className="text-sm text-glow/70">Echo</p>
          <p className="mt-1 whitespace-pre-line">{task.result}</p>
        </div>
      ) : (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={send}
            disabled={picked.length === 0 || over}
            className="btn btn-primary px-7 py-3 text-lg"
          >
            {over ? 'Too long to send' : 'Send it to Echo'}
          </button>
        </div>
      )}
    </div>
  )
}
