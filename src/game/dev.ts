/* Testing shortcuts for whoever is building or reviewing the game.

   Add `?dev` to the address once and the tools stay on for that browser tab
   (sessionStorage), so they survive reloads but never show up for a player who
   opens the game normally. `?dev=0` turns them off again. */

const KEY = 'lumen.dev'

export function readDevFlag(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.has('dev')) {
      const on = params.get('dev') !== '0'
      if (on) sessionStorage.setItem(KEY, '1')
      else sessionStorage.removeItem(KEY)
      return on
    }
    return sessionStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

/** Where a dev jump drops you inside a station. */
export interface DevStart {
  section: number
  task: number
  /** `relight` and `done` open the reward screens without playing the part. */
  phase: 'play' | 'relight' | 'done'
}
