/* Three ways to play the same lessons. The content never changes between
   levels; the pressure does: how many choices you see, how long the clock
   runs, how many lives a Check-In gives you, how many slips a part forgives
   before it costs stars, and how much the game points you toward the answer.

   Tuning notes (measured with a script over every part, December 2026):
   - Text is written at about a 6th-7th grade reading level, so the level
     changes the pressure, not the reading.
   - Timed parts need roughly 145s (Clean the Data) and 110s (Pattern Hunter)
     for a slow reader at 130 words a minute. Rookie gets about 40% extra,
     Expert has to read at about 200 words a minute.
   - Check-Ins are 6-7 rounds. Five lives made them nearly impossible to lose,
     so Rookie has four. Expert's two lives mean two careless taps end it. */

export type Level = 'rookie' | 'pro' | 'expert'

export interface LevelRules {
  id: Level
  name: string
  /** Rough grade it was tuned for. Players can pick any level. */
  grade: string
  blurb: string
  /** Multiplies every surge clock. */
  clock: number
  /** Lives in a Check-In. */
  lives: number
  /** Seconds a right answer adds back to a running clock. */
  bonus: number
  /** Most slips in a part that still earn 3 stars, then 2 stars. */
  starSlips: [number, number]
  /** Most answer buttons shown at once (the right one is always kept). */
  maxOptions: number
  /** Hotspots show how many clues are left. */
  clueCount: boolean
  /** Wrong picks come with a nudge toward the answer. */
  nudges: boolean
}

export const LEVELS: Record<Level, LevelRules> = {
  rookie: {
    id: 'rookie',
    name: 'Rookie',
    grade: 'Grade 6',
    blurb:
      'Three answers to pick from instead of four, extra time on the clock, and four lives in each Check-In. One slip per part is free.',
    clock: 1.4,
    lives: 4,
    bonus: 4,
    starSlips: [1, 3],
    maxOptions: 3,
    clueCount: true,
    nudges: true,
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    grade: 'Grade 7',
    blurb:
      'The game as it was designed. Three lives in each Check-In, and the clock is fair but tight.',
    clock: 1,
    lives: 3,
    bonus: 3,
    starSlips: [0, 2],
    maxOptions: 4,
    clueCount: true,
    nudges: true,
  },
  expert: {
    id: 'expert',
    name: 'Expert',
    grade: 'Grade 8',
    blurb:
      'Every answer choice is on the table and the clock is faster. You get two lives, and nobody tells you how many clues are left.',
    clock: 0.75,
    lives: 2,
    bonus: 2,
    starSlips: [0, 1],
    maxOptions: 99,
    clueCount: false,
    nudges: false,
  },
}

export const LEVEL_ORDER: Level[] = ['rookie', 'pro', 'expert']

const KEY = 'lumen.level'

export function loadLevel(): Level | null {
  try {
    const v = localStorage.getItem(KEY)
    return v === 'rookie' || v === 'pro' || v === 'expert' ? v : null
  } catch {
    return null
  }
}

export function saveLevel(level: Level): void {
  try {
    localStorage.setItem(KEY, level)
  } catch {
    /* storage unavailable */
  }
}

/** Stars for a finished part, given how many slips the player made. */
export function starsFor(slips: number, rules: Pick<LevelRules, 'starSlips'>): number {
  if (slips <= rules.starSlips[0]) return 3
  if (slips <= rules.starSlips[1]) return 2
  return 1
}

/** Trims a list of options down to the level's limit, always keeping the answer. */
export function trimOptions<T>(options: readonly T[], answer: T, max: number): T[] {
  if (options.length <= max) return [...options]
  const others = options.filter((o) => o !== answer)
  // Authors list the most tempting wrong answers first, so they survive.
  return [answer, ...others.slice(0, max - 1)]
}
