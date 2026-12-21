import { useMemo, useState, type ReactNode } from 'react'
import type { HotspotTask, Segment } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck } from '../ui/icons'
import type { MechanicProps } from './types'

function keyOf(p: number, s: number) {
  return `${p}-${s}`
}

function isFlag(seg: Segment): seg is { text: string; flag: string } {
  return typeof seg !== 'string'
}

/** The frame around the text: an inbox, a feed, a chatbot reply or a page. */
function Frame({ task, children }: { task: HotspotTask; children: ReactNode }) {
  const h = task.header ?? {}
  if (task.frame === 'email') {
    return (
      <div className="overflow-hidden rounded-2xl border-2 border-white/15 bg-white text-navy-950 shadow-hud">
        <div className="flex items-center gap-2 border-b border-navy-950/10 bg-slate-100 px-4 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-danger-500" />
          <span className="h-2.5 w-2.5 rounded-full bg-navy-500/40" />
          <span className="h-2.5 w-2.5 rounded-full bg-navy-500/20" />
          <span className="ml-2 font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-navy-950/50">
            Inbox
          </span>
        </div>
        <div className="space-y-1 border-b border-navy-950/10 px-4 py-3 text-sm sm:px-5">
          {h.from && (
            <p>
              <span className="font-semibold text-navy-950/50">From </span>
              {h.from}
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
      <div className="overflow-hidden rounded-2xl border-2 border-white/15 bg-white text-navy-950 shadow-hud">
        <div className="flex items-center gap-3 px-4 pt-4">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-600 text-xl">
            {h.avatar ?? '🙂'}
          </span>
          <div>
            <p className="font-bold leading-tight">{h.from}</p>
            {h.meta && <p className="text-xs text-navy-950/50">{h.meta}</p>}
          </div>
          <span className="ml-auto rounded-full bg-danger-600 px-2 py-0.5 text-[0.625rem] font-bold uppercase tracking-wider text-white">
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
          <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-white px-4 py-3 text-navy-950">
            {h.subject}
          </div>
        )}
        <div className="flex items-start gap-2">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-glow/40 bg-navy-800 text-lg">
            {h.avatar ?? '🤖'}
          </span>
          <div className="space-y-3 rounded-2xl rounded-tl-sm border border-glow/25 bg-navy-800/90 px-4 py-3 text-base leading-relaxed text-white/90">
            {h.from && (
              <p className="font-mono text-[0.6875rem] uppercase tracking-[0.2em] text-glow/70">
                {h.from}
              </p>
            )}
            {children}
          </div>
        </div>
      </div>
    )
  }
  // diary / plain text
  return (
    <div className="rounded-2xl border-2 border-white/15 bg-navy-900/80 px-4 py-4 text-base leading-relaxed text-white/90 sm:px-6">
      {h.subject && (
        <p className="mb-2 font-display text-sm font-bold uppercase tracking-widest text-glow/80">
          {h.subject}
        </p>
      )}
      <div className="space-y-3">{children}</div>
    </div>
  )
}

export default function Hotspot({
  task,
  solved,
  level,
  onMistake,
  onSolved,
}: MechanicProps<HotspotTask>) {
  const flags = useMemo(() => {
    const out: string[] = []
    task.body.forEach((para, p) =>
      para.forEach((seg, s) => {
        if (isFlag(seg)) out.push(keyOf(p, s))
      }),
    )
    return out
  }, [task])

  const [found, setFound] = useState<string[]>([])
  const [cleared, setCleared] = useState<string[]>([])
  const [shake, setShake] = useState<string | null>(null)
  const [note, setNote] = useState<string | null>(null)
  /** The right call, once made. Clues found after it finish the task. */
  const [called, setCalled] = useState(false)

  const light = task.frame === 'email' || task.frame === 'post'
  const left = flags.length - found.length

  const finishIfDone = (nextFound: string[]) => {
    if (nextFound.length === flags.length && (!task.verdict || called)) onSolved()
  }

  const tap = (p: number, s: number, seg: Segment) => {
    if (solved) return
    const k = keyOf(p, s)
    if (found.includes(k) || cleared.includes(k)) return
    if (isFlag(seg)) {
      sfx.stamp()
      const next = [...found, k]
      setFound(next)
      setNote(null)
      finishIfDone(next)
    } else {
      setCleared((c) => [...c, k])
      setShake(k)
      onMistake(task.cleanNote ?? 'That part is normal. Look for something that gives it away.')
    }
  }

  const callIt = (option: string) => {
    if (solved || !task.verdict) return
    if (option !== task.verdict.answer) {
      onMistake(`"${option}" isn't the right call. Read it again, slowly.`)
      return
    }
    if (left > 0) {
      sfx.click()
      setCalled(true)
      setNote(
        level.clueCount
          ? `Right call. Now show Bolt the evidence so he learns it: ${left} more ${left === 1 ? 'clue' : 'clues'}.`
          : 'Right call. Now show Bolt every clue so he learns what gave it away.',
      )
      return
    }
    onSolved()
  }

  const evidence = flags
    .filter((k) => found.includes(k))
    .map((k) => {
      const [p, s] = k.split('-').map(Number)
      const seg = task.body[p][s]
      return isFlag(seg) ? seg.flag : ''
    })

  return (
    <div className="mt-6">
      <Frame task={task}>
        {task.body.map((para, p) => (
          <p key={p}>
            {para.map((seg, s) => {
              const k = keyOf(p, s)
              const text = isFlag(seg) ? seg.text : seg
              const hit = found.includes(k) || (solved && isFlag(seg))
              const miss = cleared.includes(k)
              return (
                <span key={k}>
                  <button
                    type="button"
                    disabled={solved}
                    onClick={() => tap(p, s, seg)}
                    className={`rounded px-0.5 text-left transition-colors ${
                      hit
                        ? 'bg-danger-600 text-white'
                        : miss
                          ? light
                            ? 'text-navy-950/40'
                            : 'text-white/40'
                          : light
                            ? 'hover:bg-navy-500/15'
                            : 'hover:bg-white/10'
                    }`}
                    style={shake === k ? { animation: 'nope 0.45s ease-in-out' } : undefined}
                    onAnimationEnd={() => setShake(null)}
                  >
                    {text}
                  </button>{' '}
                </span>
              )
            })}
          </p>
        ))}
      </Frame>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-white/60">
          {solved
            ? `${flags.length} clue${flags.length === 1 ? '' : 's'} found`
            : level.clueCount && (!task.verdict || called)
              ? `${found.length} of ${flags.length} clues found`
              : task.verdict
                ? `${found.length} found · tap anything suspicious, then make the call`
                : `${found.length} found · keep looking`}
        </p>
      </div>

      {evidence.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {evidence.map((e) => (
            <li
              key={e}
              className="animate-pop-in inline-flex items-center gap-1.5 rounded-full border border-danger-500/60 bg-danger-600/20 px-3 py-1 text-sm text-white"
            >
              <IconCheck className="h-3.5 w-3.5 text-danger-400" /> {e}
            </li>
          ))}
        </ul>
      )}

      {task.verdict && !solved && (
        <div className="mt-5">
          <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-glow/70">
            Make the call
          </p>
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
          {note && <p className="mt-3 text-center text-glow">{note}</p>}
        </div>
      )}
    </div>
  )
}
