/** Fisher-Yates shuffle. Returns a new array and never mutates the input. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items]

  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1))
    const swap = out[i]
    out[i] = out[j]
    out[j] = swap
  }

  return out
}
