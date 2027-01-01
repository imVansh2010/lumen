/* The player's settings, over the map: the name Echo calls them, starting a station over, signing
   out, and deleting the account. */

import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { NAME_MAX } from '../cloud/account'
import { sfx } from '../game/audio'
import { sectionCount } from '../game/stations'
import { districtLights, stationStars, totalLights, type Progress } from '../game/progress'
import { STATIONS } from '../story/districts'
import { IconArrow } from './ui/icons'

interface Props {
  name: string
  progress: Progress
  /** Rejects with a message for the player if the name couldn't be saved. */
  onRename: (name: string) => Promise<void>
  /** One station, or every station without an id. */
  onResetStation: (id?: number) => void
  onSignOut: () => void
  /** Rejects with a message for the player if the account is still there. */
  onDelete: () => Promise<void>
  onClose: () => void
}

type Pane = 'main' | 'reset' | 'delete'

/** What the player has to type before an account is deleted. */
const DELETE_WORD = 'delete'

const field =
  'h-12 w-full min-w-0 flex-1 rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-lg text-white outline-none focus:border-white'
const danger = 'btn border-danger-500/60 bg-navy-900 text-danger-400 hover:bg-danger-600/20'
const dangerSure = 'btn bg-danger-600 text-white hover:bg-danger-500'

const problemText = (problem: unknown) =>
  problem instanceof Error ? problem.message : 'Something went wrong.'

/** A setting with what it does on the left and its button on the right. */
function Row({ title, text, children }: { title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 border-t-2 border-white/10 py-4">
      <div className="min-w-0">
        <p className="font-semibold text-white">{title}</p>
        <p className="text-sm text-white/65">{text}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  )
}

function NameForm({ name, onRename }: Pick<Props, 'name' | 'onRename'>) {
  const [value, setValue] = useState(name)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ bad?: boolean; text: string } | null>(null)

  const next = value.trim()
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!next) return setNote({ bad: true, text: 'Enter your name.' })
    setBusy(true)
    setNote(null)
    try {
      await onRename(next)
      sfx.success()
      setNote({ text: 'Saved.' })
    } catch (problem) {
      sfx.nudge()
      setNote({ bad: true, text: problemText(problem) })
    }
    setBusy(false)
  }

  return (
    <form onSubmit={submit} noValidate className="mt-4">
      <label htmlFor="settings-name" className="block font-semibold text-white">
        Your name
      </label>
      <div className="mt-1.5 flex gap-3">
        <input
          id="settings-name"
          autoFocus
          autoComplete="off"
          maxLength={NAME_MAX}
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            setNote(null)
          }}
          className={field}
        />
        <button type="submit" disabled={busy || next === name} className="btn btn-primary">
          Save
        </button>
      </div>
      <p role="status" className={`my-1.5 min-h-6 ${note?.bad ? 'text-danger-400' : 'text-glow'}`}>
        {note?.text}
      </p>
    </form>
  )
}

function ResetPane({ progress, onResetStation }: Pick<Props, 'progress' | 'onResetStation'>) {
  /** The station the player is being asked about. 0 is all of them. */
  const [asking, setAsking] = useState<number | null>(null)
  const rows = [
    ...STATIONS.map((s) => {
      const lights = districtLights(progress, s.id)
      const stars = stationStars(progress, s.id)
      return {
        id: s.id,
        name: s.name,
        text: lights
          ? `${lights} of ${sectionCount(s.id)} lights, ${stars} ${stars === 1 ? 'star' : 'stars'}`
          : 'Not started',
        empty: lights === 0,
      }
    }),
    {
      id: 0,
      name: 'All stations',
      text: 'Start the whole city over',
      empty: totalLights(progress) === 0,
    },
  ]

  return (
    <>
      <p className="mt-2 text-white/75">
        Resetting a station turns its lights off and removes its stars. You can’t undo it.
      </p>
      <ul className="mt-4">
        {rows.map((row) => (
          <li
            key={row.id}
            className="flex min-h-[3.75rem] items-center justify-between gap-3 border-t-2 border-white/10 py-2"
          >
            <div className="min-w-0">
              <p className={`font-semibold ${row.empty ? 'text-white/50' : 'text-white'}`}>
                {row.name}
              </p>
              <p className={`text-sm ${row.empty ? 'text-white/40' : 'text-white/65'}`}>
                {row.text}
              </p>
            </div>
            {asking === row.id ? (
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setAsking(null)}
                  className="btn btn-ghost px-3.5 py-2 text-sm"
                >
                  Keep it
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAsking(null)
                    onResetStation(row.id || undefined)
                  }}
                  className={`${dangerSure} px-3.5 py-2 text-sm`}
                >
                  Yes, reset
                </button>
              </div>
            ) : (
              !row.empty && (
                <button
                  type="button"
                  onClick={() => setAsking(row.id)}
                  aria-label={`Reset ${row.name}`}
                  className="btn btn-ghost shrink-0 px-4 py-2 text-sm"
                >
                  Reset
                </button>
              )
            )}
          </li>
        ))}
      </ul>
    </>
  )
}

