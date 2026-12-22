/* Brain Scan: the optional before-and-after quiz.

   Sixteen questions, four per course module. Players can take it once before
   Station 1 and again after the Relay Tower, and the game shows how the two
   compare. It is never required and has no stars attached. Every question puts
   an idea from the course into a situation the stations don't use, so it
   measures what stuck instead of what was memorized. Wrong options are common
   mix-ups, never jokes. */

import { shuffle } from './shuffle'

export const SCAN_MODULES = [
  'What AI is and how it learns',
  'How AI thinks and decides',
  'Talking to AI',
  'Staying safe and smart',
] as const

export interface ScanQuestion {
  id: string
  /** Index into SCAN_MODULES. */
  module: number
  /** `one` right option, `many` right options, or put every option in `order`. */
  kind: 'one' | 'many' | 'order'
  q: string
  options: string[]
  /** The right option or options. For `order`, all of them in sequence. */
  answer: string[]
  why: string
}

const inOrder = (steps: string[]) => ({ kind: 'order' as const, options: steps, answer: steps })

export const SCAN: ScanQuestion[] = [
  {
    id: 'q1',
    module: 0,
    kind: 'many',
    q: 'Which of these had to learn from examples to do their job?',
    options: [
      'A keyboard that suggests your next word',
      'A phone that unlocks when it sees your face',
      'A photo app that finds every picture of your dog',
      'A calculator that solves 48 × 17',
      'An alarm that rings at 7:00 on school days',
    ],
    answer: [
      'A keyboard that suggests your next word',
      'A phone that unlocks when it sees your face',
      'A photo app that finds every picture of your dog',
    ],
    why: 'The keyboard, the face unlock and the dog search all learned from lots of examples. A calculator and an alarm just follow rules that somebody typed in.',
  },
  {
    id: 'q2',
    module: 0,
    kind: 'one',
    q: 'An AI learned from 5,000 bird photos. Now it gets a photo of a bird that wasn’t in any of them. How does it decide what the bird is?',
    options: [
      'It compares the photo with patterns it found in the other 5,000',
      'It searches the 5,000 photos until it finds the same one',
      'It follows a list of bird rules that a programmer wrote',
      'It understands what a bird is, the same way you do',
    ],
    answer: ['It compares the photo with patterns it found in the other 5,000'],
    why: 'Training leaves an AI with patterns like beak shapes and feather colors. It checks a new photo against those, so it can make a guess about a bird it has never seen.',
  },
  {
    id: 'q3',
    module: 0,
    kind: 'one',
    q: 'An AI learned from 1,000 pet photos, but 300 of the cats were labeled “dog.” Now it keeps getting cats wrong. What’s the best fix?',
    options: [
      'Correct the labels, then train it again',
      'Train it for longer on the same photos',
      'Add 1,000 more photos of dogs',
      'Tell it to be more careful with cats',
    ],
    answer: ['Correct the labels, then train it again'],
    why: 'The AI learned exactly what the labels told it. More time with the same wrong labels only makes the mistake stronger.',
  },
  {
    id: 'q4',
    module: 0,
    kind: 'one',
    q: 'A school tries an AI that reads handwriting. Every sample it learned from was written by an adult. What will probably go wrong?',
    options: [
      'It will make more mistakes on kids’ handwriting',
      'It will only read words it has already seen',
      'It will be slower with kids’ handwriting but just as accurate',
      'Nothing, because the alphabet is the same for everyone',
    ],
    answer: ['It will make more mistakes on kids’ handwriting'],
    why: 'Kids’ writing was missing from the examples, so the AI has weaker patterns for it. When one group gets worse results because of missing data, that’s bias.',
  },
  {
    id: 'q5',
    module: 1,
    kind: 'one',
    q: 'In every boat photo an AI learned from, the boat was on water. You show it a boat parked in a driveway. What will it most likely do?',
    options: [
      'Miss the boat, because water was part of its pattern',
      'Spot the boat, because the boat itself looks the same',
      'Spot the boat, because it learned to ignore the background',
      'Give no answer, because driveways weren’t in its training',
    ],
    answer: ['Miss the boat, because water was part of its pattern'],
    why: 'Nobody told the AI that the water didn’t matter. It was in every photo, so it became part of what “boat” means to the AI.',
  },
  {
    id: 'q6',
    module: 1,
    kind: 'one',
    q: 'An AI looks at a wild mushroom and says it’s 92% sure the mushroom is safe to eat. What does the 92% tell you?',
    options: [
      'How well the photo fits its patterns for safe mushrooms',
      'That there’s only an 8% chance it would make you sick',
      'That 92 out of 100 experts would agree with it',
      'That it checked its answer against a mushroom guide',
    ],
    answer: ['How well the photo fits its patterns for safe mushrooms'],
    why: 'The number is about its patterns, and those could be wrong. A dangerous mushroom that looks like a safe one could score 92% too.',
  },
  {
    id: 'q7',
    module: 1,
    ...inOrder([
      'The recording of your voice comes in',
      'It takes out the background noise',
      'It scores every song it knows against the recording',
      'It picks the song with the highest score',
      'It checks that the score is high enough to show you',
    ]),
    q: 'You hum a tune, and an app names the song. Put its steps in order.',
    why: 'That’s the decision loop: ingest, normalize, score, logic, validate. If the best score is too low, a good app says it isn’t sure.',
  },
  {
    id: 'q8',
    module: 1,
    kind: 'one',
    q: 'A delivery robot learned its route in summer and did great. In winter it keeps getting stuck. What’s the best name for the problem?',
    options: [
      'Distribution shift: the world changed after its training',
      'Overfitting: it learned the route by heart',
      'Training bias: somebody chose unfair examples',
      'An edge case: one strange thing happened once',
    ],
    answer: ['Distribution shift: the world changed after its training'],
    why: 'Snow isn’t a one-time surprise. The whole city looks different for months, and nothing in the training looked like that.',
  },
  {
    id: 'q9',
    module: 2,
    kind: 'one',
    q: 'You have a test on the water cycle on Friday. Which prompt will help you study the most?',
    options: [
      'Quiz me on the water cycle, 7th-grade level. Ask one question at a time and explain what I miss.',
      'Explain the water cycle in lots of detail and make sure you include everything that’s important.',
      'You are the best science teacher in the world. Tell me about the water cycle for my test.',
      'Write a perfect study guide for my science test. It’s really important that I get an A.',
    ],
    answer: [
      'Quiz me on the water cycle, 7th-grade level. Ask one question at a time and explain what I miss.',
    ],
    why: 'It names the topic, the level and exactly how the AI should help. The others sound serious, but the AI still has to guess what you need.',
  },
  {
    id: 'q10',
    module: 2,
    kind: 'one',
    q: '“Act as a soccer coach. Plan a 10-minute warm-up for my team. We’re 12, and two of us have sore knees.” In the PROMPT recipe, which part is “two of us have sore knees”?',
    options: ['More info', 'Parameters', 'Purpose', 'Output'],
    answer: ['More info'],
    why: 'It’s background the coach needs to know about you. The 10-minute limit is the parameter.',
  },
  {
    id: 'q11',
    module: 2,
    kind: 'one',
    q: 'You ask an AI for a poem about your dog. It’s way too long and very serious. What should you do next?',
    options: [
      'Reply, “Make it 8 lines long and funny”',
      'Reply, “That was bad, try harder”',
      'Send the same prompt again and hope for a better one',
      'Try the same prompt in a different AI app',
    ],
    answer: ['Reply, “Make it 8 lines long and funny”'],
    why: 'That’s the “Test & tweak” step. The AI can only fix the poem if you say what to change.',
  },
  {
    id: 'q12',
    module: 2,
    kind: 'one',
    q: 'A chatbot gives you a surprising fact for a report and names the book it came from. What’s the best way to check it?',
    options: [
      'Find the book and see if it really says that',
      'Ask the chatbot if it’s sure about the book',
      'Ask a second chatbot and see if they agree',
      'Search the title, and trust the fact if the book is real',
    ],
    answer: ['Find the book and see if it really says that'],
    why: 'Chatbots can make up a fact and pin it on a real book. Two chatbots can also share the same mistake, so go to the source.',
  },
  {
    id: 'q13',
    module: 3,
    kind: 'many',
    q: 'Which of these public posts could help a stranger find you in real life?',
    options: [
      'A photo in your team shirt with the school name on it',
      '“Same skate park every Tuesday at 4, come say hi!”',
      'A video of your new bike that shows your house number',
      'Your review of a movie you watched last night',
      'A drawing you made of a dragon',
    ],
    answer: [
      'A photo in your team shirt with the school name on it',
      '“Same skate park every Tuesday at 4, come say hi!”',
      'A video of your new bike that shows your house number',
    ],
    why: 'Those three give away your school, where you’ll be and when, and your address. The movie review and the dragon don’t point to a place.',
  },
  {
    id: 'q14',
    module: 3,
    kind: 'one',
    q: '“Your game account will be deleted in 10 minutes. Log in here to save it.” The link looks almost like the real one. What should you do?',
    options: [
      'Open the game yourself and check your account there',
      'Open the link, but only to see if the page looks real',
      'Reply and ask them to prove they’re from the game',
      'Log in to save it, then change your password right away',
    ],
    answer: ['Open the game yourself and check your account there'],
    why: 'Going there yourself skips the link completely. If the warning were real, you’d see it in the game too.',
  },
  {
    id: 'q15',
    module: 3,
    kind: 'one',
    q: 'Someone you only know from a game asks which school you go to. What does the A in SAFE tell you to do?',
    options: [
      'Ask yourself if that’s too much to share',
      'Ask them which school they go to first',
      'Ask them why they want to know',
      'Answer, but keep it short',
    ],
    answer: ['Ask yourself if that’s too much to share'],
    why: 'The A stands for “Ask if too much.” Your school tells a stranger where you are five days a week, so it is.',
  },
  {
    id: 'q16',
    module: 3,
    kind: 'one',
    q: 'Leo was born in 2013 and posts a lot about his cat, Mochi. Which password is the hardest to guess?',
    options: ['copper-violin-tugboat-58', 'M0ch!_2013', 'LeoLovesMochi!!', 'P@ssw0rd#2013'],
    answer: ['copper-violin-tugboat-58'],
    why: 'It’s long, and nothing in it is about Leo. Swapping letters for symbols doesn’t help much, because password-cracking programs try those swaps too.',
  },
]

