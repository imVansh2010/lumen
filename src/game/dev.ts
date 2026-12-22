/* Testing shortcuts for whoever is building or reviewing the game.

   They are always on when the game runs from `npm run dev`. On the built site
   they stay hidden until you add `?dev` to the address. Either way `?dev=0`
   turns them off, and the choice sticks for that browser tab. */

const KEY = 'lumen.dev'

export function readDevFlag(): boolean {
  try {
    const params = new URLSearchParams(window.location.search)
    if (params.has('dev')) {
      const on = params.get('dev') !== '0'
      sessionStorage.setItem(KEY, on ? '1' : '0')
      return on
    }
    const saved = sessionStorage.getItem(KEY)
    return saved === null ? import.meta.env.DEV : saved === '1'
  } catch {
    return import.meta.env.DEV
  }
}

/** `?login=0` starts at the title instead of the login page. */
export function skipsLogin(): boolean {
  return new URLSearchParams(window.location.search).get('login') === '0'
}

/** Where a dev jump drops you inside a station. */
export interface DevStart {
  section: number
  task: number
  /** `relight` and `done` open the reward screens without playing the part. */
  phase: 'play' | 'relight' | 'done'
}
