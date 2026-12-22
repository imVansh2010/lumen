/* The short reactions that show up every round. Picking one per task (and
   keeping it for that task) keeps a game of over 130 rounds from saying the exact same
   thing every time. */
export const PRAISE = [
  'Correct.',
  'That’s right.',
  'Nice work.',
  'Good catch.',
  'Exactly.',
  'You got it.',
]
export const BOSS_HIT = ['Ow!', 'Hey, stop that!', 'Lucky guess.', 'That one hurt.', 'Not again!']
export const MISS = ['Not quite.', 'Try again.', 'That’s not it.']
export const BOLT_IDLE = ['What do you think?', 'Your turn.', 'I’m watching.', 'Show me.']
export const BOLT_SOLVED = ['Got it.', 'Saved.', 'I’ll remember that.', 'Thanks!']

/** The same seed always gets the same line. */
export function lineFor(lines: string[], seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return lines[Math.abs(h) % lines.length]
}
