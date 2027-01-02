/* Sign-in and the saved game, kept in Supabase. This is the only file that talks to it. */

import { createClient, type AuthError, type User } from '@supabase/supabase-js'
import { isLevel } from '../game/difficulty'
import { PROGRESS_VERSION, cleanProgress } from '../game/progress'
import { SCAN_VERSION, cleanScan } from '../game/scan'
import { RESET } from '../game/reset'
import { SUPABASE_KEY, SUPABASE_URL } from './config'
import type { Save } from './merge'

/** How long the server gets to answer. Without a limit, bad wifi could leave the login page waiting
    for good. */
const TIMEOUT = 15_000
/** Signing out gets less. The browser has forgotten the player by then, and the next one may be
    waiting. */
const SIGN_OUT_TIMEOUT = 3_000
const timedFetch: typeof fetch = (input, init) => {
  if (init?.signal) return fetch(input, init)
  const url = input instanceof Request ? input.url : String(input)
  // AbortSignal.timeout would be shorter, but older iPads don't have it.
  const stop = new AbortController()
  window.setTimeout(() => stop.abort(), url.includes('/logout') ? SIGN_OUT_TIMEOUT : TIMEOUT)
  return fetch(input, { ...init, signal: stop.signal })
}

/** What Google (by way of Supabase) left in the address. */
const RETURN_KEYS = ['code', 'error', 'error_code', 'error_description']

/** How the player came back from Google, if that is how this page was opened. Read right away,
    because the address is cleaned up once it has been used. */
export const googleReturn = ((): 'signedIn' | 'cancelled' | 'failed' | null => {
  const query = new URLSearchParams(window.location.search)
  if (query.has('code')) return 'signedIn'
  if (!query.has('error')) return null
  return query.get('error') === 'access_denied' ? 'cancelled' : 'failed'
})()

const client =
  SUPABASE_URL && SUPABASE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_KEY, {
        auth: { flowType: 'pkce' },
        global: { fetch: timedFetch },
      })
    : null

export const PASSWORD_MIN = 8
/** Long enough for a password manager. The server cuts off at 72. */
export const PASSWORD_MAX = 64
export const NAME_MAX = 16

/** What people try first. */
const GUESSES = [
  ...['password', 'passwort', 'qwerty', 'asdfgh', 'abc123', 'abcdef', 'iloveyou', 'letmein'],
  ...['welcome', 'admin', 'dragon', 'monkey', 'football', 'soccer', 'pokemon', 'minecraft'],
  ...['roblox', 'fortnite', 'sunshine', 'princess', 'lumen', 'echo', '123456789', '12345678'],
  ...['1234567', '123456', '12345', '1234', '123'],
]

/** The server's own rule (supabase/config.toml), and then whether it is easy to guess, which only the
    game checks. `about` is the player's name and email. Says what is wrong, or nothing. */
export function weakness(password: string, ...about: string[]): string | null {
  if (password.length < PASSWORD_MIN) return `Use at least ${PASSWORD_MIN} characters.`
  if (!/[a-z]/i.test(password) || !/\d/.test(password))
    return 'Use letters and at least one number.'
  const lower = password.toLowerCase()
  const known = about.map((a) => a.split('@')[0].trim().toLowerCase()).filter((a) => a.length > 2)
  // What is left without the guessable parts has to hold up by itself. "maya2014" leaves a year.
  const rest = [...known, ...GUESSES].reduce((left, word) => left.split(word).join(''), lower)
  if (rest.length < 5 || new Set(lower).size < 5) return 'Too easy to guess. Add more to it.'
  return null
}

/** What went wrong, and which box to point at. */
export class AccountError extends Error {
  constructor(
    readonly field: 'name' | 'code' | 'google',
    message: string,
  ) {
    super(message)
  }
}

// Short enough for one line under a field on a phone. A second line would cover the button.
const OFFLINE = 'Can’t connect. Check your internet.'
const SERVER_TROUBLE = 'Our server had a problem. Try later.'

