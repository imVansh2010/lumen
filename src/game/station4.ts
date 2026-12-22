import type { Section } from './tasks'

/* Station 4 · Word Workshop. Course module 3: talking to AI the right way.

   Part 1 (Vague or Clear?) covers the three things that break a prompt: too
   vague, nothing to do, too much at once. It ends with a prompt on a word
   budget. Part 2 teaches the PROMPT recipe (Purpose, Role, Output, More info,
   Parameters, Test & tweak) in the Rebuild Lab. Part 3 is the Debug Bay: name
   the weak ingredient, fix it, and pick the right "magic phrase." Part 4 is the
   check-in. */

const CULPRITS = ['It’s too vague', 'It doesn’t say what to do', 'It asks for too much at once']

export const STATION_4_SECTIONS: Section[] = [
  {
    id: '4-0',
    title: 'Vague or Clear?',
    blurb: 'A prompt is what you tell an AI to do. Learn what makes one clear.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'Is this prompt clear or vague? A clear prompt tells the AI exactly what you want.',
        bins: ['Clear', 'Vague'],
        cards: [
          {
            text: '“Translate ‘good night’ into French.”',
            bin: 0,
            why: 'It says what to do, with which words and in which language.',
          },
          {
            text: '“I really need your help with a super important project about animals, so please do your very best.”',
            bin: 1,
            why: 'It’s long, but it never says what you need.',
          },
          {
            text: '“Give me 3 surprising facts about Saturn for a 6th-grade poster.”',
            bin: 0,
            why: 'It says how many facts, the topic and who they’re for.',
          },
          {
            text: '“Make my story better.”',
            bin: 1,
            why: '“Better” could mean shorter, scarier or with fewer mistakes.',
          },
          {
            text: '“Check 3x + 4 = 19. I got x = 5.”',
            bin: 0,
            why: 'It gives the problem, your answer and what to do.',
          },
          {
            text: '“Write a detailed, high-quality and interesting text about history.”',
            bin: 1,
            why: 'It doesn’t say which part of history or what the text is for.',
          },
        ],
        why: 'Long prompts can be vague and short ones can be clear. What matters is that the AI doesn’t have to guess.',
      },
      {
        kind: 'judgeClaim',
        id: 'k1',
        emoji: '🦖',
        claim: 'Dinosaurs, the Cretaceous period, 7th grade, my report.',
        source: 'A prompt',
        question: 'What’s wrong with this prompt?',
        options: CULPRITS,
        answer: CULPRITS[1],
        why: 'It has details, but no task. The AI doesn’t know if you want a list, a summary or something else.',
      },
      {
        kind: 'judgeClaim',
        id: 'k2',
        emoji: '🌍',
        claim:
          'Explain climate change, write my speech, make a quiz, list 10 sources and draw a poster.',
        source: 'A prompt',
        question: 'What’s wrong with this prompt?',
        options: CULPRITS,
        answer: CULPRITS[2],
        why: 'It asks for five different things. You’ll get better answers if you ask for one at a time.',
      },
      {
        kind: 'packPrompt',
        id: 'p1',
        goal: 'You need lunch ideas for this week. A friend at your table is allergic to nuts.',
        question: 'Build a prompt with 25 words or fewer. Use only the pieces that help.',
        limit: 25,
        pieces: [
          {
            text: 'Give me five packed lunch ideas',
            need: true,
            note: 'Echo doesn’t know what you want. Add the task.',
          },
          {
            text: 'with no nuts.',
            need: true,
            note: 'Echo suggested peanut butter. Tell it about the allergy.',
          },
          {
            text: 'Each one should take under 10 minutes to make.',
            need: true,
            note: 'The first idea takes two hours to make. Tell Echo how much time you have.',
          },
          {
            text: 'I hope you’re having a great day and thank you so much for helping.',
            need: false,
            note: 'It’s polite, but it uses 14 words and doesn’t tell Echo anything about lunch.',
          },
          {
            text: 'I go to Lincoln Middle School and my locker is number 212.',
            need: false,
            note: 'Echo doesn’t need this, and it’s private information.',
          },
          {
            text: 'Make them really, really good.',
            need: false,
            note: '“Good” is vague. It doesn’t tell Echo what you want.',
          },
        ],
        result:
          '1. Turkey and cheese roll-ups\n2. Hummus wrap with cucumber\n3. Leftover pasta with peas\n4. Bean and cheese quesadilla\n5. Yogurt with berries and oats',
        why: 'Your prompt has the task, the allergy and the time limit. Echo doesn’t need anything else.',
      },
      {
        kind: 'pickBetter',
        id: 'b1',
        emoji: '📚',
        question: 'You have a test on photosynthesis. Which prompt helps you practice?',
        a: 'Quiz me on photosynthesis. Ask one question at a time and tell me what I got wrong.',
        b: 'Write a long and complete explanation of photosynthesis with every detail I should know.',
        answer: 'A',
        why: 'Both prompts are clear. Prompt A makes you answer questions, and that’s better practice than reading a long explanation.',
      },
    ],
  },
  {
    id: '4-1',
    title: 'Prompt Rebuild Lab',
    blurb: 'Learn the six parts of the PROMPT recipe. Then use them to build two prompts.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🧩',
        question: 'The recipe spells PROMPT. Put the six parts in order.',
        steps: [
          'Purpose: what you need and why.',
          'Role: who the AI should act as.',
          'Output: what the answer should look like.',
          'More info: details the AI doesn’t know.',
          'Parameters: limits such as length, tone and level.',
          'Test & tweak: try it, read the answer and improve it.',
        ],
        why: 'You don’t need all six parts every time. If the answer isn’t what you wanted, check which part is missing.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'A finished prompt' },
        question: 'Find three parts of this prompt: the Role, the More info and the Parameters.',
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
        cleanNote: 'That’s the Purpose or the Output. Look for the other three.',
        why: 'The Role is the teacher. More info is what you covered and what confuses you. The Parameters limit the length and the level.',
      },
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You have a volcano quiz on Friday and want to practice.',
        question: 'Choose the best option for each part, then test your prompt.',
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
                note: 'It answered the questions for you, so you didn’t practice.',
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
                note: 'It used words that only scientists know.',
              },
              {
                text: 'Act as a strict professor who never gives hints.',
                good: false,
                note: 'It didn’t explain what you got wrong.',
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
                note: 'You saw each answer before you could think about the question.',
              },
              {
                text: 'Write a full page that explains the main ideas.',
                good: false,
                note: 'You got a page to read, but no practice questions.',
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
                note: 'The AI already knows that. Tell it what your class covered.',
              },
              {
                text: 'My name is Ana Ruiz and I’m in Mr. Bell’s class at Lincoln.',
                good: false,
                note: 'That’s private information, and it doesn’t help with volcanoes.',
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
                note: 'The questions were for college students.',
              },
              {
                text: 'Use as many words as you need for each question.',
                good: false,
                note: 'Each question was a whole paragraph long.',
              },
            ],
          },
        ],
        result:
          '1. What are the three main types of volcanoes?\n2. Which type has gentle slopes and runny lava?\n3. What pushes magma up to the surface?\n4. Why do some eruptions explode while others ooze?\n5. Name one famous volcano and its type.\n\nAnswers are at the very bottom.',
        why: 'Every part helped. The AI knew what you needed, what your class covered and how hard to make the questions.',
      },
      {
        kind: 'promptLab',
        id: 'l2',
        goal: 'Your little brother is turning 8, and you need a party invitation.',
        question: 'Choose the best option for each part, then test your prompt.',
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
                note: 'It planned the party, but it didn’t write an invitation.',
              },
              {
                text: 'Write a birthday card for a boy who is turning 8.',
                good: false,
                note: 'It wrote a birthday card. That doesn’t invite anyone.',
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
                note: 'It wrote “We request the honor of your presence.” That’s too formal for kids.',
              },
              {
                text: 'Act as my brother, who is almost 8 and very excited about it.',
                good: false,
                note: 'It listed the presents he wants and left out where the party is.',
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
                note: 'The date and place were hidden in the second paragraph.',
              },
              {
                text: 'Write it as a poem where every line rhymes.',
                good: false,
                note: 'It changed the name of the park to make it rhyme.',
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
                note: 'That gives it a theme, but it had to make up the day and the place.',
              },
              {
                text: 'It’s on the weekend, at the park near our house.',
                good: false,
                note: 'It doesn’t say which day or which park, so the AI guessed wrong.',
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
                note: 'It wrote 300 words. You didn’t set a limit.',
              },
              {
                text: 'Under 50 words, and written in a serious and formal tone.',
                good: false,
                note: 'The length is right, but it sounds like a letter from a bank.',
              },
            ],
          },
        ],
        result:
          'ROAR! You’re invited to Leo’s Dino Party!\nSaturday\n2:00\nMaple Park\nCome stomp, dig for fossils and eat dino cake.',
        why: 'The AI doesn’t know the day, the time or the place. If you leave them out, it may make them up.',
      },
    ],
  },
  {
    id: '4-2',
    title: 'Debug Bay',
    blurb: 'These prompts got bad answers. Find the weak part and fix it.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🪐',
        wanted: 'Something that helps you memorize the planets.',
        prompt: 'I have a science test. Help me learn the planets. I’m in 6th grade.',
        reply:
          'The solar system formed about 4.6 billion years ago from a cloud of gas and dust. Over time gravity pulled the material together, and the planets slowly settled into their orbits…',
        missing: 'output',
        fixes: [
          'Make it a list, with one fact to learn for each planet.',
          'Explain it so that I can memorize all of it for my test.',
          'Act as an astronomer who has studied every planet.',
          'I have to know the planets by heart by Thursday.',
        ],
        answer: 'Make it a list, with one fact to learn for each planet.',
        why: 'The prompt never said what the answer should look like. A list is easier to memorize than a long paragraph.',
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
        why: 'AI often gives praise unless you ask for something else. The role of a writing coach tells it to point out problems.',
      },
      {
        kind: 'judgeClaim',
        id: 'm1',
        emoji: '🌱',
        claim: 'The AI explained photosynthesis, but you still don’t understand it.',
        source: 'Your homework',
        question: 'What should you type next?',
        options: [
          '“Explain it a different way.”',
          '“Explain it again, please.”',
          '“Add more details to that.”',
          '“Are you sure that’s right?”',
        ],
        answer: '“Explain it a different way.”',
        why: 'This asks for a new explanation, with new words or a new example. “Explain it again” usually gets almost the same answer.',
      },
      {
        kind: 'debugPrompt',
        id: 'd3',
        emoji: '📖',
        wanted: 'A quick reminder of chapter 5 before class starts.',
        prompt:
          'Act as a librarian. Summarize chapter 5 of “Wonder” so I remember it before class.',
        reply: '[900 words, including what happens in chapters 6, 7 and 8]',
        missing: 'parameters',
        fixes: [
          'Use 3 sentences, and stop at the end of chapter 5.',
          'I read it last week, but class starts in two minutes.',
          'Summarize the most important parts of the chapter.',
          'Act as a teacher who’s in a hurry before class.',
        ],
        answer: 'Use 3 sentences, and stop at the end of chapter 5.',
        why: 'The prompt had no limits, so the answer was too long and gave away later chapters. Limits like these are Parameters.',
      },
      {
        kind: 'debugPrompt',
        id: 'd4',
        emoji: '⚽',
        wanted: 'A soccer plan you can do alone at home.',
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
        why: 'The AI didn’t know that you’re alone, have one ball and practice in a small yard. That belongs in More info.',
      },
      {
        kind: 'judgeClaim',
        id: 'm2',
        emoji: '🎒',
        claim:
          'You asked how to start a school club. The answer is good, but it’s long and you don’t know where to begin.',
        source: 'Your club',
        question: 'What should you type next?',
        options: [
          '“Give me the next three steps.”',
          '“Tell me more about clubs.”',
          '“Quiz me on this answer.”',
          '“Write it all again, but better.”',
        ],
        answer: '“Give me the next three steps.”',
        why: 'This turns a long answer into a few things you can do now. “Quiz me on this” works well when you’re studying.',
      },
    ],
  },
  {
    id: '4-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch is sending Echo bad prompts. Fix them to beat it.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'judgeClaim',
        id: 'k1',
        emoji: '🎨',
        claim: 'Please make my art project really amazing and cool.',
        source: 'The glitch',
        question: 'What’s wrong with this prompt?',
        options: CULPRITS,
        answer: CULPRITS[0],
        why: 'It doesn’t say what the project is. “Amazing” and “cool” can mean anything.',
      },
      {
        kind: 'packPrompt',
        id: 'p1',
        goal: 'You want your class to recycle at lunch, and you need a short speech.',
        question: 'Build a prompt with 30 words or fewer. Use only the pieces that help.',
        limit: 30,
        pieces: [
          {
            text: 'Write a one-minute speech',
            need: true,
            note: 'Echo wrote a slogan. Tell it that you need a speech, and how long.',
          },
          {
            text: 'asking my 7th-grade class to recycle at lunch.',
            need: true,
            note: 'Echo wrote a speech for adults. Tell it who will listen and what you want them to do.',
          },
          {
            text: 'We have bins, but everyone uses the trash.',
            need: true,
            note: 'The speech asked the school to buy bins. Tell Echo that you already have them.',
          },
          {
            text: 'Keep it friendly.',
            need: true,
            note: 'The speech sounded angry. Tell Echo which tone to use.',
          },
          {
            text: 'Recycling means turning old things into new things.',
            need: false,
            note: 'Echo already knows what recycling is.',
          },
          {
            text: 'My student ID is 40417.',
            need: false,
            note: 'Your student ID is private, and the speech doesn’t need it.',
          },
          {
            text: 'Do not make any mistakes.',
            need: false,
            note: 'An AI can still make mistakes when you tell it not to.',
          },
        ],
        result:
          'Quick question: who knew we have recycling bins? They’re by the door, and most days they’re empty while the trash can overflows. It takes two seconds to drop your bottle in the right one. Let’s try it for one week and see if we can fill them.',
        why: 'Your prompt has a task, an audience, a tone and a detail about your school. That’s why the speech fits your class.',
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
        why: 'The AI didn’t know that you wanted discussion questions. The Purpose tells it what the answer is for.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🔬',
        claim: 'You’re writing a science report, and you want to be able to check the facts.',
        source: 'Your report',
        question: 'Which line should you add to your prompt?',
        options: [
          '“Tell me where each fact comes from.”',
          '“Only give me facts that are 100% true.”',
          '“Act as the smartest scientist ever.”',
          '“Double-check everything before you give me the answer.”',
        ],
        answer: '“Tell me where each fact comes from.”',
        why: 'With a source, you can check each fact yourself. Open the source too, because an AI can make one up.',
      },
      {
        kind: 'pickBetter',
        id: 'b2',
        emoji: '✏️',
        question:
          'Your essay is due tomorrow. Which prompt helps you and still leaves the writing to you?',
        a: 'Rewrite my essay so it sounds smarter, but keep all of my own ideas in it.',
        b: 'Point out my essay’s three weakest sentences and ask me a question about each.',
        answer: 'B',
        why: 'With prompt A, the AI writes the essay. With prompt B, you find out what to improve and write it yourself.',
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
        why: 'The prompt didn’t set a reading level, so the AI used difficult words. The reading level is one of the Parameters.',
      },
    ],
  },
]