/** Options in the order the player sees them. An order question never starts
    out already solved. */
export function scanOptions(q: ScanQuestion): string[] {
  let options = shuffle(q.options)
  while (q.kind === 'order' && isRight(q, options)) options = shuffle(q.options)
  return options
}

/** All or nothing: every right option and no wrong ones. */
export function isRight(q: ScanQuestion, picked: string[] = []): boolean {
  if (picked.length !== q.answer.length) return false
  return q.kind === 'order'
    ? q.answer.every((a, i) => picked[i] === a)
    : q.answer.every((a) => picked.includes(a))
}

export interface ScanResult {
  score: number
  total: number
  /** Right answers in each module, in SCAN_MODULES order. */
  modules: number[]
  /** question id → chosen options */
  answers: Record<string, string[]>
  at: string
}

export interface ScanRecord {
  pre?: ScanResult
  post?: ScanResult
  /** The player chose not to take the first scan. */
  skippedPre?: boolean
}

const KEY = 'lumen.scan'
/** Bump when the questions change, so scores from different quizzes are never
    compared with each other. */
const SCAN_VERSION = 3

export function loadScan(): ScanRecord {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const saved = JSON.parse(raw) as ScanRecord & { version?: number }
    if (saved.version !== SCAN_VERSION) return {}
    return { pre: saved.pre, post: saved.post, skippedPre: saved.skippedPre }
  } catch {
    return {}
  }
}

export function saveScan(record: ScanRecord): void {
  try {
    localStorage.setItem(KEY, JSON.stringify({ version: SCAN_VERSION, ...record }))
  } catch {
    /* storage unavailable */
  }
}

export function scoreScan(answers: Record<string, string[]>): ScanResult {
  const right = SCAN.filter((q) => isRight(q, answers[q.id]))
  return {
    score: right.length,
    total: SCAN.length,
    modules: SCAN_MODULES.map((_, m) => right.filter((q) => q.module === m).length),
    answers,
    at: new Date().toISOString(),
  }
}