function explain(error: AuthError): AccountError {
  switch (error.code) {
    case 'invalid_credentials':
      return new AccountError('code', 'That email or password is wrong.')
    case 'user_already_exists':
    case 'email_exists':
      return new AccountError('name', 'That email already has an account.')
    case 'email_address_invalid':
    case 'validation_failed':
      return new AccountError('name', 'Enter a real email address.')
    case 'weak_password':
      return new AccountError('code', 'Pick a password that is harder to guess.')
    case 'otp_expired':
      return new AccountError('name', 'That code is wrong or too old.')
    case 'same_password':
      return new AccountError('code', 'Pick a password you haven’t used here.')
    case 'over_email_send_rate_limit':
    case 'over_request_rate_limit':
      return new AccountError('code', 'Too many tries. Wait a few minutes.')
    default:
      // Without a status, no proper answer came back. With one, the internet is fine.
      return new AccountError('code', error.status ? SERVER_TROUBLE : OFFLINE)
  }
}

export interface Account {
  id: string
  /** The name the player chose. Empty if they came through Google and haven't been asked yet. */
  name: string
}

/** Our own key, because Google fills in `name` with the player's full name. */
const account = (user: User): Account => ({
  id: user.id,
  name: String(user.user_metadata?.player_name ?? '').slice(0, NAME_MAX),
})

/** The server sends one address a code at most once a minute. The last one still works then. */
const justSent = (error: AuthError) =>
  error.code === 'over_email_send_rate_limit' && /after \d+ second/.test(error.message)

/** Signs in, or signs up if there is a name for the new player. Null means that a code is in the
    player's email, and `confirmEmail` needs it. */
export async function withPassword(
  email: string,
  password: string,
  newName?: string,
): Promise<Account | null> {
  if (!client) throw new AccountError('code', OFFLINE)
  const { data, error } = newName
    ? await client.auth.signUp({ email, password, options: { data: { player_name: newName } } })
    : await client.auth.signInWithPassword({ email, password })
  if (error?.code === 'email_not_confirmed') {
    // Signed up earlier, but never typed the code.
    await sendSignUpCode(email)
    return null
  }
  if (error && newName && justSent(error)) return null
  if (error) throw explain(error)
  if (data.session) return account(data.session.user)
  // For an address that is taken, the server sends nothing and returns a user without identities.
  if (!data.user?.identities?.length)
    throw new AccountError('name', 'That email already has an account.')
  return null
}

/** Emails another code for finishing a sign-up. */
export async function sendSignUpCode(email: string): Promise<void> {
  if (!client) throw new AccountError('name', OFFLINE)
  const { error } = await client.auth.resend({ type: 'signup', email })
  if (error && !justSent(error)) throw explain(error)
}

/** The emailed code finishes a sign-up and signs the player in. */
export async function confirmEmail(
  email: string,
  code: string,
  password: string,
  newName?: string,
): Promise<Account> {
  if (!client) throw new AccountError('name', OFFLINE)
  const { data, error } = await client.auth.verifyOtp({ email, token: code, type: 'email' })
  if (error) throw explain(error)
  if (!data.user) throw new AccountError('name', SERVER_TROUBLE)
  // Somebody else may have tried this address first, and the server keeps the first password and
  // name. Whoever has the code owns the address, so theirs replace them.
  const changed = await client.auth.updateUser({ password })
  if (changed.error && changed.error.code !== 'same_password') {
    await client.auth.signOut({ scope: 'local' })
    throw explain(changed.error)
  }
  if (!newName || newName === data.user.user_metadata?.player_name) return account(data.user)
  // Only a name. The player can also change it in Settings.
  const named = await client.auth.updateUser({ data: { player_name: newName } })
  return account(named.data.user ?? data.user)
}

/** Who is already signed in on this computer, including on the way back from Google. */
export async function currentAccount(): Promise<Account | null> {
  if (!client) return null
  const { data } = await client.auth.getSession()
  if (googleReturn) {
    const clean = new URL(window.location.href)
    RETURN_KEYS.forEach((key) => clean.searchParams.delete(key))
    clean.hash = ''
    window.history.replaceState(window.history.state, '', clean)
  }
  if (!data.session) return null
  // Asked again, in case the name was changed on another computer.
  const fresh = await client.auth.getUser()
  // The account was deleted on another computer.
  if (fresh.error?.code === 'user_not_found') {
    await signOutHere()
    return null
  }
  return account(fresh.data.user ?? data.session.user)
}

export async function rename(name: string): Promise<void> {
  if (!client) throw new AccountError('name', OFFLINE)
  const { error } = await client.auth.updateUser({ data: { player_name: name } })
  if (error) throw explain(error)
}