function DeletePane({ onDelete }: Pick<Props, 'onDelete'>) {
  const [typed, setTyped] = useState('')
  const [busy, setBusy] = useState(false)
  const [problem, setProblem] = useState('')
  const sure = typed.trim().toLowerCase() === DELETE_WORD

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!sure || busy) return
    setBusy(true)
    setProblem('')
    try {
      // When it works, the game goes to the login page and this is gone.
      await onDelete()
    } catch (reason) {
      sfx.nudge()
      setProblem(problemText(reason))
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate>
      <p className="mt-2 text-white/75">
        This deletes your account, your lights and stars, and your Brain Scan answers. You can’t
        undo it.
      </p>
      <label htmlFor="settings-delete" className="mt-5 block text-white/85">
        Type <strong className="text-white">{DELETE_WORD}</strong> to confirm
      </label>
      <input
        id="settings-delete"
        autoFocus
        autoComplete="off"
        autoCapitalize="none"
        maxLength={20}
        value={typed}
        onChange={(e) => {
          setTyped(e.target.value)
          setProblem('')
        }}
        className={`${field} mt-1.5`}
      />
      <p role="alert" className="my-1.5 min-h-6 text-danger-400">
        {problem}
      </p>
      <button type="submit" disabled={!sure || busy} className={`${dangerSure} mb-6 w-full`}>
        {busy ? 'Deleting…' : 'Delete my account'}
      </button>
    </form>
  )
}

const TITLES: Record<Pane, string> = {
  main: 'Settings',
  reset: 'Reset a station',
  delete: 'Delete your account',
}

export default function Settings({
  name,
  progress,
  onRename,
  onResetStation,
  onSignOut,
  onDelete,
  onClose,
}: Props) {
  const [pane, setPane] = useState<Pane>('main')

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      if (pane === 'main') onClose()
      else setPane('main')
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose, pane])

  return (
    <div className="absolute inset-0 z-40 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-navy-950/85 p-5 max-sm:pt-14">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
        className="w-full max-w-lg animate-fade-in rounded-3xl border-2 border-white/20 bg-navy-900 p-6 sm:p-8"
      >
        <h2 id="settings-title" className="font-display text-2xl font-bold text-white">
          {TITLES[pane]}
        </h2>

        {pane === 'main' && (
          <>
            <NameForm name={name} onRename={onRename} />
            <Row title="Station progress" text="Start a station over">
              <button type="button" onClick={() => setPane('reset')} className="btn btn-ghost">
                Reset
              </button>
            </Row>
            <Row title="Sign out" text="Your progress stays saved">
              <button type="button" onClick={onSignOut} className="btn btn-ghost">
                Sign out
              </button>
            </Row>
            <Row title="Delete account" text="Removes everything for good">
              <button type="button" onClick={() => setPane('delete')} className={danger}>
                Delete
              </button>
            </Row>
          </>
        )}
        {pane === 'reset' && <ResetPane progress={progress} onResetStation={onResetStation} />}
        {pane === 'delete' && <DeletePane onDelete={onDelete} />}

        <div className="mt-2 flex justify-end border-t-2 border-white/10 pt-5">
          {pane === 'main' ? (
            <button type="button" onClick={onClose} className="btn btn-primary">
              Done
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setPane('main')}
              className="btn btn-ghost mr-auto gap-2"
            >
              <IconArrow dir="left" className="h-5 w-5" /> Back
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
