/* Brain Scan: the optional before-and-after quiz.

   Twelve questions, one per big idea in the course. Players can take it once
   before Station 1 and again after the Relay Tower, and the game shows how the
   two compare. It is never required and has no stars attached. The questions
   are different from the ones inside the stations, so it measures what stuck
   rather than what was memorized. */

export interface ScanQuestion {
  id: string
  topic: string
  q: string
  options: string[]
  answer: string
  why: string
}

export const SCAN: ScanQuestion[] = [
  {
    id: 's1',
    topic: 'Spotting AI',
    q: 'Which of these uses AI?',
    options: [
      'A video app that picks the next video based on what you watched',
      'A kitchen timer',
      'A light that turns on when you flip the switch',
      'A vending machine that drops a snack when you press B4',
    ],
    answer: 'A video app that picks the next video based on what you watched',
    why: 'It learned from what you and lots of other people watched, and it guesses what you’ll want next.',
  },
  {
    id: 's2',
    topic: 'How AI learns',
    q: 'What are the three basic steps of how AI learns and decides?',
    options: [
      'Data, patterns, guesses',
      'Code, click, done',
      'Think, feel, decide',
      'Search, copy, paste',
    ],
    answer: 'Data, patterns, guesses',
    why: 'AI looks at lots of examples (the data) and finds what they have in common (the patterns). Then it uses those patterns to guess about something new.',
  },
  {
    id: 's3',
    topic: 'Good data',
    q: 'An AI learned from animal photos where lots of the labels were wrong. What happens?',
    options: [
      'It learns the wrong patterns and makes more mistakes',
      'It notices the wrong labels and fixes them itself',
      'Nothing, because AI ignores labels',
      'It refuses to learn from them',
    ],
    answer: 'It learns the wrong patterns and makes more mistakes',
    why: 'The AI has no way to tell which labels were wrong, so it learns the mistakes along with everything else.',
  },
  {
    id: 's4',
    topic: 'Bias',
    q: 'A sorter only ever saw round red apples. What might it do with a green apple?',
    options: [
      'Say it isn’t an apple',
      'Know it’s an apple right away',
      'Turn the apple red',
      'Ask the apple what it is',
    ],
    answer: 'Say it isn’t an apple',
    why: 'It may think being red is part of being an apple. When examples are missing, an AI picks up shortcuts like that, and that’s called bias.',
  },
  {
    id: 's5',
    topic: 'Confidence',
    q: 'An AI says it’s 95% sure. What does that mean?',
    options: [
      'Its answer fits its patterns well, but it can still be wrong',
      'It’s definitely right',
      'A person checked the answer',
      'It will be wrong 95% of the time',
    ],
    answer: 'Its answer fits its patterns well, but it can still be wrong',
    why: 'The 95% only tells you how well the answer matches what it learned. If what it learned was wrong, it can be very sure and still wrong.',
  },
  {
    id: 's6',
    topic: 'The decision loop',
    q: 'Which step of the loop helps an AI get better over time?',
    options: ['Feedback', 'Input', 'Guessing', 'Waiting'],
    answer: 'Feedback',
    why: 'Feedback tells the AI whether its guess was right, so it can do better next time.',
  },
  {
    id: 's7',
    topic: 'Clear prompts',
    q: 'Which prompt will most likely get a useful answer?',
    options: [
      'List 4 healthy breakfast ideas that take under 5 minutes, for a 12-year-old.',
      'Breakfast.',
      'Tell me some food stuff.',
      'Help me eat better please.',
    ],
    answer: 'List 4 healthy breakfast ideas that take under 5 minutes, for a 12-year-old.',
    why: 'It says how many ideas, how much time and who they’re for. The AI barely has to guess at all.',
  },
  {
    id: 's8',
    topic: 'The PROMPT recipe',
    q: 'In a prompt, “Act as a patient math tutor” is an example of which ingredient?',
    options: ['Role', 'Purpose', 'Output', 'Parameters'],
    answer: 'Role',
    why: 'The role tells the AI who to be. A patient tutor explains things differently than a textbook does.',
  },
  {
    id: 's9',
    topic: 'Checking AI',
    q: 'A chatbot gives you a quote for your essay. What should you do first?',
    options: [
      'Find the quote in a trusted source before using it',
      'Use it. Chatbots don’t make things up',
      'Ask the chatbot if it’s sure',
      'Change a few words and use it',
    ],
    answer: 'Find the quote in a trusted source before using it',
    why: 'Chatbots sometimes invent quotes that sound completely real.',
  },
  {
    id: 's10',
    topic: 'Digital footprint',
    q: 'Which detail in a public post is the riskiest to share?',
    options: [
      'The street you live on',
      'Your favorite movie',
      'A drawing you made',
      'Your favorite color',
    ],
    answer: 'The street you live on',
    why: 'Your street helps a stranger find you. Nobody can find you from your favorite movie.',
  },
  {
    id: 's11',
    topic: 'SAFE',
    q: 'Someone online keeps asking for your photo after you said no. What should you do?',
    options: [
      'Exit the chat and tell a trusted adult',
      'Send a photo of something else',
      'Keep saying no in the same chat',
      'Ask for their photo first',
    ],
    answer: 'Exit the chat and tell a trusted adult',
    why: 'You already said no. When someone keeps pushing after that, leave and tell an adult you trust.',
  },
  {
    id: 's12',
    topic: 'Passwords',
    q: 'Which password is strongest?',
    options: ['Tundra$Pickle7Orbit', 'Buddy2012', 'password123', 'qwerty'],
    answer: 'Tundra$Pickle7Orbit',
    why: 'It’s long and random, with symbols and a number mixed in. The others are on every list of passwords hackers try first.',
  },
]

export interface ScanResult {
  score: number
  total: number
  /** question id → chosen option */
  answers: Record<string, string>
  at: string
}

export interface ScanRecord {
  pre?: ScanResult
  post?: ScanResult
  /** The player chose not to take the first scan. */
  skippedPre?: boolean
}

const KEY = 'lumen.scan'

export function loadScan(): ScanRecord {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as ScanRecord) : {}
  } catch {
    return {}
  }
}

export function saveScan(record: ScanRecord): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(record))
  } catch {
    /* storage unavailable */
  }
}

export function scoreScan(answers: Record<string, string>): ScanResult {
  const score = SCAN.filter((q) => answers[q.id] === q.answer).length
  return { score, total: SCAN.length, answers, at: new Date().toISOString() }
}
