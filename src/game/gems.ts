import type { Gem } from './tasks'

export function describeGem(g: Gem): string {
  return `${g.size} ${g.color} ${g.shape} gem`
}
