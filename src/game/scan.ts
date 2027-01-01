/* Brain Scan: the optional before-and-after quiz.

   Twenty-four questions, six per course module. Players can take it once before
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
      'An email app that moves junk mail to a spam folder',
      'A keyboard that suggests your next word',
      'A shopping site that shows shoes like ones you viewed',
      'A porch light that turns on when something moves',
      'A heater that starts when a room gets below 65 degrees',
    ],
    answer: [
      'An email app that moves junk mail to a spam folder',
      'A keyboard that suggests your next word',
      'A shopping site that shows shoes like ones you viewed',
    ],
    why: 'The spam folder, the keyboard and the shopping site learned from many examples. The light and the heater follow one rule that a person set.',
  },
  {
    id: 'q2',
    module: 0,
    kind: 'one',
    q: 'What does a trained AI do with a photo it has never seen?',
    options: [
      'It makes a guess using patterns from its examples',
      'It finds the saved photo that matches it exactly',
      'It follows rules that a programmer wrote for each thing',
      'It waits for a person to say what the photo shows',
    ],
    answer: ['It makes a guess using patterns from its examples'],
    why: 'An AI learns patterns from its examples. It uses them to guess about new things, so the guess can be wrong.',
  },
  {
    id: 'q3',
    module: 0,
    kind: 'one',
    q: 'An AI keeps calling cats dogs, because many cat photos in its data are labeled “dog.” What is the best fix?',
    options: [
      'Correct the labels and train it again',
      'Train it for longer on the same photos',
      'Add many more photos of different dogs',
      'Delete every photo that it guessed wrong',
    ],
    answer: ['Correct the labels and train it again'],
    why: 'The AI learned from wrong labels. More training on them only teaches the same mistake.',
  },
  {
    id: 'q4',
    module: 0,
    kind: 'one',
    q: 'Every boat photo an AI learned from showed a boat on water. Why might it miss a boat in a driveway?',
    options: [
      'It learned that water is part of being a boat',
      'It can only find boats that it has already seen',
      'Boats change their shape when they leave the water',
      'It won’t answer unless it is 100% sure',
    ],
    answer: ['It learned that water is part of being a boat'],
    why: 'Water was in every photo, so the AI treated it as a clue. It needs photos of boats in other places too.',
  },
  {
    id: 'q5',
    module: 0,
    kind: 'one',
    q: 'A tree-naming app learned only from photos taken in summer. What will help it most in winter?',
    options: [
      'Adding photos of trees from every season',
      'Adding thousands more photos taken in summer',
      'Training again and again on the same photos',
      'Using sharper copies of the summer photos',
    ],
    answer: ['Adding photos of trees from every season'],
    why: 'Bare winter trees were missing from its data. More of the same kind of photo can’t fill that gap.',
  },
  {
    id: 'q6',
    module: 0,
    kind: 'one',
    q: 'Which set of photos would best teach an AI to recognize dogs?',
    options: [
      'Dogs of many sizes and colors, in many places',
      '1,000 clear photos of one very friendly dog',
      '1,000 golden retrievers playing in the same park',
      'Dogs and cats mixed together, with no labels',
    ],
    answer: ['Dogs of many sizes and colors, in many places'],
    why: 'Good data is varied and labeled. If every example looks alike, the AI learns too narrow a pattern.',
  },
  {
    id: 'q7',
    module: 1,
    kind: 'one',
    q: 'An AI says it is 92% sure that a mushroom is safe to eat. What does the 92% tell you?',
    options: [
      'The photo is a close match to its safe examples',
      'There is only an 8% chance that you’ll get sick',
      'It has been right about 92 mushrooms out of 100',
      'It checked its answer in a guide by experts',
    ],
    answer: ['The photo is a close match to its safe examples'],
    why: 'A confidence score shows how well something fits the patterns the AI learned. It can be very sure and still be wrong.',
  },
  {
    id: 'q8',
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
    id: 'q9',
    module: 1,
    kind: 'one',
    q: 'A delivery robot worked well for years. Then the city rebuilt its streets, and now it gets lost. What is this called?',
    options: ['Distribution shift', 'Overfitting', 'Hallucination', 'Training bias'],
    answer: ['Distribution shift'],
    why: 'The world changed after the robot was trained. That is distribution shift, and the robot needs new training.',
  },
  {
    id: 'q10',
    module: 1,
    kind: 'one',
    q: 'Ice cream sales and sunburns go up on the same days. What is true about this pattern?',
    options: [
      'They happen together, but neither causes the other',
      'Eating ice cream makes a sunburn more likely',
      'Getting a sunburn makes people buy more ice cream',
      'An AI can’t use a pattern unless one causes the other',
    ],
    answer: ['They happen together, but neither causes the other'],
    why: 'Sunny weather leads to both. An AI can find that two things go together without knowing why.',
  },
  {
    id: 'q11',
    module: 1,
    kind: 'one',
    q: 'An AI that spots scam messages gives the clue “asks for your password” a high weight. What does that mean?',
    options: [
      'That clue counts a lot when the AI decides',
      'Most of the messages it reads ask for a password',
      'The AI checks that clue first and ignores the rest',
      'The AI is always right about messages with that clue',
    ],
    answer: ['That clue counts a lot when the AI decides'],
    why: 'A weight is how much one clue counts. The AI adds up its clues before it decides.',
  },
  {
    id: 'q12',
    module: 1,
    kind: 'one',
    q: 'A little brother borrows a teen’s music account. Now the app keeps suggesting cartoon songs. Why?',
    options: [
      'It guesses from past plays and can’t tell who listened',
      'It knows the teen secretly likes cartoon songs',
      'It picks songs at random when it isn’t sure',
      'It always suggests the songs that are newest',
    ],
    answer: ['It guesses from past plays and can’t tell who listened'],
    why: 'The app learns from what the account does. It has no way to know that a different person was listening.',
  },
  {
    id: 'q13',
    module: 2,
    kind: 'one',
    q: 'You have a test on the water cycle. Which prompt is the clearest?',
    options: [
      'Give me 5 practice questions on the water cycle for 7th grade.',
      'I have a big test on the water cycle soon and I really need help.',
      'Tell me all about the water cycle in a way that is easy to get.',
      'Be the best science teacher ever and help me with the water cycle.',
    ],
    answer: ['Give me 5 practice questions on the water cycle for 7th grade.'],
    why: 'It says what to make, how many, the topic and the level. The other prompts leave the AI guessing.',
  },
  {
    id: 'q14',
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
    why: 'More info is what the AI can’t know about you. The coach is the Role, the time limit is a Parameter and the warm-up is the Purpose.',
  },
  {
    id: 'q15',
    module: 2,
    kind: 'one',
    q: 'You want to compare three phones by price, battery and camera. Which line should you add to your prompt?',
    options: [
      '“Show it as a table with one row per phone.”',
      '“Act as someone who really loves new phones.”',
      '“Make your answer as long as you possibly can.”',
      '“Tell me which of the three you like the best.”',
    ],
    answer: ['“Show it as a table with one row per phone.”'],
    why: 'This is the Output: what the answer should look like. A table puts the three phones side by side.',
  },
  {
    id: 'q16',
    module: 2,
    kind: 'one',
    q: 'You want to find out if you remember your science notes. Which message helps most?',
    options: [
      '“Quiz me on this, one question at a time.”',
      '“Summarize my notes for me one more time.”',
      '“Do you think I know this well enough now?”',
      '“Tell me which parts of these notes matter.”',
    ],
    answer: ['“Quiz me on this, one question at a time.”'],
    why: 'A quiz makes you pull the answer from memory. The AI can’t tell what you remember unless you answer something.',
  },
  {
    id: 'q17',
    module: 2,
    kind: 'one',
    q: 'You ask a chatbot, “What homework do I have tonight?” It gives you a confident list. What most likely happened?',
    options: [
      'It made up a list that sounds like real homework',
      'It looked up your classes on the school website',
      'It remembered what your teachers told it today',
      'It found the list in your email without asking',
    ],
    answer: ['It made up a list that sounds like real homework'],
    why: 'A chatbot that hasn’t been given your classes can’t know them. It may still answer as if it does.',
  },
  {
    id: 'q18',
    module: 2,
    kind: 'one',
    q: 'A chatbot gives you a fact and says it is from a certain book. What is the best way to check it?',
    options: [
      'Find that part of the book and read it',
      'Ask the same chatbot if it is really sure',
      'Ask a second chatbot the same question',
      'Search the title to see that the book exists',
    ],
    answer: ['Find that part of the book and read it'],
    why: 'A chatbot can make up a fact and name a real book. Only the book itself shows if the fact is in it.',
  },
  {
    id: 'q19',
    module: 3,
    kind: 'many',
    q: 'Which of these posts give a stranger private information about you?',
    options: [
      'A photo of your new library card',
      'A message that your family is away all week',
      'A picture of you in your school’s team shirt',
      'A list of your five favorite movies',
      'A drawing you made of a dragon',
    ],
    answer: [
      'A photo of your new library card',
      'A message that your family is away all week',
      'A picture of you in your school’s team shirt',
    ],
    why: 'The card shows your name and number, the message says your home is empty and the shirt shows your school.',
  },
  {
    id: 'q20',
    module: 3,
    kind: 'one',
    q: 'A fun quiz asks for your first pet’s name and the street you grew up on. Why is that risky?',
    options: [
      'Websites often use those answers to reset passwords',
      'The quiz might give you the wrong result',
      'Pet names and street names are hard to spell',
      'It only matters for people who are adults',
    ],
    answer: ['Websites often use those answers to reset passwords'],
    why: 'Those are common security questions. Someone who knows the answers may be able to get into your accounts.',
  },
  {
    id: 'q21',
    module: 3,
    kind: 'one',
    q: 'Leo was born in 2013 and has a cat named Mochi. Which password is the strongest?',
    options: ['copper-violin-tugboat-58', 'M0ch!_2013!', 'LeoLovesMochi!!', 'P@ssw0rd#2013'],
    answer: ['copper-violin-tugboat-58'],
    why: 'It is long and random, and nothing in it is about Leo. Hackers also try words with letters swapped for symbols.',
  },
  {
    id: 'q22',
    module: 3,
    kind: 'one',
    q: 'A message says, “Your game account will be deleted in 10 minutes. Log in here.” What should you do?',
    options: [
      'Open the game yourself and check your account',
      'Open the link to see whether the page looks real',
      'Reply and ask the sender to prove who they are',
      'Log in fast, then change your password after',
    ],
    answer: ['Open the game yourself and check your account'],
    why: 'The link could lead to a fake page that steals your password. Go to the real game yourself.',
  },
  {
    id: 'q23',
    module: 3,
    ...inOrder(['Stop and think', 'Ask if it’s too much', 'Fact check', 'Exit and tell']),
    q: 'A stranger online says you won a prize and asks for your address. Put the SAFE steps in order.',
    why: 'The first letters spell SAFE. Stop first, so that you have time to think before you share anything.',
  },
  {
    id: 'q24',
    module: 3,
    kind: 'one',
    q: 'AI can now copy a voice. What is the best way for a family to check a strange phone call from a relative?',
    options: [
      'Agree on a secret word that is never posted online',
      'Ask the caller to say the name of the family pet',
      'Listen closely for a voice that sounds like a robot',
      'Check that the screen shows the relative’s name',
    ],
    answer: ['Agree on a secret word that is never posted online'],
    why: 'A copied voice can sound real, and caller names can be faked. Only your family knows a secret word.',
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
export const SCAN_VERSION = 5

function cleanResult(value: unknown): ScanResult | undefined {
  const r = (value ?? {}) as Partial<ScanResult>
  const good =
    Number.isInteger(r.score) &&
    Number.isInteger(r.total) &&
    Array.isArray(r.modules) &&
    r.modules.every(Number.isInteger) &&
    typeof r.answers === 'object' &&
    r.answers !== null &&
    Object.values(r.answers).every(Array.isArray) &&
    typeof r.at === 'string'
  return good ? (r as ScanResult) : undefined
}

/** Leaves out a damaged result, for the same reason as `cleanProgress`. */
export function cleanScan(value: unknown): ScanRecord {
  const { pre, post, skippedPre } = (value ?? {}) as ScanRecord
  return {
    pre: cleanResult(pre),
    post: cleanResult(post),
    skippedPre: skippedPre === true || undefined,
  }
}

export function loadScan(): ScanRecord {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return {}
    const saved = JSON.parse(raw) as { version?: number } | null
    if (saved?.version !== SCAN_VERSION) return {}
    return cleanScan(saved)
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
