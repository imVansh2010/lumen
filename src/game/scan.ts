/* Brain Scan: the optional before-and-after quiz.

   Twenty-four questions, six per course module. Players can take it once before
   Station 1 and again after the Relay Tower, and the game shows how the two
   compare. It is never required and has no stars attached. Questions are short
   and ask one thing. They test the same ideas as the lessons with situations
   that no lesson has, so a good score means more than remembering a round. Wrong
   options are common mix-ups, never jokes. */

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
      'A bird app that names a bird from its song',
      'A video call that writes down what people say',
      'A doorbell camera that can tell a person from a cat',
      'A microwave that beeps when two minutes are up',
      'An elevator that stops at the floor you press',
    ],
    answer: [
      'A bird app that names a bird from its song',
      'A video call that writes down what people say',
      'A doorbell camera that can tell a person from a cat',
    ],
    why: 'The bird app, the video call and the doorbell camera learned from many examples. The microwave and the elevator only do what a button tells them.',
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
    q: 'An AI that reads handwriting keeps reading 7 as 1, because many 7s in its data are labeled “1.” What is the best fix?',
    options: [
      'Correct the labels and train it again',
      'Train it for longer on the same pages',
      'Add many more pages with the number 1',
      'Delete every page that it read wrong',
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
    q: 'Which set of photos would best teach an AI to recognize bicycles?',
    options: [
      'Bikes of many kinds, seen from many sides',
      '1,000 clear photos of one brand new bike',
      '1,000 red racing bikes, all at the same race',
      'Bikes and scooters mixed together, with no labels',
    ],
    answer: ['Bikes of many kinds, seen from many sides'],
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
    q: 'An app guesses how crowded each bus will be. Then schools start an hour later, and its guesses are wrong every morning. What is this called?',
    options: ['Distribution shift', 'Overfitting', 'Hallucination', 'Training bias'],
    answer: ['Distribution shift'],
    why: 'The world changed after the app was trained. That is distribution shift, and the app needs new training.',
  },
  {
    id: 'q10',
    module: 1,
    kind: 'one',
    q: 'In one school, students with bigger shoes are better readers. What is true about this pattern?',
    options: [
      'The two go together, but neither causes the other',
      'Having bigger feet makes it easier to read',
      'Reading a lot makes your feet grow faster',
      'An AI can’t use a pattern unless one causes the other',
    ],
    answer: ['The two go together, but neither causes the other'],
    why: 'Older students have bigger feet and more reading practice. An AI can find that two things go together without knowing why.',
  },
  {
    id: 'q11',
    module: 1,
    kind: 'one',
    q: 'An AI predicts which movies will be hits. It gives the clue “comes out in summer” a high weight. What does that mean?',
    options: [
      'That clue counts a lot when the AI decides',
      'Most of the movies it knows came out in summer',
      'The AI checks that clue first and ignores the rest',
      'Every movie that comes out in summer will be a hit',
    ],
    answer: ['That clue counts a lot when the AI decides'],
    why: 'A weight is how much one clue counts. The AI adds up its clues before it decides.',
  },
  {
    id: 'q12',
    module: 1,
    kind: 'one',
    q: 'You buy your grandpa a fishing rod online. Now the store keeps showing you fishing gear. Why?',
    options: [
      'It guesses from what you buy and can’t tell it was a gift',
      'It knows that you secretly want to go fishing',
      'It shows random things when it isn’t sure',
      'It always shows the things that are newest',
    ],
    answer: ['It guesses from what you buy and can’t tell it was a gift'],
    why: 'The store learns from what the account does. It has no way to know that the rod was for somebody else.',
  },
  {
    id: 'q13',
    module: 2,
    kind: 'one',
    q: 'You are going camping for the first time. Which prompt is the clearest?',
    options: [
      'List 10 things to pack for one night of camping in October.',
      'I’m going camping soon and I really need help with my bag.',
      'Tell me all about camping in a way that is easy to get.',
      'Be the best camping expert ever and help me get ready.',
    ],
    answer: ['List 10 things to pack for one night of camping in October.'],
    why: 'It says what to make, how many, how long the trip is and when. The other prompts leave the AI guessing.',
  },
  {
    id: 'q14',
    module: 2,
    kind: 'one',
    q: '“Act as a tour guide. Plan a day in Chicago. Keep it under $40. My grandma uses a wheelchair.” Which part is the More info?',
    options: [
      'My grandma uses a wheelchair',
      'Act as a tour guide',
      'Keep it under $40',
      'Plan a day in Chicago',
    ],
    answer: ['My grandma uses a wheelchair'],
    why: 'More info is what the AI can’t know about you. The tour guide is the Role, the $40 is a Parameter and the day in Chicago is the Purpose.',
  },
  {
    id: 'q15',
    module: 2,
    kind: 'one',
    q: 'You want to compare three phones by price, battery and camera. What could you tell the AI so the answer is easy to compare?',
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
    q: 'An AI explains when to use a semicolon. You get the rule, but you can’t picture it in a sentence. Which message helps most?',
    options: [
      '“Show me two sentences that use one.”',
      '“Say the whole rule one more time.”',
      '“Tell me who invented the semicolon.”',
      '“Is that really the correct rule?”',
    ],
    answer: ['“Show me two sentences that use one.”'],
    why: 'You already have the rule. Examples show you what it looks like when somebody uses it.',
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
    q: 'A chatbot says your favorite singer used to live in your town. It names a newspaper article as proof. What is the best way to check?',
    options: [
      'Find the article and read it yourself',
      'Ask the chatbot to show you the article',
      'Ask a friend who knows all of her songs',
      'Make sure the newspaper is a real one',
    ],
    answer: ['Find the article and read it yourself'],
    why: 'A chatbot can name a real newspaper and still make up the article, or even write a fake one for you. Look for it yourself.',
  },
  {
    id: 'q19',
    module: 3,
    kind: 'many',
    q: 'Which of these posts give a stranger private information about you?',
    options: [
      'A box you got in the mail, with the label showing',
      'A map of the run you start at your front door',
      'A photo of your class schedule',
      'A review of a book you didn’t like',
      'A picture of the cookies you baked',
    ],
    answer: [
      'A box you got in the mail, with the label showing',
      'A map of the run you start at your front door',
      'A photo of your class schedule',
    ],
    why: 'The label shows your name and address, the map shows where you live and the schedule shows where you are all day.',
  },
  {
    id: 'q20',
    module: 3,
    kind: 'one',
    q: 'A post says, “Your rock star name is your middle name plus the street you grew up on. Share yours!” Why is that risky?',
    options: [
      'Websites use facts like these to check who you are',
      'Somebody else could start using your rock star name',
      'Posts like this one can slow down your phone',
      'It is only risky if a lot of people follow you',
    ],
    answer: ['Websites use facts like these to check who you are'],
    why: 'Those are common security questions. Someone who knows the answers may be able to get into your accounts.',
  },
  {
    id: 'q21',
    module: 3,
    kind: 'one',
    q: 'Which password would take a computer the longest to guess?',
    options: ['violet-anchor-muffin-teapot', 'B@sketb@ll1', 'Summer2026!', 'Xk7!qz'],
    answer: ['violet-anchor-muffin-teapot'],
    why: 'Length helps the most, and four random words make a long password. Computers try common words, dates and swapped symbols early.',
  },
  {
    id: 'q22',
    module: 3,
    kind: 'one',
    q: 'An email from your video app says your payment failed. It has the right logo and a button to fix it. What should you do?',
    options: [
      'Open the app yourself and check the payment there',
      'Press the button, since the logo is correct',
      'Press the button, and leave if the page looks strange',
      'Reply and ask them to check the payment again',
    ],
    answer: ['Open the app yourself and check the payment there'],
    why: 'Anyone can copy a logo, and the button could lead to a fake page. If there is a real problem, the app shows it too.',
  },
  {
    id: 'q23',
    module: 3,
    ...inOrder([
      'Put the phone down and don’t answer yet',
      'Ask yourself if they need your address',
      'Look for the contest on the concert’s own website',
      'Block them and tell an adult you trust',
    ]),
    q: 'A stranger writes, “You won concert tickets! Where do you live?” Put these in the order of the SAFE steps.',
    why: 'Stop and think, Ask if it’s too much, Fact check, Exit and tell. Stopping comes first, so that you have time for the rest.',
  },
  {
    id: 'q24',
    module: 3,
    kind: 'one',
    q: 'AI can now copy a voice. What can a family set up today, so that a fake call can’t trick them later?',
    options: [
      'A secret word that is never posted online',
      'A list of birthdays to ask the caller about',
      'A rule to trust calls that show a name they know',
      'A recording of each voice to compare with the call',
    ],
    answer: ['A secret word that is never posted online'],
    why: 'Birthdays are easy to find, caller names can be faked and a copied voice sounds real. Only your family knows a secret word.',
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
export const SCAN_VERSION = 6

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
