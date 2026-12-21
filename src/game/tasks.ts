/* Task model shared by every station.

   A station is made of parts. Each finished part lights one more bulb in that
   district. The last part of every station is a Check-In: a boss round against
   Echo's glitch, played with lives instead of free retries. */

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
  /** What the sloppy label claims. Sometimes true, sometimes not. */
  label: string
  question: string
  crates: [string, string] | [string, string, string]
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

/** A situation with one best response. */
export interface JudgeClaimTask {
  kind: 'judgeClaim'
  id: string
  emoji: string
  claim: string
  /** Where it came from. Shown as a small tag under the claim. */
  source: string
  question: string
  /** The answer first is fine: the screen shuffles them. */
  options: string[]
  answer: string
  why: string
}

/** A pattern the AI has learned. The player predicts what comes next. */
export interface PredictNextTask {
  kind: 'predictNext'
  id: string
  emoji: string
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

/* ------------------------------ Hands-on kinds ----------------------------- */

/** One piece of a hotspot text. A plain string is a normal, innocent piece;
    an object with `flag` is a clue the player has to find. Both are tappable,
    so the player has to read instead of hunting for the odd-looking bit. */
export type Segment = string | { text: string; flag: string }

/** Find every clue hidden in an email, a post, a chat answer or a diary.
    Optionally finish with a verdict (spam or real, post or edit). */
export interface HotspotTask {
  kind: 'hotspot'
  id: string
  frame: 'email' | 'post' | 'answer' | 'diary' | 'text'
  /** Header lines shown above the body, e.g. sender and subject. */
  header?: { from?: string; subject?: string; avatar?: string; meta?: string }
  question: string
  /** Paragraphs, each a list of segments. */
  body: Segment[][]
  /** The call the player makes once the clues are in. */
  verdict?: { options: string[]; answer: string }
  /** Said when an innocent piece is tapped. */
  cleanNote?: string
  why: string
}

/** Fast two-bin sorting, one card at a time. */
export interface QuickSortTask {
  kind: 'quickSort'
  id: string
  question: string
  bins: [string, string]
  cards: { text: string; emoji?: string; bin: 0 | 1; why: string }[]
  why: string
}

export type GemColor = 'blue' | 'green' | 'purple' | 'red'
export type GemShape = 'round' | 'square' | 'diamond'
export type GemSize = 'big' | 'small'

export interface Gem {
  color: GemColor
  shape: GemShape
  size: GemSize
}

/** Gemstone Sorter: the player picks the training gems, the sorter learns
    whatever every pick has in common, then it gets tested on new gems. */
export interface TrainSorterTask {
  kind: 'trainSorter'
  id: string
  question: string
  /** What the sorter is meant to learn, e.g. color = blue. */
  target: { feature: keyof Gem; value: string; name: string }
  pool: Gem[]
  /** How many training gems the player picks. */
  pick: number
  tests: Gem[]
  why: string
}

export type PromptKey = 'purpose' | 'role' | 'output' | 'more' | 'parameters'

/** Prompt Rebuild Lab: fill each PROMPT slot, then test the prompt. */
export interface PromptLabTask {
  kind: 'promptLab'
  id: string
  /** The situation, in the player's words. */
  goal: string
  question: string
  slots: {
    key: PromptKey
    options: { text: string; good: boolean; /** What goes wrong with a bad pick. */ note: string }[]
  }[]
  /** What the AI sends back when every slot is right. */
  result: string
  why: string
}

/** A prompt that came back wrong. Name the weak PROMPT ingredient, then fix it. */
export interface DebugPromptTask {
  kind: 'debugPrompt'
  id: string
  emoji: string
  prompt: string
  reply: string
  /** What the player actually wanted. */
  wanted: string
  missing: PromptKey
  fixes: string[]
  answer: string
  why: string
}

/** Safe or Not: a chat that plays out one turn at a time. */
export interface ChatTask {
  kind: 'chat'
  id: string
  contact: { name: string; avatar: string; where: string }
  question: string
  turns: {
    them: string[]
    replies: { text: string; good: boolean; result: string }[]
  }[]
  why: string
}

/** Build a password from pieces. It has to be strong and leave out anything
    a stranger could learn from the profile. */
export interface PasswordTask {
  kind: 'password'
  id: string
  question: string
  profile: { name: string; facts: string[] }
  pieces: { text: string; personal?: string; common?: boolean }[]
  /** How many pieces at most. */
  maxPieces: number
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
  | HotspotTask
  | QuickSortTask
  | TrainSorterTask
  | PromptLabTask
  | DebugPromptTask
  | ChatTask
  | PasswordTask

export type Difficulty = 'Warm-up' | 'Tricky' | 'Expert' | 'Check-In'

export interface Section {
  id: string
  title: string
  blurb: string
  difficulty: Difficulty
  /** Seconds on the clock for a timed part. Scaled by the player's level. */
  surge?: number
  /** A Check-In: Echo's glitch fights back. Mistakes cost lives. */
  boss?: boolean
  tasks: Task[]
}

/**
 * Every part is worth three stars, no matter how many tasks it holds.
 * How many slips each star allows depends on the level (see difficulty.ts).
 * Finishing always earns one.
 */
export const STARS_PER_PART = 3

export function maxStarsFor(sections: Section[]): number {
  return sections.length * STARS_PER_PART
}

/** Tasks that bring their own full-size board get no specimen plate. */
export function hasTaskArt(task: Task): boolean {
  return (
    task.kind === 'fixLabel' ||
    task.kind === 'sortCrate' ||
    task.kind === 'cleanSet' ||
    task.kind === 'judgeClaim' ||
    task.kind === 'predictNext'
  )
}

/** Big prompt shown above the choices. */
export function promptFor(task: Task): string {
  switch (task.kind) {
    case 'cleanSet':
      return `Tap everything that doesn't belong in "${task.label}"`
    case 'promptLab':
    case 'hotspot':
    case 'quickSort':
    case 'trainSorter':
    case 'chat':
    case 'password':
      return task.question
    case 'debugPrompt':
      return 'Which part of the prompt let this go wrong?'
    default:
      return task.question
  }
}

export function roundFor(task: Task): string {
  switch (task.kind) {
    case 'fixLabel':
      return 'Fix the label'
    case 'sortCrate':
      return 'Check the tag, then sort'
    case 'cleanSet':
      return 'Clean the data'
    case 'judgeClaim':
      return 'Make the call'
    case 'predictNext':
      return 'Find the pattern'
    case 'orderSteps':
      return 'Put it in order'
    case 'pickBetter':
      return 'Pick the better prompt'
    case 'hotspot':
      return task.frame === 'email'
        ? 'Inspect the email'
        : task.frame === 'post'
          ? 'Inspect the post'
          : task.frame === 'answer'
            ? 'Check the answer'
            : 'Find the clues'
    case 'quickSort':
      return 'Quick sort'
    case 'trainSorter':
      return 'Train the sorter'
    case 'promptLab':
      return 'Build the prompt'
    case 'debugPrompt':
      return 'Debug the prompt'
    case 'chat':
      return 'Safe or not?'
    case 'password':
      return 'Forge a password'
  }
}

/** The PROMPT recipe, as the course teaches it. */
export const PROMPT_RECIPE: {
  key: PromptKey | 'test'
  letter: string
  name: string
  ask: string
}[] = [
  { key: 'purpose', letter: 'P', name: 'Purpose', ask: 'What do you need, and why?' },
  { key: 'role', letter: 'R', name: 'Role', ask: 'Who should the AI act as?' },
  { key: 'output', letter: 'O', name: 'Output', ask: 'What should the answer look like?' },
  { key: 'more', letter: 'M', name: 'More info', ask: 'What does it need to know about you?' },
  {
    key: 'parameters',
    letter: 'P',
    name: 'Parameters',
    ask: 'Limits: length, level, tone, rules.',
  },
  { key: 'test', letter: 'T', name: 'Test & tweak', ask: 'Run it, read it, fix what is off.' },
]

export function recipeName(key: PromptKey): string {
  return PROMPT_RECIPE.find((r) => r.key === key)?.name ?? key
}