/** What the server says about ways to sign in. Fails if it can't be reached. */
const settings = () =>
  timedFetch(`${SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: SUPABASE_KEY } })

/** False only if the server says that Google sign-in is off. The button is there from the start,
    because one that comes in later moves the whole form. */
export async function googleEnabled(): Promise<boolean> {
  if (!client) return false
  try {
    return (await (await settings()).json()).external?.google !== false
  } catch {
    return true
  }
}

/** Leaves the page for Google, which sends the player back here. */
export async function withGoogle(): Promise<void> {
  if (!client) throw new AccountError('google', OFFLINE)
  // Without a connection, leaving would end on the browser's own error page.
  await settings().catch(() => {
    throw new AccountError('google', OFFLINE)
  })
  const { error } = await client.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname,
      // Always asks which account, because students share computers.
      queryParams: { prompt: 'select_account' },
    },
  })
  if (error) throw explain(error)
}

/** Emails a code for choosing a new password. It says nothing about whether the address has an
    account. */
export async function sendResetCode(email: string): Promise<void> {
  if (!client) throw new AccountError('name', OFFLINE)
  const { error } = await client.auth.resetPasswordForEmail(email)
  if (error) throw explain(error)
}

/** The emailed code signs the player in, and then the password can be changed. */
export async function resetPassword(email: string, code: string, password: string): Promise<void> {
  if (!client) throw new AccountError('name', OFFLINE)
  const { error } = await client.auth.verifyOtp({ email, token: code, type: 'recovery' })
  if (error) throw explain(error)
  const changed = await client.auth.updateUser({ password })
  if (changed.error) {
    await client.auth.signOut({ scope: 'local' })
    throw explain(changed.error)
  }
}

/** Signs out this browser only, so the player stays signed in on their other computers. */
export async function signOutHere(): Promise<void> {
  await client?.auth.signOut({ scope: 'local' })
}

/** Deletes the signed-in player's account, and with it everything saved under it. */
export async function deleteAccount(): Promise<void> {
  if (!client) throw new AccountError('code', OFFLINE)
  const { error, status } = await client.rpc('delete_own_account')
  // Without a status, no answer came back.
  if (error) throw new AccountError('code', status ? SERVER_TROUBLE : OFFLINE)
}

interface Stored extends Save {
  reset: number
  progressVersion: number
  scanVersion: number
}

/** The account's save, or null if it has none. Parts from older rules are left out. */
export async function fetchSave(user: string): Promise<Save | null> {
  if (!client) return null
  const { data, error } = await client
    .from('saves')
    .select('data')
    .eq('user_id', user)
    .maybeSingle()
  if (error) throw new AccountError('code', 'Couldn’t load your save. Try again.')
  const stored = data?.data as Stored | undefined
  if (!stored || stored.reset !== RESET) return null
  return {
    progress:
      stored.progressVersion === PROGRESS_VERSION
        ? cleanProgress(stored.progress)
        : { done: {}, stars: {} },
    level: isLevel(stored.level) ? stored.level : null,
    scan: stored.scanVersion === SCAN_VERSION ? cleanScan(stored.scan) : {},
  }
}

/** True once the server has the save. */
export async function storeSave(user: string, save: Save): Promise<boolean> {
  if (!client) return false
  const stored: Stored = {
    ...save,
    reset: RESET,
    progressVersion: PROGRESS_VERSION,
    scanVersion: SCAN_VERSION,
  }
  const { error } = await client.from('saves').upsert({ user_id: user, data: stored })
  return !error && (await recordScans(user, save))
}

/** Adds each finished Brain Scan to a list that is never overwritten, so that a retake doesn't
    lose the earlier score. One that is already there is left alone. */
async function recordScans(user: string, { scan }: Save): Promise<boolean> {
  const attempts = (['pre', 'post'] as const).flatMap((kind) => {
    const result = scan[kind]
    if (!result) return []
    const { at, score, total, modules, answers } = result
    return [
      {
        user_id: user,
        kind,
        taken_at: at,
        quiz_version: SCAN_VERSION,
        score,
        total,
        modules,
        answers,
      },
    ]
  })
  if (!client || attempts.length === 0) return true
  const { error } = await client
    .from('scan_attempts')
    .upsert(attempts, { onConflict: 'user_id,kind,taken_at', ignoreDuplicates: true })
  return !error
}
