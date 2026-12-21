import type { Section } from './tasks'

/* Station 4 · Word Workshop. Course module 3: talking to AI the right way.

   Part 1 (Vague or Clear?) trains the eye for a specific prompt. Part 2 teaches
   the PROMPT recipe (Purpose, Role, Output, More info, Parameters, Test &
   tweak) and has the player build prompts in the Rebuild Lab. Part 3 is the
   Debug Bay: name the weak ingredient, fix it, and learn which "magic
   phrases" really help. Part 4 is the check-in. */

export const STATION_4_SECTIONS: Section[] = [
  {
    id: '4-0',
    title: 'Vague or Clear?',
    blurb:
      'Sort prompts into vague and clear, then pick the better of two prompts for the same homework job.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Vague or clear? Sort them fast.',
        bins: ['Clear', 'Vague'],
        cards: [
          {
            text: '“Write about dogs.”',
            bin: 1,
            why: 'About what? How long? For who? The AI has to guess all of it.',
          },
          {
            text: '“List 5 dog breeds that are good with small kids, with one sentence on each.”',
            bin: 0,
            why: 'You know exactly what you’ll get back: five breeds, one sentence each.',
          },
          {
            text: '“Help me with math.”',
            bin: 1,
            why: 'Which math? Explaining, checking, or practice?',
          },
          {
            text: '“Check my answer to 3x + 4 = 19 and show each step.”',
            bin: 0,
            why: 'It gives the exact problem and says what to do with it.',
          },
          { text: '“Make it better.”', bin: 1, why: 'Better how? Shorter? Funnier? More formal?' },
          {
            text: '“Make my paragraph shorter and friendlier, but keep every fact.”',
            bin: 0,
            why: 'It says what “better” means.',
          },
          {
            text: '“Tell me stuff about space.”',
            bin: 1,
            why: '“Stuff” could mean anything.',
          },
          {
            text: '“Give me 3 surprising facts about Saturn for a 6th-grade poster.”',
            bin: 0,
            why: 'It names the planet and how many facts, and says the poster is for 6th graders.',
          },
        ],
        why: 'The clear ones answer the AI’s questions before it has to guess.',
      },
      {
        kind: 'pickBetter',
        id: 'b1',
        emoji: '🥪',
        question: 'Which prompt gives the AI a real target?',
        a: 'Tell me about lunch.',
        b: 'Give me three packed-lunch ideas with no nuts that take 10 minutes to make.',
        answer: 'B',
        why: 'B says how many ideas, what to avoid and how much time you have. A could get you a history of the sandwich.',
      },
      {
        kind: 'pickBetter',
        id: 'b2',
        emoji: '📚',
        question: 'Which prompt makes studying easier to start?',
        a: 'Quiz me on photosynthesis with five multiple-choice questions and explain each answer.',
        b: 'Help me study.',
        answer: 'A',
        why: '“Help me study” doesn’t even say what subject. A gives the topic and says what kind of questions you want.',
      },
      {
        kind: 'pickBetter',
        id: 'b3',
        emoji: '🌋',
        question: 'Which prompt gets you a poster you could print and hang up?',
        a: 'Make a poster about volcanoes.',
        b: 'Plan a one-page poster for 6th graders with three volcano facts, one labeled diagram and a bold title.',
        answer: 'B',
        why: 'B says who it’s for and what goes on it. A could come back as anything from a haiku to a ten-page report.',
      },
      {
        kind: 'pickBetter',
        id: 'b4',
        emoji: '🤖',
        question: 'Which prompt is more likely to get a story you’ll enjoy?',
        a: 'Write a 300-word story for 7th graders about a robot who is scared of the dark, with a funny ending.',
        b: 'Write a story about a robot.',
        answer: 'A',
        why: 'A tells the AI how long, who’s reading and how it should end. With B, you get whatever robot story it feels like writing.',
      },
    ],
  },
  {
    id: '4-1',
    title: 'Prompt Rebuild Lab',
    blurb: 'Learn the PROMPT recipe, then rebuild prompts one letter at a time and test them.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🧩',
        question: 'Spell out the PROMPT recipe. Tap the ingredients in order.',
        steps: [
          'P · Purpose: what you need and why.',
          'R · Role: who the AI should act as.',
          'O · Output: what the answer should look like.',
          'M · More info: details only you know.',
          'P · Parameters: limits like length, level and tone.',
          'T · Test & tweak: run it, read it, fix what’s off.',
        ],
        why: 'Each letter covers something the AI would otherwise have to guess about.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'A finished prompt' },
        question: 'Tap the Role and the Parameters in this prompt.',
        body: [
          [
            'I need help getting ready for my history test on ancient Egypt.',
            { text: 'Act as a friendly history teacher.', flag: 'Role' },
            'Give me a list of 8 key facts.',
            'We spent most of class on pyramids and the Nile.',
            {
              text: 'Keep each fact to one sentence and use words a 6th grader knows.',
              flag: 'Parameters',
            },
          ],
        ],
        cleanNote:
          'That’s a different ingredient. Which line says who the AI should be, and which sets limits?',
        why: 'Role: “Act as a friendly history teacher.” Parameters: one sentence each, 6th-grade words. The other lines are the purpose, the output and more info.',
      },
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You have a volcano quiz on Friday and want to practice.',
        question: 'Build the prompt. Pick one piece for each letter, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              { text: 'Help me practice for my volcano quiz on Friday.', good: true, note: '' },
              {
                text: 'Volcanoes.',
                good: false,
                note: 'The AI didn’t know what you needed, so it wrote a general essay.',
              },
              {
                text: 'Do my volcano homework.',
                good: false,
                note: 'That asks the AI to do your work, and you still won’t be ready for the quiz.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              { text: 'Act as a patient science tutor.', good: true, note: '' },
              {
                text: 'Act as a famous movie star.',
                good: false,
                note: 'The answer was full of jokes and red-carpet stories, with very little science.',
              },
              {
                text: 'Act as a volcano.',
                good: false,
                note: 'It wrote a dramatic poem from the volcano’s point of view. Fun, but no help on Friday.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'Give me 5 practice questions with the answers at the end.',
                good: true,
                note: '',
              },
              {
                text: 'Give me something.',
                good: false,
                note: 'It sent one long paragraph. You can’t quiz yourself with that.',
              },
              {
                text: 'Write it as a song.',
                good: false,
                note: 'Catchy, but you can’t check your answers against a song.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'I’m in 7th grade. We covered the three types of volcanoes and how they erupt.',
                good: true,
                note: '',
              },
              {
                text: 'Volcanoes are really hot.',
                good: false,
                note: 'The AI already knows that. Tell it something only you know, like what your class covered.',
              },
              {
                text: 'My favorite food is pizza.',
                good: false,
                note: 'True, maybe, but it doesn’t help the AI pick the right questions.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              { text: 'Keep the questions short and at a 7th-grade level.', good: true, note: '' },
              {
                text: 'Make it as long as possible.',
                good: false,
                note: 'It wrote 40 questions. You won’t finish them by Friday.',
              },
              {
                text: 'Use the hardest words you know.',
                good: false,
                note: 'It came back written like a college textbook.',
              },
            ],
          },
        ],
        result:
          'Here are 5 practice questions:\n1. What are the three main types of volcanoes?\n2. Which type has gentle slopes and runny lava?\n3. What pushes magma up to the surface?\n4. Why do some eruptions explode while others ooze?\n5. Name one famous volcano and its type.\n\nAnswers are at the bottom so you can check yourself.',
        why: 'Each piece you picked was one less thing for the AI to guess. Running it and checking the result was the T, test & tweak.',
      },
      {
        kind: 'promptLab',
        id: 'l2',
        goal: 'Your little brother is turning 8 and you’re making his party invitation.',
        question: 'Build the prompt, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Write an invitation for my brother’s 8th birthday party.',
                good: true,
                note: '',
              },
              {
                text: 'Birthdays.',
                good: false,
                note: 'It wrote a fact sheet about the history of birthdays.',
              },
              {
                text: 'Write something.',
                good: false,
                note: 'Something about what? It wrote a poem about the ocean.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              { text: 'Act as a fun party planner.', good: true, note: '' },
              {
                text: 'Act as a strict lawyer.',
                good: false,
                note: 'The invitation read like a contract, with rules and fine print.',
              },
              {
                text: 'Act as a news reporter.',
                good: false,
                note: 'It came out as a breaking news story: “LOCAL BOY TURNS EIGHT.”',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'Make it a short invitation with the date, time and place on separate lines.',
                good: true,
                note: '',
              },
              {
                text: 'Write a 3-page story.',
                good: false,
                note: 'Nobody reads a 3-page invitation, and the address was on page 3.',
              },
              {
                text: 'Make a list of 50 party ideas.',
                good: false,
                note: 'Useful for planning, but it isn’t an invitation.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'The party is Saturday at 2:00 at Maple Park. The theme is dinosaurs.',
                good: true,
                note: '',
              },
              {
                text: 'My brother can be annoying.',
                good: false,
                note: 'The AI added a joke about annoying brothers, and still had no date or place.',
              },
              {
                text: 'Parties are fun.',
                good: false,
                note: 'Without the real details, the AI made up a date and place.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              {
                text: 'Keep it under 60 words, upbeat, and easy for 8-year-olds to read.',
                good: true,
                note: '',
              },
              {
                text: 'Use as many big words as you can.',
                good: false,
                note: '“You are cordially summoned to a prehistoric jubilee.” The kids were lost.',
              },
              { text: 'No limits.', good: false, note: 'It rambled on for 400 words.' },
            ],
          },
        ],
        result:
          'ROAR! You’re invited to Leo’s Dino Party!\nSaturday at 2:00\nMaple Park, by the big slide\nCome stomp, dig for fossils and eat dino cake.\nWe hope you can make it!',
        why: 'Only you knew the date, the park and the dinosaurs. Leave that out and the AI makes something up.',
      },
    ],
  },
  {
    id: '4-2',
    title: 'Debug Bay',
    blurb: 'These prompts came back wrong. Find the weak letter and fix it.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🪐',
        wanted: 'A list of the planets you can memorize, with one fact for each.',
        prompt: 'Help me learn the planets for my science test.',
        reply:
          'The solar system formed about 4.6 billion years ago from a cloud of gas and dust. Over time, gravity pulled material together, and the planets slowly formed in their orbits, each with its own history and makeup, starting with Mercury, which…',
        missing: 'output',
        fixes: [
          'Give it to me as a list: each planet with one fact.',
          'Please try harder this time.',
          'Act as an astronaut.',
          'Make it more interesting.',
        ],
        answer: 'Give it to me as a list: each planet with one fact.',
        why: 'You got a paragraph that starts 4.6 billion years ago. Ask for a list with one fact per planet and you’d have something you could actually memorize.',
      },
      {
        kind: 'debugPrompt',
        id: 'd2',
        emoji: '✍️',
        wanted: 'Honest, useful feedback on the opening line of your story.',
        prompt: 'What do you think of my story’s first line: “It was a dark night.”',
        reply: 'Wow, I love it! That’s a great first line. You’re a natural writer!',
        missing: 'role',
        fixes: [
          'Act as a writing coach who gives honest, kind feedback.',
          'Answer in exactly one word.',
          'Make it longer.',
          'You are the best AI in the world.',
        ],
        answer: 'Act as a writing coach who gives honest, kind feedback.',
        why: 'It just tried to make you feel good. Tell it to act as a writing coach and it’ll mention that “It was a dark night” has opened about a million stories.',
      },
      {
        kind: 'debugPrompt',
        id: 'd3',
        emoji: '📖',
        wanted: 'A quick 3-sentence summary of chapter 5 to read before class.',
        prompt: 'Summarize chapter 5 of the book Wonder.',
        reply:
          'Chapter 5 opens as Auggie… [this goes on for 900 words, covering every scene, every line of dialogue and what happens in the next three chapters]',
        missing: 'parameters',
        fixes: [
          'Keep it to 3 sentences and don’t go past chapter 5.',
          'Act as a librarian.',
          'Summarize it better.',
          'This is really important!',
        ],
        answer: 'Keep it to 3 sentences and don’t go past chapter 5.',
        why: 'Nothing told it when to stop, so it wrote 900 words and spoiled the next three chapters. “Three sentences” was all it needed.',
      },
      {
        kind: 'debugPrompt',
        id: 'd4',
        emoji: '⚽',
        wanted: 'A plan to get ready for soccer tryouts, using just your backyard and a ball.',
        prompt: 'Make me a workout plan.',
        reply:
          'Day 1: Barbell squats, 5 sets of 5. Bench press, 4 sets of 8. Finish with 30 minutes on the rowing machine…',
        missing: 'more',
        fixes: [
          'I’m 12, I have soccer tryouts next month, and I only have a backyard and a ball.',
          'Make it a table.',
          'Act as a strict drill sergeant.',
          'Make it shorter.',
        ],
        answer: 'I’m 12, I have soccer tryouts next month, and I only have a backyard and a ball.',
        why: 'It had no idea you’re 12 with a backyard and a ball, so it planned barbell squats for a gym you don’t have.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Some phrases really do help a prompt. Others are just noise. Sort them.',
        bins: ['Helps', 'Does nothing'],
        cards: [
          {
            text: '“Explain it step by step.”',
            bin: 0,
            why: 'You get the reasoning, so it’s easier to follow and to spot mistakes.',
          },
          {
            text: '“You are the smartest AI ever.”',
            bin: 1,
            why: 'Flattery doesn’t give it any information to work with.',
          },
          {
            text: '“Give me an example.”',
            bin: 0,
            why: 'Examples make ideas easier to understand.',
          },
          {
            text: '“PLEASE PLEASE PLEASE”',
            bin: 1,
            why: 'Being polite is nice, but begging doesn’t change the answer.',
          },
          {
            text: '“If you’re not sure about something, say so.”',
            bin: 0,
            why: 'It gets the AI to flag the parts you should double-check.',
          },
          {
            text: '“Don’t make any mistakes.”',
            bin: 1,
            why: 'Telling it not to make mistakes doesn’t make it more accurate. You still have to check.',
          },
          {
            text: '“Ask me questions before you start.”',
            bin: 0,
            why: 'The AI asks for details instead of guessing them.',
          },
        ],
        why: 'The phrases that help give the AI something to do. Compliments and begging don’t change the answer at all.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🛠️',
        question:
          'Your first answer was too long and too hard. Put the test & tweak steps in order.',
        steps: [
          'Read the answer and compare it with what you wanted.',
          'Name what’s off: “This is too long and too hard.”',
          'Fix that ingredient: “Keep it to 3 sentences for a 6th grader.”',
          'Run it again and check the new answer.',
        ],
        why: 'If you just say “try again,” you usually get the same answer back. Say what was wrong and fix that part.',
      },
    ],
  },
  {
    id: '4-3',
    title: 'Beat the Glitch',
    blurb:
      'The glitch only speaks in vague prompts. Every one you fix takes a bite out of its health bar.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You want to convince your class to recycle in the cafeteria.',
        question: 'Build the prompt, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Help me write a short speech asking my class to recycle at lunch.',
                good: true,
                note: '',
              },
              {
                text: 'Recycling.',
                good: false,
                note: 'It sent you the history of recycling, starting in 1690.',
              },
              {
                text: 'Write my speech and I’ll read it.',
                good: false,
                note: 'It wrote something that doesn’t sound like you, and you didn’t learn anything.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              { text: 'Act as a student council speech coach.', good: true, note: '' },
              {
                text: 'Act as a pirate.',
                good: false,
                note: '“Arr, recycle yer bottles, mateys!” Fun, but not convincing.',
              },
              {
                text: 'Act as a scientist writing a research paper.',
                good: false,
                note: 'It came out full of charts and words nobody in your class would use.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'Give me a 1-minute speech with a strong opening and one clear ask.',
                good: true,
                note: '',
              },
              {
                text: 'Give me a 20-page report.',
                good: false,
                note: 'Way too long to read in front of the class.',
              },
              {
                text: 'Just give me a slogan.',
                good: false,
                note: 'A slogan is good, but you needed a speech.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'Our cafeteria has recycling bins but most people throw everything in the trash.',
                good: true,
                note: '',
              },
              {
                text: 'I like the color green.',
                good: false,
                note: 'It doesn’t help the AI understand the problem.',
              },
              {
                text: 'Speeches are hard.',
                good: false,
                note: 'True, but the AI still doesn’t know what’s going on at your school.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              {
                text: 'Keep it friendly, under 150 words, and no guilt-tripping.',
                good: true,
                note: '',
              },
              {
                text: 'Make it as scary as possible.',
                good: false,
                note: 'It scared people instead of convincing them.',
              },
              {
                text: 'Use lots of big statistics.',
                good: false,
                note: 'It listed twelve numbers in a row. Everyone tuned out.',
              },
            ],
          },
        ],
        result:
          'Quick question: how many of you knew we have recycling bins? They’re right by the door, and most days they’re empty while the trash overflows. Sorting your bottle takes two seconds. If everyone does it this week, we’ll fill those bins instead. Let’s try it starting tomorrow.',
        why: 'That speech used every letter of the recipe, and you tested it before reading it to anyone.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🚢',
        wanted:
          'Three discussion questions for your book club about the Titanic novel you all read.',
        prompt: 'Tell me about the Titanic.',
        reply:
          'The RMS Titanic was a British passenger ship that sank in the North Atlantic on April 15, 1912, after hitting an iceberg on its first voyage…',
        missing: 'purpose',
        fixes: [
          'I need 3 discussion questions for my book club about our Titanic novel.',
          'Use more exclamation points.',
          'Act as a ship captain.',
          'Make it shorter.',
        ],
        answer: 'I need 3 discussion questions for my book club about our Titanic novel.',
        why: 'You wanted book club questions and got an encyclopedia entry. Saying what the answer was for would have changed everything that came back.',
      },
      {
        kind: 'pickBetter',
        id: 'b1',
        emoji: '🔧',
        question: 'Which prompt gives the AI a job it can actually finish?',
        a: 'Fix my essay.',
        b: 'Find the three weakest sentences in my essay and suggest one fix for each.',
        answer: 'B',
        why: '“Fix” could mean spelling, grammar or rewriting the whole thing. B says exactly what to look for.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🪄',
        claim: 'You want an answer you can trust for a science report.',
        source: 'Four things you could add to your prompt',
        question: 'Which one helps?',
        options: [
          'Name a source for each fact, and tell me if you’re unsure.',
          'You are the world’s greatest scientist.',
          'This is SUPER important!!!',
          'Answer as fast as you can.',
        ],
        answer: 'Name a source for each fact, and tell me if you’re unsure.',
        why: 'Asking for sources gives you something to check. The other three don’t change what the AI knows.',
      },
      {
        kind: 'pickBetter',
        id: 'b2',
        emoji: '📚',
        question: 'Which prompt helps you learn instead of doing the work for you?',
        a: 'Write my essay on the Industrial Revolution.',
        b: 'Ask me five questions about the Industrial Revolution, then explain any I get wrong.',
        answer: 'B',
        why: 'B keeps the thinking with you. A hands the assignment to the AI, and that usually breaks school rules too.',
      },
      {
        kind: 'debugPrompt',
        id: 'd2',
        emoji: '🧪',
        wanted: 'A simple explanation of photosynthesis that makes sense to you.',
        prompt: 'Explain photosynthesis. I’m in 7th grade and we just started plants.',
        reply:
          'Photosynthesis is a process whereby photoautotrophic organisms convert electromagnetic radiation into chemical energy via the light-dependent reactions and the Calvin cycle…',
        missing: 'parameters',
        fixes: [
          'Use simple words and keep it under 5 sentences.',
          'Act as a plant.',
          'Add more facts about plants.',
          'Answer immediately.',
        ],
        answer: 'Use simple words and keep it under 5 sentences.',
        why: 'It knew your grade and still wrote “photoautotrophic organisms.” Ask for short sentences and everyday words and it stops showing off.',
      },
    ],
  },
]
