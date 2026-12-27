/* Keeps the signed-in player's save on the server, and keeps players who share a computer
   apart. The browser keeps its own copy too. */

import { useCallback, useEffect, useRef } from 'react'
import { loadProgress } from '../game/progress'
import { LEVEL_KEY, loadLevel, saveLevel } from '../game/difficulty'
import { loadScan } from '../game/scan'
import { fetchSave, signOutHere, storeSave, type Account } from './account'
import { chooseSave, mergeSaves, type Save } from './merge'

/** The account the browser's copy belongs to. One from before there were accounts has none. */
const OWNER_KEY = 'lumen.owner'
/** Set while the copy has changes the server doesn't. */
const UNSYNCED_KEY = 'lumen.unsynced'
/** Changes that couldn't be sent before another player needed the computer, kept by account. */
const WAITING_KEY = 'lumen.waiting.'
/** How often to try again while something hasn't reached the server, in milliseconds. */
const RETRY = 30_000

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
    return JSON.parse(read(WAITING_KEY + user) ?? 'null') as Save | null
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

  const upload = useCallback(() => {
    const id = user.current
    if (!id) return queue.current
    const change = changes.current
    const data = latest.current
    queue.current = queue.current.then(async () => {
      const sent = await storeSave(id, data)
      if (sent && change === changes.current) put(UNSYNCED_KEY, null)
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
      if (read(UNSYNCED_KEY)) void upload()
    }
    window.addEventListener('online', retry)
    document.addEventListener('visibilitychange', retry)
    const timer = window.setInterval(retry, RETRY)
    return () => {
      window.removeEventListener('online', retry)
      document.removeEventListener('visibilitychange', retry)
      window.clearInterval(timer)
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
  const close = useCallback(async () => {
    if (!user.current) return
    const sent = await upload()
    user.current = null
    await signOutHere()
    if (sent) clear()
  }, [upload, clear])

  return { open, close }
}
