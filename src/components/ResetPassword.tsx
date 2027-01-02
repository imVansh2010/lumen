/* A new password, in two steps: ask for a code by email, then type it in with the password. It
   works from any device, unlike a link that has to open in the same browser. */

import { useState, type FormEvent } from 'react'
import {
  AccountError,
  PASSWORD_MAX,
  resetPassword,
  sendResetCode,
  weakness,
} from '../cloud/account'

interface Props {
  /** What was already typed on the sign-in form. */
  email: string
  onClose: () => void
}

const input =
  'mt-1.5 h-12 w-full rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-lg text-white outline-none focus:border-white'

export default function ResetPassword({ email: typed, onClose }: Props) {
  const [email, setEmail] = useState(typed)
  const [sent, setSent] = useState(false)
  const [code, setCode] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const weak = sent && weakness(password, email)
    if (weak) return setError(weak)
    setBusy(true)
    setError('')
    try {
      if (!sent) {
        await sendResetCode(email.trim())
        setSent(true)
      } else {
        await resetPassword(email.trim(), code.trim(), password)
        // The player is signed in now, and opening the game again takes them straight in.
        window.location.reload()
        return
      }
    } catch (problem) {
      setError(problem instanceof AccountError ? problem.message : 'Something went wrong.')
    }
    setBusy(false)
  }

  return (
    <div className="absolute inset-0 z-40 grid grid-cols-[minmax(0,1fr)] place-items-center overflow-y-auto bg-navy-950/85 p-5">
      <form
        onSubmit={submit}
        role="dialog"
        aria-labelledby="reset-title"
        className="w-full max-w-md rounded-3xl border-2 border-white/20 bg-navy-900 p-6 sm:p-8"
      >
        <h2 id="reset-title" className="font-display text-2xl font-bold text-white">
          New password
        </h2>
        <p className="mt-2 text-white/75">
          {sent
            ? 'If that email has an account, a code is on its way. Type it here.'
            : 'We’ll email you a code.'}
        </p>

        <label className="mt-5 block text-white/85">
          Email
          <input
            type="email"
            required
            autoFocus
            className={input}
            value={email}
            disabled={sent}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {sent && (
          <>
            <label className="mt-4 block text-white/85">
              Code from the email
              <input
                required
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={10}
                className={input}
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
            </label>
            <label className="mt-4 block text-white/85">
              New password
              <input
                type="password"
                required
                autoComplete="new-password"
                maxLength={PASSWORD_MAX}
                className={input}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          </>
        )}
        {error && (
          <p role="alert" className="mt-3 text-danger-400">
            {error}
          </p>
        )}
        <div className="mt-6 flex justify-between gap-3">
          <button type="button" onClick={onClose} className="btn btn-ghost">
            Cancel
          </button>
          <button type="submit" disabled={busy} className="btn btn-primary">
            {sent ? 'Save password' : 'Email me a code'}
          </button>
        </div>
      </form>
    </div>
  )
}
