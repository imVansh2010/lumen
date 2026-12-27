import { useEffect, useRef, useState } from 'react'
import {
  SCAN,
  SCAN_MODULES,
  isRight,
  scanOptions,
  scoreScan,
  type ScanQuestion,
  type ScanRecord,
  type ScanResult,
} from '../game/scan'
import { sfx } from '../game/audio'
import EchoOrb from './visuals/EchoOrb'
import { IconArrow, IconCheck, IconChevron, IconCross, IconStations } from './ui/icons'

interface Props {
  mode: 'pre' | 'post'
  record: ScanRecord
  onFinish: (result: ScanResult) => void
  onExit: () => void
}

const INSTRUCTIONS: Record<ScanQuestion['kind'], string> = {
  one: 'Pick one answer.',
  many: 'Pick all the correct answers.',
  order: 'Tap the steps in order. Tap a step again to undo it.',
}

/** The optional before-and-after quiz. Players can go back and change answers
    until they hand it in. The first scan never says which ones were wrong, so
    the second is a fair comparison. The second one goes over every answer. */
export default function BrainScan({ mode, record, onFinish, onExit }: Props) {
  const [stage, setStage] = useState<'intro' | 'quiz' | 'result'>('intro')
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string[]>>({})
  const [orders] = useState(() => SCAN.map(scanOptions))
  const [result, setResult] = useState<ScanResult | null>(null)
  // Kept from before this run, because finishing overwrites the record.
  const [before] = useState(record.pre)

  // Every question starts at the top, also when the last one had to be scrolled.
  const top = useRef<HTMLDivElement>(null)
  useEffect(() => {
    top.current?.scrollIntoView({ block: 'start' })
  }, [stage, index])

  const q = SCAN[index]
  const picked = answers[q.id] ?? []
  const complete = q.kind === 'order' ? picked.length === q.options.length : picked.length > 0
  const last = index === SCAN.length - 1

  const toggle = (option: string) => {
    const has = picked.includes(option)
    sfx.tap(!has)
    const next =
      q.kind === 'one' ? [option] : has ? picked.filter((o) => o !== option) : [...picked, option]
    setAnswers({ ...answers, [q.id]: next })
  }

  const forward = () => {
    if (!last) {
      sfx.click()
      setIndex(index + 1)
      return
    }
    const r = scoreScan(answers)
    setResult(r)
    setStage('result')
    sfx.success()
    onFinish(r)
  }

  return (
    <div ref={top} className="flex min-h-full w-full flex-col px-4 py-8 sm:px-8">
      <div className="m-auto w-full max-w-4xl">
        {stage === 'intro' && (
          <div className="animate-fade-in text-center">
            <div className="flex justify-center">
              <EchoOrb mood={mode === 'pre' ? 'calm' : 'proud'} size="7rem" />
            </div>
            <h2 className="mt-4 font-display text-5xl font-extrabold text-white">
              {mode === 'pre' ? 'Brain Scan: Before' : 'Brain Scan: After'}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-xl text-white/80">
              {mode === 'pre'
                ? `Answer ${SCAN.length} questions to see what you already know about AI. If you aren’t sure, make your best guess. You can take it again after the last district and compare your scores.`
                : `Answer the same ${SCAN.length} questions again to see how much you’ve learned. You’ll get all the correct answers at the end.`}
            </p>
            <p className="mt-3 text-white/60">
              It’s optional, it takes about 12 minutes and there’s no timer.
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
            <div className="flex items-center justify-between gap-4 text-white/60">
              <span>
                Question {index + 1} of {SCAN.length}
              </span>
              <span className="text-right">{SCAN_MODULES[q.module]}</span>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-navy-700">
              <div
                className="h-full rounded-full bg-glow"
                style={{ width: `${((index + 1) / SCAN.length) * 100}%` }}
              />
            </div>

            <h2 className="mt-8 text-2xl font-bold leading-snug text-white">{q.q}</h2>
            <p className="mt-2 text-lg text-glow">{INSTRUCTIONS[q.kind]}</p>

            <div className="mt-5 grid gap-3">
              {orders[index].map((o) => {
                const at = picked.indexOf(o)
                const on = at >= 0
                return (
                  <button
                    key={o}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(o)}
                    className={`flex items-center gap-4 rounded-2xl border-2 px-5 py-3.5 text-left text-lg leading-snug transition-colors focus:outline-none focus-visible:ring-4 focus-visible:ring-glow/40 ${
                      on
                        ? 'border-white bg-navy-600 text-white'
                        : 'border-white/15 bg-navy-900/80 text-white/85 hover:border-glow/60'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center border-2 font-display text-base font-bold ${
                        q.kind === 'one' ? 'rounded-full' : 'rounded-xl'
                      } ${on ? 'border-white bg-white text-navy-950' : 'border-white/35'}`}
                    >
                      {on && (q.kind === 'order' ? at + 1 : <IconCheck className="h-4 w-4" />)}
                    </span>
                    {o}
                  </button>
                )
              })}
            </div>

            <div className="mt-7 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  sfx.click()
                  if (index === 0) setStage('intro')
                  else setIndex(index - 1)
                }}
                className="btn btn-ghost gap-2"
              >
                <IconArrow dir="left" className="h-5 w-5" /> Back
              </button>
              <button
                type="button"
                disabled={!complete}
                onClick={forward}
                className="btn btn-primary gap-2 px-8 text-lg"
              >
                {last ? 'Finish the scan' : 'Next question'} <IconChevron className="h-5 w-5" />
              </button>
            </div>
          </div>
        )}

        {stage === 'result' && result && (
          <ScanResults mode={mode} result={result} before={before} onExit={onExit} />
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
  const after = mode === 'post'
  const gain = after && before ? result.score - before.score : null
  return (
    <div className="animate-fade-in text-center">
      <p className="text-lg text-glow">{after ? 'Brain Scan: After' : 'Starting point saved'}</p>
      <h2 className="mt-1 font-display text-5xl font-extrabold text-white">
        {result.score} out of {result.total}
      </h2>
      <p className="mx-auto mt-3 max-w-xl text-lg text-white/80">
        {!after
          ? 'Take the scan again after the last district to compare your scores and see all the answers.'
          : gain === null
            ? 'This is how you did in each part of the course.'
            : gain > 0
              ? `Your first score was ${before?.score}. You got ${gain} more correct this time.`
              : gain === 0
                ? 'Your score is the same as the first time. The correct answers are below.'
                : `Your first score was ${before?.score}. The correct answers are below.`}
      </p>

      <ul className="mx-auto mt-6 max-w-2xl space-y-3 text-left">
        {SCAN_MODULES.map((name, m) => {
          const total = SCAN.filter((q) => q.module === m).length
          return (
            <li key={name}>
              <div className="flex justify-between gap-4 text-white/85">
                <span>{name}</span>
                <span className="shrink-0">
                  {after && before && (
                    <span className="mr-3 text-white/50">{before.modules[m]} before</span>
                  )}
                  <span className="font-bold text-white">
                    {result.modules[m]} of {total}
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-navy-700">
                <div
                  className="h-full rounded-full bg-glow"
                  style={{ width: `${(result.modules[m] / total) * 100}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>

      {after && (
        <ol className="mt-8 space-y-3 text-left">
          {SCAN.map((q) => (
            <Review key={q.id} q={q} picked={result.answers[q.id] ?? []} />
          ))}
        </ol>
      )}

      <div className="mt-8 flex justify-center">
        <button type="button" onClick={onExit} className="btn btn-primary gap-2 px-8 py-4 text-xl">
          <IconStations className="h-5 w-5" /> To the map
        </button>
      </div>
    </div>
  )
}

/** One question on the results page: what the player said and what was right. */
function Review({ q, picked }: { q: ScanQuestion; picked: string[] }) {
  const ok = isRight(q, picked)
  const list = (options: string[]) =>
    options.length === 1 ? (
      options[0]
    ) : (
      <span className="mt-1 block">
        {options.map((o, i) => (
          <span key={o} className="block">
            {q.kind === 'order' ? `${i + 1}. ` : '• '}
            {o}
          </span>
        ))}
      </span>
    )
  return (
    <li
      className={`rounded-2xl border-2 bg-navy-900/80 p-4 ${ok ? 'border-white/15' : 'border-danger-500/50'}`}
    >
      <div className="flex items-start gap-3">
        {ok ? (
          <IconCheck className="mt-1 h-5 w-5 shrink-0 text-glow" />
        ) : (
          <IconCross className="mt-1 h-5 w-5 shrink-0 text-danger-400" />
        )}
        <div className="min-w-0 space-y-2">
          <p className="text-lg font-semibold leading-snug text-white">{q.q}</p>
          {!ok && <div className="text-danger-400">Your answer: {list(picked)}</div>}
          <div className="text-glow">Correct answer: {list(q.answer)}</div>
          <p className="text-white/70">{q.why}</p>
        </div>
      </div>
    </li>
  )
}
