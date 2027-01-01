/* The player's settings, over the map: the name Echo calls them, and signing out. */

import { useEffect, useState, type FormEvent } from 'react'
import { NAME_MAX } from '../cloud/account'
import { sfx } from '../game/audio'

interface Props {
  name: string
  /** Rejects with a message for the player if the name couldn't be saved. */
  onRename: (name: string) => Promise<void>
  onSignOut: () => void
  onClose: () => void
}

export default function Settings({ name, onRename, onSignOut, onClose }: Props) {
  const [value, setValue] = useState(name)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState<{ bad?: boolean; text: string } | null>(null)

  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [onClose])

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
      setNote({
        bad: true,
        text: problem instanceof Error ? problem.message : 'Something went wrong.',
      })
    }
    setBusy(false)
  }

  return (
    <div className="absolute inset-0 z-40 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-navy-950/85 p-5">
      <div
        role="dialog"
        aria-labelledby="settings-title"
        className="w-full max-w-md animate-fade-in rounded-3xl border-2 border-white/20 bg-navy-900 p-6 sm:p-8"
      >
        <h2 id="settings-title" className="font-display text-2xl font-bold text-white">
          Settings
        </h2>
        <form onSubmit={submit} noValidate className="mt-5">
          <label htmlFor="settings-name" className="block text-white/85">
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
              className="h-12 min-w-0 flex-1 rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-lg text-white outline-none focus:border-white"
            />
            <button type="submit" disabled={busy || next === name} className="btn btn-primary">
              Save
            </button>
          </div>
          <p
            role="status"
            className={`mt-2 min-h-6 ${note?.bad ? 'text-danger-400' : 'text-glow'}`}
          >
            {note?.text}
          </p>
        </form>
        <div className="mt-4 flex justify-between gap-3 border-t-2 border-white/10 pt-5">
          <button type="button" onClick={onSignOut} className="btn btn-ghost">
            Sign out
          </button>
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
