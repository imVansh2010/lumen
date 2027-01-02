/* The last step of signing up: type the code from the email, which shows the address is really
   the player's. */

import { useEffect, useState, type FormEvent } from 'react'
import { AccountError, sendSignUpCode } from '../cloud/account'
import { sfx } from '../game/audio'

interface Props {
  email: string
  /** Checks the code and signs the player in. */
  onCode: (code: string) => Promise<void>
  onClose: () => void
}

/** Seconds between two codes. The server turns away anything faster. */
const WAIT = 60

export default function ConfirmEmail({ email, onCode, onClose }: Props) {
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  /** Seconds until another code can be sent. One was sent just before this opened. */
  const [wait, setWait] = useState(WAIT)

  useEffect(() => {
    if (!wait) return
    const timer = window.setTimeout(() => setWait(wait - 1), 1000)
    return () => window.clearTimeout(timer)
  }, [wait])

  const attempt = async (run: () => Promise<void>) => {
    setBusy(true)
    setError('')
    try {
      await run()
    } catch (problem) {
      sfx.nudge()
      setError(problem instanceof AccountError ? problem.message : 'Something went wrong.')
    }
    setBusy(false)
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    sfx.click()
    void attempt(() => onCode(code))
  }

  const again = () => {
    sfx.click()
    void attempt(async () => {
      await sendSignUpCode(email)
      setCode('')
      setWait(WAIT)
    })
  }

  return (
    <div className="absolute inset-0 z-40 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-navy-950/85 p-5">
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md rounded-3xl border-2 border-white/20 bg-navy-900 p-6 sm:p-8"
      >
        <h2 id="confirm-title" className="font-display text-2xl font-bold text-white">
          Check your email
        </h2>
        <p className="mt-2 break-words text-white/75">
          We sent a code to <span className="text-white">{email}</span>. It can take a minute, and
          it may be in spam.
        </p>

        <label className="mt-5 block text-white/85">
          Code from the email
          <input
            required
            autoFocus
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={10}
            className="mt-1.5 h-12 w-full rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-lg text-white outline-none focus:border-white"
            value={code}
            // Copying from an email often brings spaces along.
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
          />
        </label>
        {error && (
          <p role="alert" className="mt-3 text-danger-400">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={again}
          disabled={busy || wait > 0}
          className="mt-4 rounded text-white/75 underline decoration-white/40 underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow disabled:no-underline disabled:hover:text-white/75"
        >
          {wait ? `You can get a new code in ${wait}s` : 'Send a new code'}
        </button>
        <div className="mt-6 flex justify-between gap-3">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Go back
          </button>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {busy ? 'Just a second' : 'Finish'}
          </button>
        </div>
      </form>
    </div>
  )
}
