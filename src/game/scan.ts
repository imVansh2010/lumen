/* Brain Scan: the optional before-and-after quiz.

   Sixteen questions, four per course module. Players can take it once before
   Station 1 and again after the Relay Tower, and the game shows how the two
   compare. It is never required and has no stars attached. Questions are short
   and ask one thing. They use examples the stations don't, and wrong options are
   common mix-ups, never jokes. */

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
    q: 'Which of these use AI?',
    options: [
      'A voice assistant that understands what you say',
      'A video app that recommends what to watch next',
      'A camera that recognizes people’s faces',
      'A calculator that adds two numbers',
      'An alarm clock that rings at 7:00',
    ],
    answer: [
      'A voice assistant that understands what you say',
      'A video app that recommends what to watch next',
      'A camera that recognizes people’s faces',
    ],
    why: 'The voice assistant, the video app and the camera learned from many examples. The calculator and the alarm clock follow steps that a person wrote.',
  },
  {
    id: 'q2',
    module: 0,
    kind: 'one',
    q: 'How does an AI learn to recognize birds in photos?',
    options: [
      'It finds patterns in lots of labeled bird photos',
      'It follows a list of bird rules that a programmer wrote',
      'It saves every photo and looks for an exact copy',
      'It understands what birds are, the same way you do',
    ],
    answer: ['It finds patterns in lots of labeled bird photos'],
    why: 'An AI learns patterns, such as beak shapes and feather colors. It uses them to make a guess about a new photo.',
  },
  {
    id: 'q3',
    module: 0,
    kind: 'one',
    q: 'An AI keeps calling cats dogs because many of its cat photos are labeled “dog.” How do you fix it?',
    options: [
      'Correct the labels and train it again',
      'Train it longer with the same photos',
      'Add more photos of different dogs',
      'Give it more time to look at each photo',
    ],
    answer: ['Correct the labels and train it again'],
    why: 'The AI learned from wrong labels. It needs correct ones before more training can help.',
  },
  {
    id: 'q4',
    module: 0,
    kind: 'one',
    q: 'An AI learned to read handwriting from adults only. What will probably happen when kids use it?',
    options: [
      'It will make more mistakes with their handwriting',
      'It will work just as well, because letters are letters',
      'It will work better, because kids write more slowly',
      'It will only read words that it has seen before',
    ],
    answer: ['It will make more mistakes with their handwriting'],
    why: 'Kids’ handwriting was missing from its data. When missing data makes an AI work worse for one group, that’s bias.',
  },
  {
    id: 'q5',
    module: 1,
    kind: 'one',
    q: 'An AI learned from photos of boats, and every boat was on water. Why might it miss a boat in a driveway?',
    options: [
      'It learned that water is part of the pattern',
      'It can only recognize boats it has already seen',
      'Boats look too different when they’re out of the water',
      'It needs to be 100% sure before it gives an answer',
    ],
    answer: ['It learned that water is part of the pattern'],
    why: 'Water was in every photo, so the AI learned that boats and water go together. It needs photos of boats in other places too.',
  },
  {
    id: 'q6',
    module: 1,
    kind: 'one',
    q: 'An AI says it’s 92% sure that a mushroom is safe to eat. What does the 92% mean?',
    options: [
      'The photo is a close match to its safe examples',
      'There’s only an 8% chance that it will make you sick',
      'It has been right about 92 mushrooms out of 100',
      'It checked its answer in a guide written by experts',
    ],
    answer: ['The photo is a close match to its safe examples'],
    why: 'A confidence score shows how well something fits the patterns the AI learned. The AI can be very sure and still be wrong.',
  },
  {
    id: 'q7',
    module: 1,
    ...inOrder([
      'It records the song',
      'It removes the background noise',
      'It scores how well each song it knows matches',
      'It picks the song with the highest score',
      'It checks that the score is high enough',
    ]),
    q: 'An app listens to a song and tells you its name. Put the steps in order.',
    why: 'This is the decision loop: ingest, normalize, score, logic, validate.',
  },
  {
    id: 'q8',
    module: 1,
    kind: 'one',
    q: 'A delivery robot worked well for years. Then the city rebuilt its streets, and now it gets lost. What is this called?',
    options: [
      'Distribution shift: the world changed after training',
      'Overfitting: it memorized its examples',
      'Hallucination: it made up a fact',
      'Training bias: its examples were unfair to one group',
    ],
    answer: ['Distribution shift: the world changed after training'],
    why: 'The robot learned the old streets. When the world no longer matches the training data, the AI needs new training.',
  },
  {
    id: 'q9',
    module: 2,
    kind: 'one',
    q: 'You have a test on the water cycle. Which prompt is the clearest?',
    options: [
      'Give me 5 practice questions about the water cycle, for 7th grade.',
      'Tell me all about the water cycle, and please make it really good.',
      'Help me study for my science test, because I need a good grade.',
      'Water cycle, 7th grade, science test on Friday, not too long.',
    ],
    answer: ['Give me 5 practice questions about the water cycle, for 7th grade.'],
    why: 'It says what you want, how many, the topic and the level. The other prompts leave the AI guessing.',
  },
  {
    id: 'q10',
    module: 2,
    kind: 'one',
    q: '“Act as a soccer coach. Plan a warm-up. Keep it under 10 minutes. Two of us have sore knees.” Which part is the More info?',
    options: [
      'Two of us have sore knees',
      'Act as a soccer coach',
      'Keep it under 10 minutes',
      'Plan a warm-up',
    ],
    answer: ['Two of us have sore knees'],
    why: 'More info is what the AI can’t know about you. The coach is the Role, the 10 minutes are a Parameter and the warm-up is the Purpose.',
  },
  {
    id: 'q11',
    module: 2,
    kind: 'one',
    q: 'An AI wrote a poem for you, but it’s too long. What should you type next?',
    options: [
      '“Make it 8 lines long.”',
      '“That was bad. Try harder.”',
      '“Write the poem again.”',
      '“Are you sure that’s good?”',
    ],
    answer: ['“Make it 8 lines long.”'],
    why: 'Tell the AI exactly what to change. This is the Test & tweak step.',
  },
  {
    id: 'q12',
    module: 2,
    kind: 'one',
    q: 'A chatbot gives you a fact and says it’s from a book. What’s the best way to check it?',
    options: [
      'Find that page in the book and read it',
      'Ask the chatbot if it’s sure',
      'Ask a second chatbot the same question',
      'Search the title to see if the book is real',
    ],
    answer: ['Find that page in the book and read it'],
    why: 'A chatbot can make up a fact and name a real book. Only the book itself shows if the fact is really there.',
  },
  {
    id: 'q13',
    module: 3,
    kind: 'many',
    q: 'Which of these posts give away private information?',
    options: [
      'A photo of you in front of your school’s sign',
      'The time and place of your weekly practice',
      'A video that shows your house number',
      'A review of a movie you liked',
      'A drawing of a dragon',
    ],
    answer: [
      'A photo of you in front of your school’s sign',
      'The time and place of your weekly practice',
      'A video that shows your house number',
    ],
    why: 'The first three help a stranger find you. The movie review and the drawing don’t.',
  },
  {
    id: 'q14',
    module: 3,
    kind: 'one',
    q: 'A message says, “Your game account will be deleted in 10 minutes. Log in here.” What should you do?',
    options: [
      'Open the game yourself and check your account',
      'Open the link to see if the page looks real',
      'Reply and ask them to prove who they are',
      'Log in quickly, then change your password',
    ],
    answer: ['Open the game yourself and check your account'],
    why: 'The link could lead to a fake page that steals your password. Go to the real game or website yourself.',
  },
  {
    id: 'q15',
    module: 3,
    ...inOrder(['Stop and think', 'Ask if it’s too much', 'Fact check', 'Exit and tell']),
    q: 'A stranger online says you won a prize and asks for your address. Put the SAFE steps in order.',
    why: 'The first letters spell SAFE. Stop first, so you have time to think before you share anything.',
  },
  {
    id: 'q16',
    module: 3,
    kind: 'one',
    q: 'Leo was born in 2013 and has a cat named Mochi. Which password is the strongest?',
    options: ['copper-violin-tugboat-58', 'M0ch!_2013', 'LeoLovesMochi!!', 'P@ssw0rd#2013'],
    answer: ['copper-violin-tugboat-58'],
    why: 'It’s long and random, and nothing in it is about Leo. Hackers also try passwords with letters swapped for symbols.',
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
const SCAN_VERSION = 4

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
