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
  /* -------------------------- 1 · Meet Lumen ------------------------------ */
  {
    id: 'c1-1',
    chapter: 'Meet Lumen',
    visual: 'city',
    speaker: 'narrator',
    text: 'High above the clouds, a city called Lumen runs on one learning system.',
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
    text: "Echo isn't magic. Everything she knows, she learned from pictures, messages and questions people sent her.",
  },

  /* ------------------------ 2 · The Festival of Ideas --------------------- */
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
    speaker: 'echo',
    mood: 'happy',
    text: 'Keep it coming! Every new thing I learn makes me better at my job.',
    sfx: 'upload',
  },
  {
    id: 'c2-3',
    chapter: 'The Festival of Ideas',
    visual: 'festival',
    speaker: 'narrator',
    text: 'But this year, nobody checked the uploads before Echo learned from them.',
  },

  /* --------------------- 3 · Bad Data, Bad Answers ----------------------- */
  {
    id: 'c3-1',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'It started with a fake photo. Someone uploaded it as real, and Echo believed it.',
    sfx: 'whoosh',
  },
  {
    id: 'c3-2',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'Then people uploaded rumors and false warnings, and Echo believed those too.',
  },
  {
    id: 'c3-3',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'echo',
    mood: 'glitch',
    text: 'Wait. Nobody checked any of this. And someone just posted my private code.',
    fx: ['shake'],
    sfx: 'alarm',
  },
  {
    id: 'c3-4',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'Echo learned from all of it, and her answers got worse and worse.',
  },
  {
    id: 'c3-5',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'narrator',
    text: 'Then she cut the wrong power line, and every district went dark.',
    fx: ['blackout'],
    sfx: 'blackout',
  },
  {
    id: 'c3-6',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'echo',
    mood: 'worried',
    text: "I can't trust my own answers right now. I'm sorry, everyone. I need help.",
  },
  {
    id: 'c3-7',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'echo',
    mood: 'glitch',
    text: "Part of me still believes the bad data. I call it the glitch, and it doesn't want to be fixed.",
  },

  /* --------------------------- 4 · Bolt Wakes Up -------------------------- */
  {
    id: 'c4-1',
    chapter: 'Bolt Wakes Up',
    visual: 'shop',
    speaker: 'narrator',
    text: 'In the repair bay, a new robot switched on for the first time.',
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
    text: "This is Bolt. He hasn't learned anything yet, so he has no bad data to forget.",
  },
  {
    id: 'c4-4',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'narrator',
    text: "Echo can't fix herself. She needs you to teach Bolt with good data.",
  },
  {
    id: 'c4-5',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'trainer',
    mood: 'happy',
    text: "Hi, Bolt. I'm your trainer. We've got a whole city to fix.",
  },
  {
    id: 'c4-6',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'bolt',
    mood: 'happy',
    text: 'Great. Where do we start?',
  },

  /* --------------------- 5 · The Lessons to Learn ------------------------- */
  {
    id: 'c5-1',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'narrator',
    text: 'Lumen has six districts, and each one teaches a different lesson about AI.',
    sfx: 'chime',
  },
  {
    id: 'c5-2',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'echo',
    mood: 'worried',
    text: "Teach Bolt each lesson, and he'll pass it on to me.",
  },
  {
    id: 'c5-3',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'narrator',
    text: "Every district ends with a Check-In against the glitch. Win it, and that district's lights come back on.",
  },
  {
    id: 'c5-4',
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
