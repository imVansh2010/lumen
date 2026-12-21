import { useState } from 'react'
import { SCAN, scoreScan, type ScanRecord, type ScanResult } from '../game/scan'
import { shuffle } from '../game/shuffle'
import { sfx } from '../game/audio'
import EchoOrb from './visuals/EchoOrb'
import { IconCheck, IconChevron, IconCross, IconStations } from './ui/icons'

interface Props {
  mode: 'pre' | 'post'
  record: ScanRecord
  onFinish: (result: ScanResult) => void
  onExit: () => void
}

/** The optional before-and-after quiz. The first scan gives no feedback, so it
    measures where the player starts. The second one shows every answer and how
    the score changed. */
export default function BrainScan({ mode, record, onFinish, onExit }: Props) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [orders] = useState(() => SCAN.map((q) => shuffle(q.options)))
  const [result, setResult] = useState<ScanResult | null>(null)

  const q = SCAN[index]

  const choose = (option: string) => {
    sfx.tap(true)
    const next = { ...answers, [q.id]: option }
    setAnswers(next)
    if (index < SCAN.length - 1) {
      setIndex(index + 1)
      return
    }
    const r = scoreScan(next)
    setResult(r)
    setStage('result')
    sfx.success()
    onFinish(r)
  }

  return (
    <div className="scanlines flex min-h-full w-full flex-col px-4 py-8 sm:px-8">
      <div className="m-auto w-full max-w-3xl">
        {stage === 'intro' && (
          <div className="animate-fade-in text-center">
            <div className="flex justify-center">
              <EchoOrb mood={mode === 'pre' ? 'calm' : 'proud'} size="6rem" />
            </div>
            <p className="mt-4 font-mono text-xs uppercase tracking-[0.28em] text-glow">
              Optional · {SCAN.length} questions · about 3 minutes
            </p>
            <h2 className="mt-1 font-display text-4xl font-extrabold text-white">
              {mode === 'pre' ? 'Brain Scan: Before' : 'Brain Scan: After'}
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-lg text-white/80">
              {mode === 'pre'
                ? 'Before you start, Echo wants to know how much you already know about AI. It’s 12 questions and it doesn’t count for anything, so just guess if you’re not sure. You can take it again at the end and compare.'
                : 'You brought Lumen back! These are the same 12 questions you saw at the start.'}
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.chime()
                  setStage('quiz')
                }}
                className="btn btn-primary px-8 py-4 text-xl"
              >
                Start the scan
              </button>
              <button type="button" onClick={onExit} className="btn btn-ghost gap-2">
                {mode === 'pre' ? 'Skip for now' : 'Maybe later'}
              </button>
            </div>
          </div>
        )}

        {stage === 'quiz' && (
          <div key={index} className="animate-fade-in">
            <div className="flex items-center justify-between">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-white/60">
                Question {index + 1} of {SCAN.length}
              </span>
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-glow/70">
                {q.topic}
              </span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy-800">
              <div
                className="h-full rounded-full bg-glow transition-all"
                style={{ width: `${(index / SCAN.length) * 100}%` }}
              />
            </div>
            <p className="mt-8 text-center font-display text-2xl font-bold text-white">{q.q}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {orders[index].map((o) => (
                <button
                  key={o}
                  type="button"
                  onClick={() => choose(o)}
                  className="btn btn-ghost min-h-[4.5rem] px-5 py-4 text-left font-body text-base"
                >
                  {o}
                </button>
              ))}
            </div>
          </div>
        )}

        {stage === 'result' && result && (
          <ScanResults mode={mode} result={result} before={record.pre} onExit={onExit} />
        )}
      </div>
    </div>
  )
}

function ScanResults({
  mode,
  result,
  before,
  onExit,
}: {
  mode: 'pre' | 'post'
  result: ScanResult
  before?: ScanResult
  onExit: () => void
}) {
  const gain = before ? result.score - before.score : null
  return (
    <div className="animate-fade-in text-center">
      <p className="font-mono text-xs uppercase tracking-[0.28em] text-glow">Scan complete</p>
      {mode === 'pre' ? (
        <>
          <h2 className="mt-1 font-display text-4xl font-extrabold text-white">
            Starting point saved
          </h2>
          <p className="mx-auto mt-3 max-w-lg text-lg text-white/80">
            You got {result.score} of {result.total}. Echo won’t show you the answers yet. Take the
            scan again after the Relay Tower and you’ll see both scores side by side.
          </p>
        </>
      ) : (
        <>
          <h2 className="mt-1 font-display text-4xl font-extrabold text-white">
            {result.score} / {result.total}
          </h2>
          {before && (
            <div className="mx-auto mt-4 flex max-w-md items-end justify-center gap-6">
              <Bar label="Before" value={before.score} total={result.total} />
              <Bar label="After" value={result.score} total={result.total} highlight />
            </div>
          )}
          <p className="mx-auto mt-3 max-w-lg text-lg text-white/80">
            {gain === null
              ? 'Nice work. Here’s how you did on each idea.'
              : gain > 0
                ? `That’s ${gain} more right than when you started.`
                : gain === 0
                  ? 'Same score as the start. Check the ones you missed below.'
                  : 'A little lower than the start. Have a look at the ones you missed below.'}
          </p>
          <ul className="mt-6 space-y-2 text-left">
            {SCAN.map((q) => {
              const ok = result.answers[q.id] === q.answer
              return (
                <li
                  key={q.id}
                  className={`rounded-2xl border-2 p-3 ${ok ? 'border-glow/30 bg-glow/5' : 'border-danger-500/50 bg-danger-600/10'}`}
                >
                  <p className="flex items-start gap-2 font-semibold text-white">
                    {ok ? (
                      <IconCheck className="mt-0.5 h-5 w-5 shrink-0 text-glow" />
                    ) : (
                      <IconCross className="mt-0.5 h-5 w-5 shrink-0 text-danger-400" />
                    )}
                    {q.q}
                  </p>
                  {!ok && <p className="ml-7 mt-1 text-sm text-white/80">Answer: {q.answer}</p>}
                  <p className="ml-7 mt-1 text-sm text-white/60">{q.why}</p>
                </li>
              )
            })}
          </ul>
        </>
      )}
      <div className="mt-7 flex justify-center">
        <button type="button" onClick={onExit} className="btn btn-primary gap-2 px-8 py-4 text-xl">
          <IconStations className="h-5 w-5" /> To the map <IconChevron className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

function Bar({
  label,
  value,
  total,
  highlight = false,
}: {
  label: string
  value: number
  total: number
  highlight?: boolean
}) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="font-display text-xl font-bold text-white">{value}</span>
      <div className="flex h-28 w-14 items-end overflow-hidden rounded-xl bg-navy-800">
        <div
          className={`w-full rounded-xl ${highlight ? 'bg-glow' : 'bg-white/40'}`}
          style={{ height: `${(value / total) * 100}%`, transition: 'height 0.8s ease-out' }}
        />
      </div>
      <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">{label}</span>
    </div>
  )
}
