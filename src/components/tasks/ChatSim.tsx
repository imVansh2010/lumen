import { useEffect, useMemo, useRef, useState } from 'react'
import type { ChatTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { shuffle } from '../../game/shuffle'
import type { MechanicProps } from './types'

type Line = { who: 'them' | 'me' | 'note'; text: string; bad?: boolean; retry?: boolean }

/** The whole chat with the best replies. */
const bestChat = (task: ChatTask): Line[] =>
  task.turns.flatMap((turn) => {
    const best = turn.replies.find((r) => r.good)
    return [
      ...turn.them.map((text) => ({ who: 'them' as const, text })),
      ...(best ? [{ who: 'me' as const, text: best.text }] : []),
      ...(best?.result ? [{ who: 'note' as const, text: best.result }] : []),
    ]
  })

/** A chat that plays out one turn at a time. A bad reply shows what it would
    lead to and costs a slip. A sensible one that settles nothing is free. Either way
    the player picks again. */
export default function ChatSim({
  task,
  solved,
  revealed,
  onMistake,
  onProgress,
  onSolved,
}: MechanicProps<ChatTask>) {
  const [turn, setTurn] = useState(0)
  const [said, setLines] = useState<Line[]>(() =>
    task.turns[0].them.map((text) => ({ who: 'them' as const, text })),
  )
  const lines = useMemo(() => (revealed ? bestChat(task) : said), [revealed, said, task])
  const [orders] = useState(() => task.turns.map((t) => shuffle(t.replies.map((_, i) => i))))
  const [tried, setTried] = useState<number[]>([])
  const [typing, setTyping] = useState(false)
  const log = useRef<HTMLDivElement>(null)
  const answer = useRef(0)

  // Only the chat scrolls to its newest message, and the page stays where it is.
  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: 'smooth' })
  }, [lines, typing])

  useEffect(() => () => window.clearTimeout(answer.current), [])

  const reply = (ri: number) => {
    if (solved || typing) return
    const r = task.turns[turn].replies[ri]
    if (!r.good) {
      setTried((t) => [...t, ri])
      setLines((l) => [...l, { who: 'note', text: r.result, bad: !r.okay, retry: true }])
      if (r.okay) sfx.click()
      else onMistake(r.result)
      return
    }
    sfx.tap(true)
    const nextTurn = turn + 1
    const add: Line[] = [{ who: 'me', text: r.text }]
    if (r.result) add.push({ who: 'note', text: r.result })
    setLines((l) => [...l.filter((x) => !x.retry), ...add])
    setTried([])
    if (nextTurn >= task.turns.length) {
      onSolved()
      return
    }
    setTyping(true)
    onProgress()
    answer.current = window.setTimeout(() => {
      setTyping(false)
      setTurn(nextTurn)
      setLines((l) => [
        ...l,
        ...task.turns[nextTurn].them.map((text) => ({ who: 'them' as const, text })),
      ])
      sfx.click()
    }, 900)
  }

  const current = task.turns[Math.min(turn, task.turns.length - 1)]

  return (
    <div className="mt-6 overflow-hidden rounded-3xl border-2 border-white/15 bg-navy-950/80">
      <div className="flex items-center gap-3 border-b border-white/10 bg-navy-900 px-4 py-3">
        <span className="grid h-10 w-10 place-items-center rounded-full bg-navy-700 text-xl">
          {task.contact.avatar}
        </span>
        <div>
          <p className="font-bold leading-tight text-white">{task.contact.name}</p>
          <p className="text-xs text-white/50">{task.contact.where}</p>
        </div>
      </div>

      <div ref={log} className="max-h-[22rem] space-y-2 overflow-y-auto px-4 py-4">
        {lines.map((l, i) =>
          l.who === 'note' ? (
            <p
              key={i}
              className={`mx-auto max-w-md rounded-xl px-3 py-2 text-center text-sm ${
                l.bad
                  ? 'border border-danger-500/60 bg-danger-600/20 text-white'
                  : 'border border-glow/30 bg-glow/10 text-glow'
              }`}
              style={{ animation: 'fade-in 0.3s ease-out both' }}
            >
              {l.text}
            </p>
          ) : (
            <div
              key={i}
              className={`flex ${l.who === 'me' ? 'justify-end' : 'justify-start'}`}
              style={{ animation: 'fade-in 0.3s ease-out both' }}
            >
              <span
                className={`max-w-[80%] rounded-2xl px-4 py-2 ${
                  l.who === 'me'
                    ? 'rounded-br-sm bg-glow text-navy-950'
                    : 'rounded-bl-sm bg-navy-700 text-white'
                }`}
              >
                {l.text}
              </span>
            </div>
          ),
        )}
        {typing && !solved && (
          <div className="flex">
            <span className="rounded-2xl rounded-bl-sm bg-navy-700 px-4 py-2 text-white/60">
              typing…
            </span>
          </div>
        )}
      </div>

      {!solved && !typing && (
        <div className="grid gap-2 border-t border-white/10 bg-navy-900/80 p-3 sm:grid-cols-2">
          {orders[turn].map((ri) => {
            const r = current.replies[ri]
            const used = tried.includes(ri)
            return (
              <button
                key={ri}
                type="button"
                disabled={used}
                onClick={() => reply(ri)}
                className={`rounded-2xl border-2 px-4 py-2.5 text-left transition-colors ${
                  used
                    ? r.okay
                      ? 'border-white/10 bg-white/5 text-white/45'
                      : 'border-danger-500/50 bg-danger-600/15 text-white/50 line-through'
                    : 'border-white/15 bg-white/5 text-white hover:border-glow/60 hover:bg-glow/10'
                }`}
              >
                {r.text}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
