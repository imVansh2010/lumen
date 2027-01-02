import { useMemo, useState, type ReactNode } from 'react'
import type { HotspotTask, Segment } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck } from '../ui/icons'
import type { MechanicProps } from './types'

function keyOf(p: number, s: number) {
  return `${p}-${s}`
}

function isFlag(seg: Segment): seg is { text: string; flag: string } {
  return typeof seg !== 'string' && 'flag' in seg
}

const textOf = (seg: Segment) => (typeof seg === 'string' ? seg : seg.text)

/** With a decision to make, most of the clues are enough: more than half. Without one, finding them
    is the whole task. */
const needed = (task: HotspotTask, clues: number) =>
  task.verdict ? Math.min(clues, Math.floor(clues / 2) + 1) : clues

/** The sender's place among the clues. Body pieces are "paragraph-piece". */
const FROM = 'from'
const PLAIN_SENDER = 'The sender looks normal.'

/** The frame around the text: an inbox, a feed, a chatbot reply or a page. */
function Frame({
  task,
  sender,
  children,
}: {
  task: HotspotTask
  /** The From line of an email, ready to tap. */
  sender: ReactNode
  children: ReactNode
}) {
  const h = task.header ?? {}
  if (task.frame === 'email') {
    return (
      <div className="paper overflow-hidden rounded-2xl">
        <div className="flex items-center gap-2 border-b border-navy-950/10 bg-navy-950/5 px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-danger-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-navy-500/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-navy-500/20" />
          <span className="ml-2 text-sm text-navy-950/50">Inbox</span>
        </div>
        <div className="space-y-1 border-b border-navy-950/10 px-4 py-3 text-sm sm:px-5">
          {h.from && (
            <p>
              <span className="font-semibold text-navy-950/50">From </span>
              {sender}
            </p>
          )}
          {h.subject && <p className="text-base font-bold">{h.subject}</p>}
        </div>
        <div className="space-y-3 px-4 py-4 text-base leading-relaxed sm:px-5">{children}</div>
      </div>
    )
  }
  if (task.frame === 'post') {
    return (
      <div className="paper overflow-hidden rounded-2xl">
        <div className="flex items-center gap-3 px-4 pt-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-600 text-xl">
            {h.avatar ?? '🙂'}
          </span>
          <div>
            <p className="font-bold leading-tight">{textOf(h.from ?? '')}</p>
            {h.meta && <p className="text-xs text-navy-950/50">{h.meta}</p>}
          </div>
          <span className="ml-auto rounded-full bg-danger-600 px-2 py-0.5 text-sm font-bold text-white">
            Public
          </span>
        </div>
        <div className="space-y-3 px-4 py-4 text-base leading-relaxed">{children}</div>
        <div className="flex gap-5 border-t border-navy-950/10 px-4 py-2 text-sm text-navy-950/50">
          <span>♥ 48</span>
          <span>💬 12</span>
          <span>↗ Share</span>
        </div>
      </div>
    )
  }
  if (task.frame === 'answer') {
    return (
      <div className="space-y-3">
        {h.subject && (
          <div className="paper ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm px-4 py-3">
            {h.subject}
          </div>
        )}
        <div className="flex items-start gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-glow/40 bg-navy-800 text-lg">
            {h.avatar ?? '🤖'}
          </span>
          <div className="space-y-3 rounded-2xl rounded-tl-sm border border-glow/25 bg-navy-800/90 px-4 py-3 text-base leading-relaxed text-white/90">
            {h.from && <p className="text-sm text-glow/70">{textOf(h.from)}</p>}
            {children}
          </div>
        </div>
      </div>
    )
  }
  // diary / plain text
  return (
    <div className="rounded-2xl border-2 border-white/15 bg-navy-900/80 px-4 py-4 text-base leading-relaxed text-white/90 sm:px-6">
      {h.subject && <p className="mb-2 font-display text-sm font-bold text-glow/80">{h.subject}</p>}
      <div className="space-y-3">{children}</div>
    </div>
  )
}

