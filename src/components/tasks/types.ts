import type { LevelRules } from '../../game/difficulty'

/** Every hands-on mechanic takes the same props, so StationPlayer can keep
    one scoring path (stars, lives, the surge clock) for all of them. */
export interface MechanicProps<T> {
  task: T
  solved: boolean
  /** The player asked for the answer, so the round shows it. `solved` is true as well. */
  revealed: boolean
  level: LevelRules
  /** A slip. The message tells the player what went wrong. */
  onMistake: (message: string) => void
  /** A right step in the middle of a round. Takes the last mistake's message away. */
  onProgress: () => void
  onSolved: () => void
}
