/* Keeps the signed-in player's save on the server, and keeps players who share a computer
   apart. The browser keeps its own copy too. */

import { useCallback, useEffect, useRef } from 'react'
import { cleanProgress, loadProgress } from '../game/progress'
import { LEVEL_KEY, isLevel, loadLevel, saveLevel } from '../game/difficulty'
import { cleanScan, loadScan } from '../game/scan'
import { deleteAccount, fetchSave, signOutHere, storeSave, type Account } from './account'
import { chooseSave, mergeSaves, type Save } from './merge'

/** The account the browser's copy belongs to. One from before there were accounts has none. */
const OWNER_KEY = 'lumen.owner'
/** Set while the copy has changes the server doesn't. */
const UNSYNCED_KEY = 'lumen.unsynced'
/** Changes that couldn't be sent before another player needed the computer, kept by account. */
const WAITING_KEY = 'lumen.waiting.'
/** Set from the moment somebody signs out until it is done, in case they close the tab first. */
const LEAVING_KEY = 'lumen.leaving'
/** How long signing out waits for the last changes to be sent, in milliseconds. */
const LAST_UPLOAD = 4_000
/** How soon to try again while something hasn't reached the server, in milliseconds. The wait
    doubles each time, up to the longest one. */
const RETRY = 30_000
const RETRY_MAX = 600_000

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function put(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    /* storage unavailable, so there is no local copy to track */
  }
}

const EMPTY: Save = { progress: { done: {}, stars: {} }, level: null, scan: {} }

/** From storage, so that it is right even before the first render has settled. */
const stored = (): Save => ({ progress: loadProgress(), level: loadLevel(), scan: loadScan() })

/** Sets unsent changes aside before the browser's copy is replaced. */
function setAside(): void {
  const owner = read(OWNER_KEY)
  if (owner && read(UNSYNCED_KEY)) put(WAITING_KEY + owner, JSON.stringify(stored()))
}

function waiting(user: string): Save | null {
  try {
    const left = JSON.parse(read(WAITING_KEY + user) ?? 'null') as Save | null
    return (
      left && {
        progress: cleanProgress(left.progress),
        level: isLevel(left.level) ? left.level : null,
        scan: cleanScan(left.scan),
      }
    )
  } catch {
    return null
  }
}

/** `apply` puts a save on screen. */
export function useCloudSave(save: Save, apply: (save: Save) => void) {
  const user = useRef<string | null>(null)
  const latest = useRef(save)
  /** Uploads go one at a time, so an older one can't land last. */
  const queue = useRef(Promise.resolve(true))
  const changes = useRef(0)
  /** Uploads that haven't finished. */
  const sending = useRef(0)
  /** Uploads that failed in a row. */
  const failures = useRef(0)
  /** The last sign-out, which still has to send and clear things after the login page is up. */
  const closing = useRef(Promise.resolve())

  const upload = useCallback(() => {
    const id = user.current
    if (!id) return queue.current
    const change = changes.current
    const data = latest.current
    sending.current++
    queue.current = queue.current.then(async () => {
      // An error here would stop every upload after it.
      const sent = await storeSave(id, data).catch(() => false)
      sending.current--
      failures.current = sent ? 0 : failures.current + 1
      // A late one must not touch the next player's mark.
      if (sent && change === changes.current && read(OWNER_KEY) === id) put(UNSYNCED_KEY, null)
      return sent
    })
    return queue.current
  }, [])

  const { progress, level, scan } = save
  useEffect(() => {
    latest.current = { progress, level, scan }
    if (!user.current) return
    changes.current++
    put(UNSYNCED_KEY, 'true')
    void upload()
  }, [progress, level, scan, upload])

  useEffect(() => {
    const retry = () => {
      if (read(UNSYNCED_KEY) && !sending.current) void upload()
    }
    let timer = 0
    // Random, so that after an outage a whole school doesn't come back in the same second.
    const wait = () => {
      const longest = Math.min(RETRY * 2 ** failures.current, RETRY_MAX)
      timer = window.setTimeout(
        () => {
          retry()
          wait()
        },
        longest * (0.5 + Math.random() / 2),
      )
    }
    wait()
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retry)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retry)
      window.clearTimeout(timer)
    }
  }, [upload])

  const show = useCallback(
    (next: Save) => {
      latest.current = next
      if (next.level) saveLevel(next.level)
      else put(LEVEL_KEY, null)
      apply(next)
    },
    [apply],
  )

  /** Gets this player's save and puts it on screen. */
  const open = useCallback(
    async (account: Account) => {
      const cloud = await fetchSave(account.id)
      const owner = read(OWNER_KEY)
      if (owner !== account.id) setAside()
      const chosen = chooseSave({
        cloud,
        local: stored(),
        owner,
        user: account.id,
        unsynced: read(UNSYNCED_KEY) !== null,
      })
      const left = waiting(account.id)
      const next = left ? mergeSaves(chosen, left) : chosen
      put(WAITING_KEY + account.id, null)
      user.current = account.id
      put(OWNER_KEY, account.id)
      show(next)
      return { save: next, created: cloud === null }
    },
    [show],
  )

  /** Takes an account's save off this computer. */
  const clear = useCallback(() => {
    put(OWNER_KEY, null)
    put(UNSYNCED_KEY, null)
    show(EMPTY)
  }, [show])

  /** Sends the last changes, signs out, and clears the computer for the next player. If they
      couldn't be sent, they stay until this player signs in again. */
  const close = useCallback(() => {
    const run = async () => {
      if (!user.current) return
      put(LEAVING_KEY, 'true')
      const sent = await Promise.race([
        upload(),
        new Promise<boolean>((done) => window.setTimeout(() => done(false), LAST_UPLOAD)),
      ])
      user.current = null
      await signOutHere()
      put(LEAVING_KEY, null)
      if (sent) clear()
    }
    closing.current = run().catch(() => undefined)
  }, [upload, clear])

  /** Deletes the account, and everything this computer keeps for it. Rejects if the server didn't. */
  const remove = useCallback(async () => {
    const id = user.current
    await deleteAccount()
    // From here on nothing may be sent for it.
    user.current = null
    if (id) put(WAITING_KEY + id, null)
    await signOutHere().catch(() => undefined)
    clear()
  }, [clear])

  /** Resolves once the last player is fully signed out. Signing in before that would sign the new
      player out again. */
  const settled = useCallback(() => closing.current, [])

  /** Finishes a sign-out that was cut off when the tab closed. */
  const finishClosing = useCallback(() => {
    if (read(LEAVING_KEY))
      closing.current = signOutHere()
        .catch(() => undefined)
        .then(() => put(LEAVING_KEY, null))
    return closing.current
  }, [])

  return { open, close, remove, settled, finishClosing }
}