export default function Hotspot({
  task,
  solved,
  revealed,
  level,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<HotspotTask>) {
  const flags = useMemo(() => {
    const out: string[] = []
    if (task.header?.from && isFlag(task.header.from)) out.push(FROM)
    task.body.forEach((para, p) =>
      para.forEach((seg, s) => {
        if (isFlag(seg)) out.push(keyOf(p, s))
      }),
    )
    return out
  }, [task])

  const [tapped, setFound] = useState<string[]>([])
  const found = revealed ? flags : tapped
  const [cleared, setCleared] = useState<string[]>([])
  const [shake, setShake] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  /** The right call, once made. Finding enough clues after it finishes the task. */
  const [called, setCalled] = useState(false)

  const light = task.frame === 'email' || task.frame === 'post'
  const enough = needed(task, flags.length)
  const missed = flags.length - found.length

  const finishIfDone = (nextFound: string[]) => {
    if (nextFound.length >= enough && (!task.verdict || called)) onSolved()
    else onProgress()
  }

  const tap = (k: string, seg: Segment) => {
    if (solved) return
    if (found.includes(k) || cleared.includes(k)) return
    if (isFlag(seg)) {
      sfx.stamp()
      const next = [...found, k]
      setFound(next)
      setNote(null)
      finishIfDone(next)
    } else if (typeof seg !== 'string' || k === FROM) {
      sfx.click()
      setCleared((c) => [...c, k])
      setNote(typeof seg === 'string' ? PLAIN_SENDER : seg.note)
    } else {
      setCleared((c) => [...c, k])
      setShake(k)
      onMistake(task.cleanNote ?? 'That part isn’t a clue. Keep looking.')
    }
  }

  const callIt = (option: string) => {
    if (solved || !task.verdict) return
    if (option !== task.verdict.answer) {
      onMistake(`It isn’t “${option}.” Look at the clues again.`)
      return
    }
    const left = enough - found.length
    if (left > 0) {
      sfx.click()
      setCalled(true)
      onProgress()
      setNote(
        level.clueCount
          ? `Correct. Now find ${left} more clue${left === 1 ? '' : 's'} to prove it.`
          : 'Correct. Now find more clues to prove it.',
      )
      return
    }
    onSolved()
  }

  const evidence = flags
    .filter((k) => found.includes(k))
    .map((k) => {
      const [p, s] = k.split('-').map(Number)
      const seg = k === FROM ? task.header?.from : task.body[p][s]
      return seg && isFlag(seg) ? seg.flag : ''
    })

  const piece = (k: string, seg: Segment) => {
    const hit = found.includes(k)
    const overlooked = solved && !hit && isFlag(seg)
    const seen = cleared.includes(k)
    const idle = light ? 'hover:bg-navy-500/15' : 'hover:bg-white/10'
    const spent = light ? 'text-navy-950/50' : 'text-white/50'
    return (
      <button
        type="button"
        disabled={solved}
        onClick={() => tap(k, seg)}
        className={`rounded px-0.5 text-left transition-colors ${
          hit
            ? 'bg-danger-600 text-white'
            : overlooked
              ? 'underline decoration-danger-500 decoration-dashed decoration-2 underline-offset-4'
              : seen
                ? spent
                : idle
        }`}
        style={shake === k ? { animation: 'nope 0.45s ease-in-out' } : undefined}
        onAnimationEnd={() => setShake(null)}
      >
        {textOf(seg)}
      </button>
    )
  }

  return (
    <div className="mt-6">
      <Frame task={task} sender={task.header?.from && piece(FROM, task.header.from)}>
        {task.body.map((para, p) => (
          <p key={p}>
            {para.map((seg, s) => (
              <span key={s}>{piece(keyOf(p, s), seg)} </span>
            ))}
          </p>
        ))}
      </Frame>

      {/* One row from the start, so the text doesn't move when the first clue turns up. */}
      <div className="mt-4 flex min-h-[2rem] flex-wrap items-center gap-2">
        <p className="mr-2 text-sm text-white/60">
          {revealed
            ? `${task.verdict ? `The answer is “${task.verdict.answer}.” ` : ''}${flags.length} clue${flags.length === 1 ? '' : 's'}:`
            : solved
              ? missed
                ? `${found.length} of ${flags.length} clues found. The one${missed === 1 ? '' : 's'} you missed ${missed === 1 ? 'is' : 'are'} underlined.`
                : `${flags.length} clue${flags.length === 1 ? '' : 's'} found`
              : level.clueCount && (!task.verdict || called)
                ? `${found.length} of ${flags.length} clues found`
                : task.verdict
                  ? `${found.length} found. Tap every clue, then decide.`
                  : `${found.length} found. Keep looking.`}
        </p>
        {evidence.map((e) => (
          <span
            key={e}
            className="animate-pop-in inline-flex items-center gap-1.5 rounded-full border border-danger-500/60 bg-danger-600/20 px-3 py-1 text-sm text-white"
          >
            <IconCheck className="h-3.5 w-3.5 text-danger-400" /> {e}
          </span>
        ))}
      </div>

      {/* Keeps its place once it is solved, so the email doesn't move. */}
      {task.verdict && (
        <div className={`mt-5 ${solved ? 'invisible' : ''}`}>
          <p className="text-center text-sm text-glow/70">Your decision</p>
          <div className="mt-2 flex flex-wrap justify-center gap-3">
            {task.verdict.options.map((o) => (
              <button
                key={o}
                type="button"
                onClick={() => callIt(o)}
                className="btn btn-ghost min-w-[9rem] px-6 py-3 text-lg"
              >
                {o}
              </button>
            ))}
          </div>
        </div>
      )}
      {note && !solved && <p className="mt-3 text-center text-glow">{note}</p>}
    </div>
  )
}
