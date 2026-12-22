/* The short reactions that show up every round. Picking one per task (and
   keeping it for that task) keeps a game of over 130 rounds from saying the exact same
   thing every time. */
export const PRAISE = [
  'That’s it.',
  'Yep, got it.',
  'Bolt saved that one.',
  'Nice catch.',
  'Right.',
  'Good. Bolt’s writing that down.',
  'Exactly.',
]
export const BOSS_HIT = [
  'Ow. Lucky guess.',
  'Hey! I liked that one.',
  'The glitch flickers.',
  'Fine. Have that one.',
  'That one stung.',
  'Ugh. Again?',
]
export const MISS = ['Not quite.', 'Nope, look again.', 'Close, but no.', 'Not that one.']
export const BOLT_IDLE = ['Your call.', 'What do you think?', 'I’m watching.', 'Show me.']
export const BOLT_SOLVED = ['Saving that.', 'Got it.', 'Filed away.', 'Ooh, okay.']

/** The same seed always gets the same line. */
export function lineFor(lines: string[], seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return lines[Math.abs(h) % lines.length]
}
