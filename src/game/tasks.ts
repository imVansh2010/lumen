/* Task model shared by every station.

   A station is made of parts. Each finished part lights one more bulb in that
   district, so the difficulty climbs a step at a time instead of dropping you
   into one long quiz. */

export interface FixLabelTask {
  kind: 'fixLabel'
  id: string
  emoji: string
  /** A real photo of the sample. Falls back to the emoji when absent. */
  image?: string
  /** The wrong label Echo ended up with. */
  badLabel: string
  question: string
  options: string[]
  answer: string
  why: string
}

export type CrateIndex = 0 | 1 | 2

export interface SortCrateTask {
  kind: 'sortCrate'
  id: string
  emoji: string
  /** A real photo of the sample. Falls back to the emoji when absent. */
  image?: string
  /** What the sloppy label claims — sometimes true, sometimes a lie. */
  label: string
  question: string
  /** Two or three crates; three makes the sorter a real discrimination test. */
  crates: [string, string] | [string, string, string]
  /** Which crate the picture really belongs in. */
  correctCrate: CrateIndex
  why: string
}

export interface CleanSetTask {
  kind: 'cleanSet'
  id: string
  label: string
  options: { emoji: string; name: string }[]
  /** Every example that does NOT belong in this set. */
  oddOnes: number[]
  why: string
}

/** A claim to fact-check (used by Signal Square). */
export interface JudgeClaimTask {
  kind: 'judgeClaim'
  id: string
  emoji: string
  claim: string
  /** Where the claim came from — a good judge checks this first. */
  source: string
  question: string
  options: string[]
  answer: string
  why: string
}

/** A pattern the AI has learned. The player predicts what comes next. */
export interface PredictNextTask {
  kind: 'predictNext'
  id: string
  emoji: string
  /** The examples the pattern was learned from, in order. */
  sequence: string[]
  question: string
  options: string[]
  answer: string
  why: string
}

/** A recipe or loop the player rebuilds by tapping the steps in order. */
export interface OrderStepsTask {
  kind: 'orderSteps'
  id: string
  emoji: string
  question: string
  /** The steps in the right order. The screen shuffles them. */
  steps: string[]
  why: string
}

/** Two prompts for the same job. The player picks the stronger one. */
export interface PickBetterTask {
  kind: 'pickBetter'
  id: string
  emoji: string
  question: string
  a: string
  b: string
  answer: 'A' | 'B'
  why: string
}

export type Task =
  | FixLabelTask
  | SortCrateTask
  | CleanSetTask
  | JudgeClaimTask
  | PredictNextTask
  | OrderStepsTask
  | PickBetterTask

export type Difficulty = 'Warm-up' | 'Tricky' | 'Expert'

export interface Section {
  id: string
  title: string
  blurb: string
  difficulty: Difficulty
  /**
   * Seconds on the clock. Only set for surge parts: the belt is running, and
   * the part has to be finished before the timer hits zero.
   */
  surge?: number
  tasks: Task[]
}

/**
 * Every part is worth three stars, no matter how many tasks it holds.
 * One slip in a part costs a star, two or more costs two. Finishing always
 * earns at least one star.
 */
export const STARS_PER_PART = 3

export function starsForPart(slips: number): number {
  if (slips <= 0) return STARS_PER_PART
  if (slips === 1) return STARS_PER_PART - 1
  return 1
}

export function maxStarsFor(sections: Section[]): number {
  return sections.length * STARS_PER_PART
}

/** Ordering and prompt-choice tasks are all text; a picture frame there was
    just an empty box, so they get no specimen plate at all. */
export function hasTaskArt(task: Task): boolean {
  return task.kind !== 'orderSteps' && task.kind !== 'pickBetter'
}

/** Big prompt shown above the choices. */
export function promptFor(task: Task): string {
  if (task.kind === 'cleanSet') {
    return `Tick every picture that does not belong in “${task.label}”`
  }
  return task.question
}

export function roundFor(task: Task): string {
  switch (task.kind) {
    case 'fixLabel':
      return 'Fix the label'
    case 'sortCrate':
      return 'Check the label, then sort'
    case 'cleanSet':
      return 'Clean up the examples'
    case 'judgeClaim':
      return 'Check the claim'
    case 'predictNext':
      return 'Find the pattern'
    case 'orderSteps':
      return 'Put the steps in order'
    case 'pickBetter':
      return 'Pick the better prompt'
  }
}
