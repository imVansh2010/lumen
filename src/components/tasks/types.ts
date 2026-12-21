import type { LevelRules } from '../../game/difficulty'

/** Every hands-on mechanic takes the same props, so StationPlayer can keep
    one scoring path (stars, lives, the surge clock) for all of them. */
export interface MechanicProps<T> {
  task: T
  solved: boolean
  level: LevelRules
  /** A slip. The message tells the player what went wrong. */
  onMistake: (message: string) => void
  onSolved: () => void
}
