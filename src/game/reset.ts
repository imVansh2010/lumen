/* Starts everybody over, once. Saves live in each player's own browser, so the only way to
   reset them all is for the game to do it the next time it opens there.

   To do it again, raise RESET by one. Everything is cleared except the sound setting. */

export const RESET = 1
const KEY = 'lumen.reset'
const KEEP = [KEY, 'lumen.sound']

export function resetOldSaves(): void {
  try {
    if (Number(localStorage.getItem(KEY)) >= RESET) return
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith('lumen.') && !KEEP.includes(key)) localStorage.removeItem(key)
    }
    localStorage.setItem(KEY, String(RESET))
  } catch {
    /* storage unavailable, so there is nothing to reset */
  }
}
