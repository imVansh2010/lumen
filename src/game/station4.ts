import type { Section } from './tasks'

/* Station 4 · Word Workshop. Course module 3: talking to AI the right way.

   Part 1 (Vague or Clear?) covers the three things that break a prompt: too
   vague, nothing to do, too much at once. It ends with a prompt on a word
   budget. Part 2 teaches the PROMPT recipe (Purpose, Role, Output, More info,
   Parameters, Test & tweak) in the Rebuild Lab. Part 3 is the Debug Bay: name
   the weak ingredient, fix it, and pick the right "magic phrase." Part 4 is the
   check-in. */

const CULPRITS = ['It’s too vague', 'It never says what to do', 'It asks for too much at once']

export const STATION_4_SECTIONS: Section[] = [
  {
    id: '4-0',
    title: 'Vague or Clear?',
    blurb: 'Long prompts can still be vague, and short ones can be perfectly clear.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Would two different people give you the same kind of answer? Then it’s clear.',
        bins: ['Clear', 'Vague'],
        cards: [
          {
            text: '“Translate ‘good night’ into French.”',
            bin: 0,
            why: 'Five words, and there’s only one thing you could mean.',
          },
          {
            text: '“I really need your help with a super important project about animals, so please do your very best.”',
            bin: 1,
            why: 'That’s a lot of words, and it still doesn’t say what you want.',
          },
          {
            text: '“Give me 3 surprising facts about Saturn for a 6th-grade poster.”',
            bin: 0,
            why: 'How many, about what, and for who. Done.',
          },
          {
            text: '“Make my story better.”',
            bin: 1,
            why: 'Shorter? Scarier? Fewer spelling mistakes? You’d have to explain “better.”',
          },
          {
            text: '“Check 3x + 4 = 19. I got x = 5.”',
            bin: 0,
            why: 'It has the problem, your answer, and what to do with them.',
          },
          {
            text: '“Write a detailed, high-quality and interesting text about history.”',
            bin: 1,
            why: 'All of history? “Detailed” and “interesting” don’t narrow that down much.',
          },
        ],
        why: 'Length turned out to be a bad clue. What counts is how much the AI still has to guess.',
      },
      {
        kind: 'judgeClaim',
        id: 'k1',
        emoji: '🦖',
        claim: 'Dinosaurs, the Cretaceous period, 7th grade, my report.',
        source: 'A prompt that got a strange answer',
        question: 'What broke this prompt?',
        options: CULPRITS,
        answer: CULPRITS[1],
        why: 'It’s got plenty of details, but no verb. List? Explain? Compare? The AI had to pick one for you.',
      },
      {
        kind: 'judgeClaim',
        id: 'k2',
        emoji: '🌍',
        claim:
          'Explain climate change, write my speech, make a quiz, list 10 sources and draw a poster.',
        source: 'Another prompt that went badly',
        question: 'And this one?',
        options: CULPRITS,
        answer: CULPRITS[2],
        why: 'You’d get five rushed jobs. Ask for one at a time, and use each answer to write the next prompt.',
      },
      {
        kind: 'packPrompt',
        id: 'p1',
        goal: 'You want lunch ideas for this week. One friend at your table is allergic to nuts.',
        question: 'Echo only reads 25 words today. What goes in?',
        limit: 25,
        pieces: [
          {
            text: 'Give me five packed lunch ideas',
            need: true,
            note: 'Echo doesn’t know what you’re asking for. Say what you want and how many.',
          },
          {
            text: 'with no nuts.',
            need: true,
            note: 'Echo suggested peanut butter. Your friend can’t be anywhere near that.',
          },
          {
            text: 'Each one should take under 10 minutes to make.',
            need: true,
            note: 'The first idea takes two hours. You never said how much time you have.',
          },
          {
            text: 'I hope you’re having a great day and thank you so much for helping.',
            need: false,
            note: 'It’s kind of you, but it used up 14 words and Echo learned nothing about lunch.',
          },
          {
            text: 'I go to Lincoln Middle School and my locker is number 212.',
            need: false,
            note: 'Echo doesn’t need that to think of a sandwich. Keep your personal info out of prompts.',
          },
          {
            text: 'Make them really, really good.',
            need: false,
            note: '“Good” doesn’t tell Echo anything. Good how?',
          },
        ],
        result:
          '1. Turkey and cheese roll-ups\n2. Hummus wrap with cucumber\n3. Leftover pasta with peas\n4. Bean and cheese quesadilla\n5. Yogurt with berries and oats',
        why: '18 words did the whole job, with room to spare.',
      },
      {
        kind: 'pickBetter',
        id: 'b1',
        emoji: '📚',
        question: 'You have a test on photosynthesis. Which one actually gets you studying?',
        a: 'Quiz me on photosynthesis. Ask one question at a time and tell me what I got wrong.',
        b: 'Write a long and complete explanation of photosynthesis with every detail I should know.',
        answer: 'A',
        why: 'Both prompts are clear. B gives you something to read, though, and A makes you remember it.',
      },
    ],
  },
  {
    id: '4-1',
    title: 'Prompt Rebuild Lab',
    blurb:
      'Learn the PROMPT recipe, then rebuild two prompts piece by piece and see what comes back.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🧩',
        question: 'The recipe spells PROMPT. Tap the pieces in order.',
        steps: [
          'Purpose: what you need and why.',
          'Role: who the AI should act as.',
          'Output: what the answer should look like.',
          'More info: things only you know.',
          'Parameters: length, tone, level and what’s off limits.',
          'Test & tweak: run it, read it, fix what’s off.',
        ],
        why: 'You won’t need all six every time. When an answer comes back wrong, though, one of them is usually missing.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'A finished prompt' },
        question: 'Tap the Role, the More info and the Parameters.',
        body: [
          [
            'Help me get ready for Friday’s history test on ancient Egypt.',
            { text: 'Act as a patient history teacher.', flag: 'Role' },
            'Give me a list of 8 key facts.',
            {
              text: 'We spent most of class on pyramids, and I keep mixing up the pharaohs.',
              flag: 'More info',
            },
            {
              text: 'Keep each fact to one sentence, with words a 6th grader knows.',
              flag: 'Parameters',
            },
          ],
        ],
        cleanNote: 'That’s either the Purpose or the Output.',
        why: '“I keep mixing up the pharaohs” is the most useful line in there. Nobody but you could have told the AI that.',
      },
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You have a volcano quiz on Friday and want to practice.',
        question: 'Pick one piece for each letter, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              { text: 'Help me practice for my volcano quiz on Friday.', good: true, note: '' },
              {
                text: 'Tell me everything there is to know about volcanoes and lava.',
                good: false,
                note: 'You got 11 pages about volcanoes and nothing to practice with.',
              },
              {
                text: 'Answer my volcano quiz questions for me.',
                good: false,
                note: 'It answered them. You still can’t, and the quiz is on Friday.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              {
                text: 'Act as a science tutor who works with middle schoolers.',
                good: true,
                note: '',
              },
              {
                text: 'Act as a volcano scientist who is talking to other scientists.',
                good: false,
                note: 'It knew its stuff. You needed a dictionary for every other word.',
              },
              {
                text: 'Act as a strict professor who never gives hints.',
                good: false,
                note: 'You got one wrong and it moved on without telling you why.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'Give me 5 questions, and put all the answers at the end.',
                good: true,
                note: '',
              },
              {
                text: 'Give me 5 questions, and put each answer right below its question.',
                good: false,
                note: 'You kept seeing the answers before you could think.',
              },
              {
                text: 'Write a full page that explains the main ideas.',
                good: false,
                note: 'Nice page, but you wanted to practice.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'We covered three types of volcanoes and why they erupt.',
                good: true,
                note: '',
              },
              {
                text: 'Volcanoes are mountains that can erupt with lava and ash.',
                good: false,
                note: 'It already knew that. It doesn’t know what your class covered.',
              },
              {
                text: 'My name is Ana Ruiz and I’m in Mr. Bell’s class at Lincoln.',
                good: false,
                note: 'That’s more info, but it’s the kind you keep private. It also didn’t help with volcanoes.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              { text: 'Keep the questions short and at a 7th-grade level.', good: true, note: '' },
              {
                text: 'Make the questions as hard as you possibly can.',
                good: false,
                note: 'Question 1 was about the chemistry of magma. You gave up at question 2.',
              },
              {
                text: 'Use as many words as you need for each question.',
                good: false,
                note: 'Each question was a paragraph long.',
              },
            ],
          },
        ],
        result:
          '1. What are the three main types of volcanoes?\n2. Which type has gentle slopes and runny lava?\n3. What pushes magma up to the surface?\n4. Why do some eruptions explode while others ooze?\n5. Name one famous volcano and its type.\n\nAnswers are at the very bottom.',
        why: 'Putting the answers at the end is a small thing, and it’s the difference between a quiz and a cheat sheet.',
      },
      {
        kind: 'promptLab',
        id: 'l2',
        goal: 'Your little brother turns 8, and you’re making the party invitation.',
        question: 'Build it, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Write an invitation to my brother’s 8th birthday party.',
                good: true,
                note: '',
              },
              {
                text: 'Help me plan a birthday party for my little brother.',
                good: false,
                note: 'It planned the whole party. You still don’t have an invitation.',
              },
              {
                text: 'Write a birthday card for a boy who is turning 8.',
                good: false,
                note: 'You got a sweet birthday card. It doesn’t invite anybody.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              {
                text: 'Act as somebody who plans birthday parties for kids.',
                good: true,
                note: '',
              },
              {
                text: 'Act as a planner of fancy weddings.',
                good: false,
                note: '“We request the honor of your presence.” His friends are 8.',
              },
              {
                text: 'Act as my brother, who is almost 8 and very excited about it.',
                good: false,
                note: 'It told everybody what to buy him, and forgot to say where the party is.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'Put the date, time and place on separate lines.',
                good: true,
                note: '',
              },
              {
                text: 'Write it as a friendly letter with three paragraphs.',
                good: false,
                note: 'The address was in the middle of paragraph two. Three parents called to ask.',
              },
              {
                text: 'Write it as a poem where every line rhymes.',
                good: false,
                note: 'Cute, but it changed the park’s name to make it rhyme.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'It’s on Saturday at 2:00 in Maple Park, with a dinosaur theme.',
                good: true,
                note: '',
              },
              {
                text: 'He loves dinosaurs more than anything else in the world.',
                good: false,
                note: 'Great theme. It had to make up the day and the place, though.',
              },
              {
                text: 'It’s on the weekend, at the park near our house.',
                good: false,
                note: 'Which day? Which park? It guessed, and it guessed wrong.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              {
                text: 'Under 50 words, and easy enough for 8-year-olds to read.',
                good: true,
                note: '',
              },
              {
                text: 'Make sure it’s fun and exciting for everyone.',
                good: false,
                note: 'It went on for 300 fun and exciting words.',
              },
              {
                text: 'Under 50 words, and written in a serious and formal tone.',
                good: false,
                note: 'Right length. It sounds like a letter from the bank.',
              },
            ],
          },
        ],
        result:
          'ROAR! You’re invited to Leo’s Dino Party!\nSaturday\n2:00\nMaple Park\nCome stomp, dig for fossils and eat dino cake.',
        why: 'The AI can’t know the day or the park. If you leave them out, it won’t ask. It’ll just fill something in.',
      },
    ],
  },
  {
    id: '4-2',
    title: 'Debug Bay',
    blurb: 'These prompts came back wrong. Work out which piece was missing and put it in.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🪐',
        wanted: 'Something you can use to memorize the planets.',
        prompt: 'I have a science test. Help me learn the planets. I’m in 6th grade.',
        reply:
          'The solar system formed about 4.6 billion years ago from a cloud of gas and dust. Over time gravity pulled the material together, and the planets slowly settled into their orbits…',
        missing: 'output',
        fixes: [
          'Make it a list, with one fact I should know for each planet.',
          'Explain it like I’m going to have to memorize it all for my test.',
          'Act as an astronomer who has studied every planet.',
          'I have to know the planets by heart by Thursday.',
        ],
        answer: 'Make it a list, with one fact I should know for each planet.',
        why: 'The facts in the answer are fine. They’re just stuck in a paragraph, and paragraphs are hard to memorize.',
      },
      {
        kind: 'debugPrompt',
        id: 'd2',
        emoji: '✍️',
        wanted: 'Honest feedback on the first line of your story.',
        prompt:
          'What do you think of the first line of my mystery story? “It was a dark night.” Answer in two sentences.',
        reply: 'Wow, I love it! You’re a natural writer!',
        missing: 'role',
        fixes: [
          'Act as a writing coach who points out weak spots.',
          'Answer in four sentences instead of two.',
          'It’s the first line of a mystery about a missing cat.',
          'I want this to be the best first line anyone has written.',
        ],
        answer: 'Act as a writing coach who points out weak spots.',
        why: 'AI tends to be nice unless you ask for something else. A coach would’ve mentioned that about a million stories start on a dark night.',
      },
      {
        kind: 'judgeClaim',
        id: 'm1',
        emoji: '🌱',
        claim: 'The AI explains photosynthesis. You read it twice and it still makes no sense.',
        source: 'You, at 9 p.m.',
        question: 'Which follow-up will help the most?',
        options: [
          '“Explain it a different way.”',
          '“Explain it again, please.”',
          '“Add more details to that.”',
          '“Are you sure that’s right?”',
        ],
        answer: '“Explain it a different way.”',
        why: '“Again” gets you pretty much the same words. “A different way” makes it find a new example, like a kitchen or a solar panel.',
      },
      {
        kind: 'debugPrompt',
        id: 'd3',
        emoji: '📖',
        wanted: 'A quick reminder of chapter 5 before class starts in two minutes.',
        prompt:
          'Act as a librarian. Summarize chapter 5 of “Wonder” so I remember it before class.',
        reply: '[900 words, including what happens in chapters 6, 7 and 8]',
        missing: 'parameters',
        fixes: [
          '3 sentences, and stop at the end of chapter 5.',
          'I read it last week, but class starts in two minutes.',
          'Summarize the most important parts of the chapter.',
          'Act as a teacher who’s in a hurry before class.',
        ],
        answer: '3 sentences, and stop at the end of chapter 5.',
        why: 'It didn’t know when to stop, so it spoiled three more chapters. Limits are what Parameters are for.',
      },
      {
        kind: 'debugPrompt',
        id: 'd4',
        emoji: '⚽',
        wanted: 'Soccer practice you can do at home.',
        prompt:
          'Act as a soccer coach. Make me a 5-day training plan in a table, 20 minutes a day.',
        reply:
          'Day 1: Passing drills with four teammates on a full-size field. Day 2: Shooting practice with a goalkeeper…',
        missing: 'more',
        fixes: [
          'I’ll be alone in a small backyard, and I only have one ball.',
          'Give each day its own row, with the time next to it.',
          'Act as a coach who trains players at home.',
          'Keep every day under 15 minutes.',
        ],
        answer: 'I’ll be alone in a small backyard, and I only have one ball.',
        why: 'It’s a good plan for somebody with a team, a field and a goalkeeper. How would it know that’s not you?',
      },
      {
        kind: 'judgeClaim',
        id: 'm2',
        emoji: '🎒',
        claim:
          'You asked how to start a school club. The answer is good, but it’s huge and you feel stuck.',
        source: 'Your club idea',
        question: 'What do you type next?',
        options: [
          '“Give me the next three steps.”',
          '“Tell me more about clubs.”',
          '“Quiz me on this answer.”',
          '“Write it all again, but better.”',
        ],
        answer: '“Give me the next three steps.”',
        why: 'It turns a wall of text into something you can do today. “Quiz me” is a great one too, but save it for studying.',
      },
    ],
  },
  {
    id: '4-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch only speaks in bad prompts. Every one you fix takes a bite out of it.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'judgeClaim',
        id: 'k1',
        emoji: '🎨',
        claim: 'Please make my art project really amazing and cool.',
        source: 'The glitch',
        question: 'What broke this prompt?',
        options: CULPRITS,
        answer: CULPRITS[0],
        why: 'There’s a verb, and it’s only one job. But what’s the project? What does “cool” look like?',
      },
      {
        kind: 'packPrompt',
        id: 'p1',
        goal: 'You want to get your class to recycle at lunch. You need a short speech.',
        question: 'The glitch cut you down to 30 words. Make them count.',
        limit: 30,
        pieces: [
          {
            text: 'Write a one-minute speech',
            need: true,
            note: 'Echo wrote a poster slogan. You never said it was a speech, or how long.',
          },
          {
            text: 'asking my 7th-grade class to recycle at lunch.',
            need: true,
            note: 'The speech was for grown-ups, about recycling factories. Who’s listening, and what should they do?',
          },
          {
            text: 'We have bins, but everyone uses the trash.',
            need: true,
            note: 'The speech asked the school to buy recycling bins. You already have those.',
          },
          {
            text: 'Keep it friendly.',
            need: true,
            note: 'Echo yelled at your classmates for a whole minute. Set the tone.',
          },
          {
            text: 'Recycling means turning old things into new things.',
            need: false,
            note: 'Echo already knows what recycling is. Those words could go to something only you know.',
          },
          {
            text: 'My student ID is 40417.',
            need: false,
            note: 'A speech doesn’t need your student ID. Leave it out.',
          },
          {
            text: 'Do not make any mistakes.',
            need: false,
            note: 'Telling an AI not to make mistakes doesn’t stop it from making them.',
          },
        ],
        result:
          'Quick question: who knew we have recycling bins? They’re by the door, and most days they’re empty while the trash can overflows. It takes two seconds to drop your bottle in the right one. Let’s try it for one week and see if we can fill them.',
        why: 'The bins being there already was the detail that made the speech sound like your school.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🚢',
        wanted: 'Questions for your book club about a Titanic novel.',
        prompt: 'Act as an English teacher. Tell me about the Titanic in 3 short bullet points.',
        reply:
          '• The Titanic was a British passenger ship.\n• It hit an iceberg on April 14, 1912.\n• More than 1,500 people died.',
        missing: 'purpose',
        fixes: [
          'I need questions that my book club can talk about on Tuesday.',
          'Use 5 bullet points, and make each a bit longer.',
          'Act as an author who has written several books about the Titanic.',
          'Our novel is about two sisters on the Titanic.',
        ],
        answer: 'I need questions that my book club can talk about on Tuesday.',
        why: 'The role and the format were fine. It just had no idea what the three bullet points were for.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🔬',
        claim: 'You need facts you can check for a science report.',
        source: 'One line left to add',
        question: 'Which one helps you the most?',
        options: [
          '“Tell me where each of the facts comes from.”',
          '“Only give me facts that are 100% true.”',
          '“Act as the smartest scientist ever.”',
          '“Double-check everything before you give me the answer.”',
        ],
        answer: '“Tell me where each of the facts comes from.”',
        why: 'The AI can’t promise you it’s right. With a source you can go and look, as long as you remember that it might invent the source too.',
      },
      {
        kind: 'pickBetter',
        id: 'b2',
        emoji: '✏️',
        question: 'Your essay is due tomorrow. Which prompt keeps it your essay?',
        a: 'Rewrite my essay so it sounds smarter, but keep all of my own ideas in it.',
        b: 'Point out my essay’s three weakest sentences and ask me a question about each.',
        answer: 'B',
        why: 'A keeps your ideas and replaces all your words. With B you’re still the one writing.',
      },
      {
        kind: 'debugPrompt',
        id: 'd2',
        emoji: '🧪',
        wanted: 'An explanation of photosynthesis you can understand.',
        prompt: 'Act as a science teacher. Explain photosynthesis. We just started plants.',
        reply:
          'Photosynthesis is a process whereby photoautotrophic organisms convert electromagnetic radiation into chemical energy via the light-dependent reactions and the Calvin cycle…',
        missing: 'parameters',
        fixes: [
          'Use simple words that a 7th grader would already know.',
          'We’re visiting a greenhouse on Friday afternoon.',
          'Explain it as a list, with one fact on each line.',
          'Act as a science teacher who loves plants.',
        ],
        answer: 'Use simple words that a 7th grader would already know.',
        why: 'Nobody told it who was reading. How hard the words are is one of the Parameters.',
      },
    ],
  },
]
