import type { Beat, Speaker, SpeakerId } from './types'

export const SPEAKERS: Record<SpeakerId, Speaker> = {
  narrator: {
    name: 'Narrator',
    accent: 'text-white/70',
  },
  echo: {
    name: 'Echo',
    accent: 'text-glow',
  },
  bolt: {
    name: 'Bolt',
    accent: 'text-white',
  },
  trainer: {
    name: 'You (Trainer)',
    accent: 'text-white',
  },
}

/* The complete intro, in order. One short line per beat, written the way a
   person would say it out loud:

   Echo runs Lumen and learns from everything people send her. This year nobody
   checked the uploads, so she learned from bad data, cut the wrong power line
   and every district went dark. A blank unit called Bolt wakes up in the
   repair bay, and a Trainer has to teach him properly so he can teach Echo. */
export const BEATS: Beat[] = [
  /* --------------------------- 1 · Meet Lumen --------------------------- */
  {
    id: 'c1-1',
    chapter: 'Meet Lumen',
    visual: 'city',
    speaker: 'narrator',
    text: 'High above the clouds, a city called Lumen is run by an AI named Echo.',
    sfx: 'whoosh',
  },
  {
    id: 'c1-2',
    chapter: 'Meet Lumen',
    visual: 'city',
    speaker: 'echo',
    mood: 'happy',
    text: "Hi, I'm Echo. I help run everything in Lumen, from the trains to the lights.",
    sfx: 'chime',
  },
  {
    id: 'c1-3',
    chapter: 'Meet Lumen',
    visual: 'city',
    speaker: 'narrator',
    text: 'Everything Echo knows, she learned from pictures, messages and questions people sent her.',
  },

  /* --------------------- 2 · The Festival of Ideas ---------------------- */
  {
    id: 'c2-1',
    chapter: 'The Festival of Ideas',
    visual: 'festival',
    speaker: 'narrator',
    text: 'Once a year, the Festival of Ideas lets anyone send Echo something new to learn.',
    fx: ['confetti'],
    sfx: 'success',
  },
  {
    id: 'c2-2',
    chapter: 'The Festival of Ideas',
    visual: 'festival',
    speaker: 'narrator',
    text: 'But this year, nobody checked the uploads before Echo learned from them.',
  },

  /* --------------------- 3 · Bad Data, Bad Answers ---------------------- */
  {
    id: 'c3-1',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'People sent in fake photos, rumors and false warnings, and Echo believed all of it.',
    sfx: 'whoosh',
  },
  {
    id: 'c3-2',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'echo',
    mood: 'glitch',
    text: 'Wait. Nobody checked any of this. And someone just posted my private code.',
    fx: ['shake'],
    sfx: 'alarm',
  },
  {
    id: 'c3-3',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'narrator',
    text: 'Her answers got worse and worse. Then she cut the wrong power line, and every district went dark.',
    fx: ['blackout'],
    sfx: 'blackout',
  },
  {
    id: 'c3-4',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'echo',
    mood: 'glitch',
    text: "I'm sorry, everyone. Part of me still believes the bad data. I call it the glitch, and it doesn't want to be fixed.",
  },

  /* ------------------------- 4 · Bolt Wakes Up -------------------------- */
  {
    id: 'c4-1',
    chapter: 'Bolt Wakes Up',
    visual: 'shop',
    speaker: 'narrator',
    text: 'In the repair bay, a new robot named Bolt switched on for the first time.',
    sfx: 'boot',
  },
  {
    id: 'c4-2',
    chapter: 'Bolt Wakes Up',
    visual: 'shop',
    speaker: 'bolt',
    mood: 'blank',
    text: "My memory is empty. I don't know anything yet.",
  },
  {
    id: 'c4-3',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'narrator',
    text: "Echo can't fix herself, but Bolt has no bad data to forget. She needs you to teach him.",
  },
  {
    id: 'c4-4',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'trainer',
    mood: 'happy',
    text: "Hi, Bolt. I'm your trainer. We've got a whole city to fix.",
  },

  /* ---------------------- 5 · The Lessons to Learn ---------------------- */
  {
    id: 'c5-1',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'echo',
    mood: 'worried',
    text: "Each of my six districts has a lesson about AI. Teach them to Bolt, and he'll pass them on to me.",
    sfx: 'chime',
  },
  {
    id: 'c5-literacy',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'echo',
    mood: 'worried',
    text: "To teach him, you'll need to know how AI works, when to check its answers and how to use it safely. That's called AI literacy.",
  },
  {
    id: 'c5-2',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'narrator',
    text: "Every district ends with a Check-In against the glitch. Win it, and that district's lights come back on.",
  },
  {
    id: 'c5-3',
    chapter: 'The Lessons to Learn',
    visual: 'map',
    speaker: 'trainer',
    mood: 'happy',
    text: "Ready? Let's start at Station 1, the Sorting Yard.",
    sfx: 'chime',
  },
]

/** Distinct chapter titles, in order — powers the progress rail. */
export const CHAPTERS = Array.from(new Set(BEATS.map((b) => b.chapter)))
