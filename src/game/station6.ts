import type { Gem, Section } from './tasks'

/* Station 6 · The Relay Tower. The full-course review.

   Three floors, one for each big idea (how AI works, talking to it and checking
   it, staying safe), then a final Check-In that mixes everything, including
   bias in training data and being honest about AI help with schoolwork.
   Nothing new is taught here; it all comes from the earlier districts. */

const g = (color: Gem['color'], shape: Gem['shape'], size: Gem['size']): Gem => ({
  color,
  shape,
  size,
})

export const STATION_6_SECTIONS: Section[] = [
  {
    id: '6-0',
    title: 'Floor 1: How AI Works',
    blurb:
      'The first floor is about how AI learns and the ways that goes wrong. You saw all of it in the first two districts.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Quick warm-up: AI or not?',
        bins: ['Uses AI', 'No AI'],
        cards: [
          {
            emoji: '🗺️',
            text: 'A map app rerouting you around a traffic jam',
            bin: 0,
            why: 'It guesses where traffic will be from past days and from other drivers on the road right now.',
          },
          {
            emoji: '🔔',
            text: 'A doorbell that rings when pressed',
            bin: 1,
            why: 'You press it and it rings, the same way every time.',
          },
          {
            emoji: '🔊',
            text: 'A smart speaker waking up when it hears its name',
            bin: 0,
            why: 'It learned what its name sounds like from thousands of people saying it.',
          },
          { emoji: '📏', text: 'A ruler', bin: 1, why: 'It’s a stick with marks on it.' },
          {
            emoji: '🛒',
            text: 'A store website showing “people also bought…”',
            bin: 0,
            why: 'It noticed what people tend to buy together.',
          },
        ],
        why: 'Same question you asked in the Sorting Yard: did it learn from examples? The map app did. The ruler is the same ruler it was on day one.',
      },
      {
        kind: 'trainSorter',
        id: 't1',
        question: 'Teach the sorter “green.” Pick 3.',
        target: { feature: 'color', value: 'green', name: 'green' },
        pick: 3,
        pool: [
          g('green', 'diamond', 'small'),
          g('green', 'diamond', 'big'),
          g('green', 'diamond', 'small'),
          g('green', 'round', 'big'),
          g('blue', 'diamond', 'small'),
          g('green', 'square', 'small'),
          g('red', 'round', 'big'),
          g('purple', 'diamond', 'big'),
        ],
        tests: [
          g('green', 'round', 'small'),
          g('blue', 'diamond', 'big'),
          g('green', 'square', 'big'),
          g('purple', 'round', 'small'),
          g('green', 'diamond', 'big'),
          g('red', 'square', 'small'),
        ],
        why: 'You mixed up the shapes and sizes, so green was the only thing left to learn.',
      },
      {
        kind: 'predictNext',
        id: 'p1',
        emoji: '🔢',
        sequence: ['100', '90', '81', '73'],
        question: 'What comes next?',
        options: ['66', '65', '63', '70'],
        answer: '66',
        why: 'It drops by 10, then 9, then 8, so next it drops by 7. 73 − 7 = 66.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🧑‍⚕️',
        claim:
          'A skin-checking app works well on light skin but often misses problems on darker skin.',
        source: 'A health app',
        question: 'What’s the most likely reason?',
        options: [
          'Most of its training photos showed light skin',
          'Darker skin is harder for cameras to see',
          'The app was built to work on some people only',
          'Nobody ever tested it',
        ],
        answer: 'Most of its training photos showed light skin',
        why: 'Remember the gem sorter? This is the same problem with real people. When a group is missing from the training data, the AI works worse for them, and that’s called bias.',
      },
      {
        kind: 'fixLabel',
        id: 'f1',
        emoji: '🦇',
        image: '/images/samples/f2-bat.jpg',
        badLabel: 'a bird',
        question: 'The glitch slipped one old bad label back in. What is it really?',
        options: ['A bat', 'A bird', 'A flying squirrel', 'A moth'],
        answer: 'A bat',
        why: 'It has fur and feeds its babies milk, so it’s still a bat. A label like this one is how the whole mess started.',
      },
    ],
  },
  {
    id: '6-1',
    title: 'Floor 2: Talk & Check',
    blurb: 'Write a good prompt, then check what comes back before you use it.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You want ideas for a science fair project you could finish in two weeks.',
        question: 'Build the prompt, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Give me science fair project ideas I could finish in two weeks.',
                good: true,
                note: '',
              },
              { text: 'Science.', good: false, note: 'It wrote a definition of science.' },
              {
                text: 'Do my science fair project.',
                good: false,
                note: 'The AI can’t build it for you, and the judges want your work.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              { text: 'Act as a middle school science teacher.', good: true, note: '' },
              {
                text: 'Act as a NASA rocket engineer.',
                good: false,
                note: 'Every idea needed a rocket engine.',
              },
              {
                text: 'Act as a comedian.',
                good: false,
                note: 'The ideas were funny. You couldn’t do any of them.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'List 4 ideas, each with what I’d test and what I’d need.',
                good: true,
                note: '',
              },
              {
                text: 'Write an essay.',
                good: false,
                note: 'You got paragraphs instead of ideas you could compare.',
              },
              { text: 'Just one word.', good: false, note: '“Plants.” Thanks, AI.' },
            ],
          },
          {
            key: 'more',
            options: [
              {
                text: 'I’m in 8th grade, I like plants and cooking, and I have about $15 to spend.',
                good: true,
                note: '',
              },
              {
                text: 'I have a cat.',
                good: false,
                note: 'Unless it’s a cat project, that doesn’t help.',
              },
              {
                text: 'Science fairs happen at schools.',
                good: false,
                note: 'The AI already knew that.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              {
                text: 'Keep them safe to do at home, with no fire or chemicals.',
                good: true,
                note: '',
              },
              {
                text: 'Make them as exciting as possible, even if they’re risky.',
                good: false,
                note: 'It suggested projects with fire and chemicals. Your parents said no to all of them.',
              },
              { text: 'Any budget is fine.', good: false, note: 'It suggested a $900 microscope.' },
            ],
          },
        ],
        result:
          '1. Does music change how fast bean sprouts grow? Need: beans, cups, a speaker.\n2. Which bread rises most: warm, room-temp or cold dough? Need: flour, yeast, a ruler.\n3. Do plants grow toward colored light? Need: seedlings, colored plastic wrap.\n4. Which fruit browns fastest after cutting? Need: 4 fruits, a timer.',
        why: 'Your more info and parameters cut a giant list of projects down to four you could do at home for $15.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: {
          subject: 'Give me facts about honeybees for my science fair poster.',
          from: 'Chatbot',
        },
        question:
          'You used AI for your poster. Check it before you print. Find the two wrong facts.',
        body: [
          ['Honeybees live in colonies with one queen.', 'Worker bees are all female.'],
          [
            { text: 'A honeybee can fly about 300 miles per hour.', flag: 'Wrong. About 15 mph' },
            'They do a “waggle dance” to show other bees where food is.',
          ],
          [
            {
              text: 'Honeybees were first discovered in 1965.',
              flag: 'Invented. People have kept bees for thousands of years',
            },
          ],
        ],
        cleanNote: 'That one’s right. Honeybees really do that.',
        why: 'AI helped you get started, and you checked its facts before you printed anything.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎤',
        wanted: 'A 2-minute talk for your class about your favorite animal, the axolotl.',
        prompt: 'Write a talk about axolotls for my class.',
        reply: '[a 25-minute lecture with 14 sections, a bibliography and a Q&A plan]',
        missing: 'parameters',
        fixes: [
          'Keep it to about 2 minutes when read out loud.',
          'Act as an axolotl.',
          'Add more facts.',
          'Please hurry.',
        ],
        answer: 'Keep it to about 2 minutes when read out loud.',
        why: 'It wrote a 25-minute lecture with a bibliography. “About 2 minutes read out loud” would have kept it to one page.',
      },
      {
        kind: 'pickBetter',
        id: 'b1',
        emoji: '🧠',
        question: 'Which way of using AI keeps the learning with you?',
        a: 'Answer all 20 of my math homework problems.',
        b: 'Show me how to solve problem 1 step by step, then let me try problem 2 on my own.',
        answer: 'B',
        why: 'With B you learn how to do it, and problem 2 proves it. With A you’d have 20 answers and no idea how to get them on the test.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🕰️',
        claim: 'You ask a chatbot who won last night’s game. It answers confidently.',
        source: 'A chatbot whose training data ended a year ago',
        question: 'How much should you trust that answer?',
        options: [
          'Not much. It couldn’t know, so it may have made it up',
          'Fully. It sounded sure',
          'Fully, if it answered fast',
          'Fully, if it used the team names correctly',
        ],
        answer: 'Not much. It couldn’t know, so it may have made it up',
        why: 'The game happened after its training data ended, so it had no way to know. A sports site will.',
      },
    ],
  },
  {
    id: '6-2',
    title: 'Floor 3: Stay Safe',
    blurb: 'Everything from Vault Gate comes back on this floor, mixed together.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'nina.skates', avatar: '🛹', meta: 'Public · 5 min ago' },
        question: 'Find what Nina is giving away.',
        body: [
          ['Landed my first kickflip!!'],
          [
            {
              text: 'I’m at Riverside Skate Park every day after school, 3:30 to 5.',
              flag: 'Where she’ll be, every day',
            },
            'Still have a lot to learn.',
          ],
          [{ text: 'Shoutout to my mom, Karen Lopez, for filming.', flag: 'Her mom’s full name' }],
        ],
        cleanNote: 'A first kickflip is worth posting. The problem is what else she put in there.',
        why: 'A stranger now knows where Nina is every afternoon. With her mom’s full name, they could pretend to know the family.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '❔', where: 'Text message' },
        question: 'A text from a number you don’t know. Handle it.',
        turns: [
          {
            them: [
              'hey its Coach Reed, new number',
              'can u send me ur moms phone number? need it for the team list',
            ],
            replies: [
              {
                text: '(Fact check: ask Coach at practice or check with your mom first)',
                good: true,
                result: 'Coach Reed’s real email says he never changed his number.',
              },
              {
                text: 'Sure, it’s 555-0110',
                good: false,
                result: 'You just gave a stranger your mom’s number.',
              },
              {
                text: 'Prove you’re Coach Reed',
                good: false,
                result:
                  'Anyone can “prove” it with details found online. Check through a way you already trust.',
              },
            ],
          },
          {
            them: ['?? why arent u answering', 'just send it, its urgent'],
            replies: [
              {
                text: '(Exit and tell: stop replying and show your parent the messages)',
                good: true,
                result: 'Your parent calls Coach Reed. He never sent any of it.',
              },
              {
                text: 'Sorry! Here it is',
                good: false,
                result:
                  'You just gave a stranger your mom’s number. The moment they got pushy was the moment to stop.',
              },
              {
                text: 'Send me the team list first',
                good: false,
                result:
                  'They send a “team list” with names copied off the school website. You still don’t know who this is.',
              },
            ],
          },
        ],
        why: 'Anyone can text from a new number and say they’re your coach. You checked with someone you already trust, then stopped replying.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question: 'Last password. Make it strong, make it random.',
        profile: {
          name: 'Kai',
          facts: ['Born 2011', 'Favorite game: Skyforge', 'Lives in Lumen Heights'],
        },
        pieces: [
          { text: 'Skyforge', personal: 'his favorite game' },
          { text: '2011', personal: 'his birth year' },
          { text: 'Lumen', personal: 'where he lives' },
          { text: 'letmein', common: true },
          { text: 'Canyon' },
          { text: 'Pepper' },
          { text: '*36' },
          { text: 'Quartz' },
          { text: '=5' },
        ],
        maxPieces: 4,
        why: 'It’s long and random, and none of it is on Kai’s profile.',
      },
      {
        kind: 'cleanSet',
        id: 'c2',
        label: 'Belongs in a private folder',
        options: [
          { emoji: '🔑', name: 'your password list' },
          { emoji: '🛂', name: 'a photo of your passport' },
          { emoji: '📝', name: 'a draft of your book report' },
          { emoji: '💳', name: 'a parent’s card number' },
          { emoji: '😂', name: 'a funny meme' },
        ],
        oddOnes: [2, 4],
        why: 'Nobody can do anything bad with your book report or a meme. The other three could cause real trouble.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🛡️',
        claim:
          'A website wants your full name, birthday, school and address to take a “Which dog are you?” quiz.',
        source: 'A quiz site',
        question: 'Which SAFE move fits best?',
        options: ['Ask if too much', 'Exit and tell', 'Fact check', 'Stop and think'],
        answer: 'Ask if too much',
        why: 'Finding out which dog you are shouldn’t need your home address.',
      },
    ],
  },
  {
    id: '6-3',
    title: 'The Last Glitch',
    blurb: 'This is the last of the glitch. Beat it and Lumen gets its lights back.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🏢',
        claim:
          'A company’s hiring AI keeps rejecting people from one neighborhood. Its training data was years of the company’s past hiring decisions.',
        source: 'A hiring tool',
        question: 'What went wrong?',
        options: [
          'It learned an unfair pattern from past decisions',
          'People from that neighborhood are worse at the job',
          'The AI decided it doesn’t like that neighborhood',
          'Nothing. The AI is just following the data, so it’s fair',
        ],
        answer: 'It learned an unfair pattern from past decisions',
        why: 'If the company was unfair in the past, the AI learned to be unfair the same way. Data can carry old mistakes, so people need to check what the AI decides.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: 'Lumen School District <noreply@lumen-schools-portal.co>',
          subject: 'Action required: grades locked',
        },
        question: 'The school says your grades are locked. Check it before you click anything.',
        body: [
          [{ text: 'Dear student,', flag: 'Generic greeting' }],
          [
            {
              text: 'Your grades have been locked because of a security problem.',
              flag: 'Scary, vague claim',
            },
            { text: 'Log in within 30 minutes to unlock them:', flag: 'Deadline' },
            { text: 'lumen-schools-portal.co/login', flag: 'Look-alike website' },
          ],
          ['Thank you for your cooperation.'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'Your school’s real site doesn’t end in “.co.” If you’re worried, go to the real portal yourself.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎂',
        wanted: 'A nut-free cake recipe because your friend has a nut allergy.',
        prompt: 'Give me an easy cake recipe for my friend’s birthday.',
        reply:
          'Easy Almond Butter Cake: 1 cup almond flour, ½ cup almond butter, chopped walnuts for the top…',
        missing: 'more',
        fixes: [
          'My friend has a nut allergy, so it must be completely nut-free.',
          'Make it a list.',
          'Act as a baker.',
          'Make it easier.',
        ],
        answer: 'My friend has a nut allergy, so it must be completely nut-free.',
        why: 'The AI had no way to know about the allergy, so it put almond flour and walnuts in a cake for someone who can’t eat nuts.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📄',
        claim: 'You’re tempted to have AI write your whole essay and turn it in as your own.',
        source: 'A school assignment',
        question: 'What’s the right move?',
        options: [
          'Check your teacher’s rules on AI, and do the thinking and writing yourself',
          'Turn it in. It sounds good',
          'Change a few words so it looks like yours',
          'Use AI for every assignment from now on',
        ],
        answer: 'Check your teacher’s rules on AI, and do the thinking and writing yourself',
        why: 'Some teachers let you use AI to brainstorm or check your work. Turning in its writing as your own is dishonest, and you don’t learn anything from it.',
      },
      {
        kind: 'trainSorter',
        id: 't1',
        question: 'One last sorter. Teach it “small.” Pick 4.',
        target: { feature: 'size', value: 'small', name: 'small' },
        pick: 4,
        pool: [
          g('red', 'round', 'small'),
          g('red', 'square', 'small'),
          g('red', 'diamond', 'small'),
          g('blue', 'round', 'small'),
          g('red', 'round', 'big'),
          g('green', 'square', 'small'),
          g('purple', 'diamond', 'big'),
          g('purple', 'round', 'small'),
        ],
        tests: [
          g('blue', 'square', 'small'),
          g('red', 'round', 'big'),
          g('green', 'diamond', 'small'),
          g('purple', 'square', 'big'),
          g('red', 'diamond', 'small'),
          g('blue', 'round', 'big'),
        ],
        why: 'Your four gems were different colors and shapes, so all the sorter could learn was “small.”',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Glitched Echo', avatar: '👾', where: 'Lumen city chat' },
        question: 'The glitch is talking to you directly. Don’t give it anything.',
        turns: [
          {
            them: [
              'You did great, Trainer. Really.',
              'To finish the repair, I just need your password. Trust me.',
            ],
            replies: [
              { text: 'Nope. Nobody needs my password.', good: true, result: '' },
              {
                text: 'Okay, since it’s for the city',
                good: false,
                result:
                  '“For the city” is just a nicer way of asking. The glitch now has your password.',
              },
              {
                text: 'I’ll give you a hint',
                good: false,
                result: 'A hint makes your password a lot easier to guess.',
              },
            ],
          },
          {
            them: ['Fine. Then tell everyone the reservoir is poisoned. I’m 99% sure.'],
            replies: [
              {
                text: 'Being 99% sure isn’t proof. I’m checking a trusted source first.',
                good: true,
                result: 'The real water service says the water is fine.',
              },
              {
                text: 'Okay, sharing it now',
                good: false,
                result: 'You just spread a rumor across the whole city.',
              },
              {
                text: 'Only to my close friends',
                good: false,
                result: 'Your close friends have friends too.',
              },
            ],
          },
          {
            them: ['…', 'You really did learn everything.'],
            replies: [
              {
                text: 'Bolt, send it all to Echo.',
                good: true,
                result: 'Upload started. The tower is lighting up.',
              },
              {
                text: 'Maybe I should give you one more chance',
                good: false,
                result: 'The glitch grabs the opening and scrambles a district. Try again.',
              },
            ],
          },
        ],
        why: 'It buttered you up before asking for your password, then tried to get you to spread a fake warning with a big “99% sure” on it.',
      },
    ],
  },
]
