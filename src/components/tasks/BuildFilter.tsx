import { useState } from 'react'
import type { BuildFilterTask } from '../../game/tasks'
import { sfx } from '../../game/audio'
import { IconCheck, IconCross } from '../ui/icons'
import type { MechanicProps } from './types'

/** The player writes the filter: rules go on and off, then the whole inbox runs
    through it. Blocking real mail and letting spam in are both counted. */
export default function BuildFilter({
  task,
  solved,
  onMistake,
  onSolved,
}: MechanicProps<BuildFilterTask>) {
  const [on, setOn] = useState<number[]>([])
  const [ran, setRan] = useState(false)

  const isBlocked = (mail: BuildFilterTask['mails'][number]) =>
    mail.hits.some((h) => on.includes(h))
  const blockedReal = task.mails.filter((m) => !m.spam && isBlocked(m))
  const missedSpam = task.mails.filter((m) => m.spam && !isBlocked(m))

  const toggle = (i: number) => {
    sfx.tap(!on.includes(i))
    setRan(false)
    setOn((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]))
  }

  const run = () => {
    setRan(true)
    if (blockedReal.length > 0) {
      onMistake(
        `The filter threw out real mail: “${blockedReal[0].subject}” from ${blockedReal[0].from}. One of your rules is too strict.`,
      )
    } else if (missedSpam.length > task.maxMissed) {
      onMistake(
        `No real mail got blocked, but ${missedSpam.length} spam ${missedSpam.length === 1 ? 'email' : 'emails'} got through. You need another rule.`,
      )
    } else onSolved()
  }

  const shown = ran || solved
  return (
    <div className="mt-6 grid gap-4 lg:grid-cols-[20rem_1fr]">
      <div className="space-y-2 rounded-3xl border-2 border-white/15 bg-navy-900/70 p-4">
        <p className="text-sm text-glow/80">Send an email to spam if it…</p>
        {task.rules.map((rule, i) => {
          const active = on.includes(i)
          return (
            <button
              key={rule}
              type="button"
              disabled={solved}
              aria-pressed={active}
              onClick={() => toggle(i)}
              className={`flex w-full items-center gap-3 rounded-2xl border-2 px-3 py-2.5 text-left font-semibold transition-colors ${
                active
                  ? 'border-white bg-white/20 text-white'
                  : 'border-white/15 bg-white/5 text-white/80 hover:border-white/50'
              }`}
            >
              <span
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${active ? 'bg-glow' : 'bg-white/20'}`}
                aria-hidden
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white transition-all ${active ? 'left-[1.125rem]' : 'left-0.5'}`}
                />
              </span>
              {rule}
            </button>
          )
        })}
        {!solved && (
          <button
            type="button"
            onClick={run}
            disabled={on.length === 0}
            className="btn btn-primary w-full py-3 text-lg"
          >
            Run the filter
          </button>
        )}
      </div>

      <div>
        <ul className="space-y-1.5">
          {task.mails.map((mail, i) => {
            const blocked = isBlocked(mail)
            const right = blocked === mail.spam
            return (
              <li
                key={mail.subject}
                className={`flex items-center gap-3 rounded-xl border-2 px-3 py-2 ${
                  !shown
                    ? 'border-transparent bg-white text-navy-950'
                    : right
                      ? 'border-glow/50 bg-glow/10 text-white'
                      : 'border-danger-500 bg-danger-600/25 text-white'
                }`}
                style={shown ? { animation: `fade-in 0.3s ease-out ${i * 0.06}s both` } : undefined}
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-xs opacity-60">{mail.from}</span>
                  <span className="block font-semibold leading-snug">{mail.subject}</span>
                </span>
                {shown && (
                  <span className="flex shrink-0 items-center gap-1 text-sm font-bold">
                    {blocked ? 'Blocked' : 'Let in'}
                    {right ? (
                      <IconCheck className="h-4 w-4 text-glow" />
                    ) : (
                      <IconCross className="h-4 w-4 text-danger-400" />
                    )}
                  </span>
                )}
              </li>
            )
          })}
        </ul>
        {shown && (
          <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
            {[
              ['Spam blocked', task.mails.filter((m) => m.spam && isBlocked(m)).length, false],
              [
                'Real mail let in',
                task.mails.filter((m) => !m.spam && !isBlocked(m)).length,
                false,
              ],
              ['Real mail blocked', blockedReal.length, blockedReal.length > 0],
              ['Spam let in', missedSpam.length, missedSpam.length > task.maxMissed],
            ].map(([label, count, bad]) => (
              <div
                key={String(label)}
                className={`rounded-xl px-3 py-2 ${bad ? 'bg-danger-600/30' : 'bg-white/5'}`}
              >
                <dt className="text-white/70">{label}</dt>
                <dd className="font-display text-xl font-bold text-white">{count}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  )
}
