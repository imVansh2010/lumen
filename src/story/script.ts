import type { Beat, Speaker, SpeakerId } from './types'

export const SPEAKERS: Record<SpeakerId, Speaker> = {
  narrator: {
    name: 'Narrator',
    accent: 'text-white/70',
    avatarBg: 'bg-white/10',
    emoji: '▣',
  },
  echo: {
    name: 'Echo',
    accent: 'text-glow',
    avatarBg: 'bg-glow/20',
    emoji: '◉',
  },
  bolt: {
    name: 'Bolt',
    accent: 'text-white',
    avatarBg: 'bg-white/20',
    emoji: '⬢',
  },
  trainer: {
    name: 'You (Trainer)',
    accent: 'text-white',
    avatarBg: 'bg-white/20',
    emoji: '▶',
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
    text: "Hi, I'm Echo. I run pretty much everything in Lumen, from the trains to the hot water in your shower.",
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
    fx: ['shake'],
    sfx: 'whoosh',
  },
  {
    id: 'c3-2',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'Then came a rumor nobody could trace, and a post in all caps telling everyone to panic.',
    fx: ['alert'],
  },
  {
    id: 'c3-3',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'echo',
    mood: 'glitch',
    text: 'Wait. Nobody checked any of this. And someone just posted my private code where anyone can see it.',
    fx: ['shake'],
    sfx: 'alarm',
  },
  {
    id: 'c3-4',
    chapter: 'Bad Data, Bad Answers',
    visual: 'chaos',
    speaker: 'narrator',
    text: 'Echo learned from all of it, even the code that never should have been posted.',
  },
  {
    id: 'c3-5',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'narrator',
    text: 'Then she cut the wrong power line, and every district went dark.',
    fx: ['blackout', 'sparks'],
    sfx: 'blackout',
  },
  {
    id: 'c3-6',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'echo',
    mood: 'worried',
    text: "I can't trust my own answers right now. I'm sorry, everyone. I'm going to need help with this.",
  },
  {
    id: 'c3-7',
    chapter: 'Bad Data, Bad Answers',
    visual: 'blackout',
    speaker: 'echo',
    mood: 'glitch',
    text: "Part of me is still stuck on the bad stuff. I call that part the glitch, and it really doesn't want to be fixed.",
    fx: ['shake'],
  },

  /* --------------------------- 4 · Bolt Wakes Up -------------------------- */
  {
    id: 'c4-1',
    chapter: 'Bolt Wakes Up',
    visual: 'shop',
    speaker: 'narrator',
    text: 'Down on the ground deck, a blank unit switched on for the first time.',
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
    text: 'This is Bolt, a blank unit kept in the repair bay for a day like this.',
  },
  {
    id: 'c4-4',
    chapter: 'Bolt Wakes Up',
    visual: 'meetBolt',
    speaker: 'narrator',
    text: "Echo can't fix herself. She needs you to teach Bolt properly, with examples you've checked.",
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
    text: 'Lumen has six districts, and each one needs a different lesson before its lights come back.',
    sfx: 'chime',
  },
  {
    id: 'c5-2',
    chapter: 'The Lessons to Learn',
    visual: 'plan',
    speaker: 'echo',
    mood: 'worried',
    text: "Teach Bolt what each district needs. He'll pass it on to me.",
    fx: ['sparks'],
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
