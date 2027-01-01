/** The smallest group of the numbers below `count` that passes `test`, for showing a player one right
    answer to a round that has several. Empty if nothing passes. */
export function findGroup(count: number, test: (group: number[]) => boolean): number[] {
  let best: number[] | null = null
  for (let mask = 1; mask < 1 << count; mask++) {
    const group = Array.from({ length: count }, (_, i) => i).filter((i) => mask & (1 << i))
    if ((!best || group.length < best.length) && test(group)) best = group
  }
  return best ?? []
}
