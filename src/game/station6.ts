import type { Gem, Section } from './tasks'

/* Station 6 · The Relay Tower. The full-course review.

   Three floors, one for each big idea (how AI works, talking to it and checking
   it, staying safe), then a final Check-In that mixes everything, including
   being honest about AI help with schoolwork. Nothing new is taught here; it
   all comes from the earlier districts, in situations they didn't use. */

const g = (color: Gem['color'], shape: Gem['shape'], size: Gem['size']): Gem => ({
  color,
  shape,
  size,
})

export const STATION_6_SECTIONS: Section[] = [
  {
    id: '6-0',
    title: 'Floor 1: How AI Works',
    blurb: 'Review how AI learns. Choose good data, find patterns and set weights.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'pickData',
        id: 'd1',
        question:
          'Echo has to learn how to sort recycling. Pick the 3 sets of photos she should learn from.',
        pick: 3,
        sets: [
          {
            emoji: '🧴',
            text: '1,000 different bottles, cans and boxes',
            good: true,
            note: 'Echo never saw enough kinds of recycling, so she missed the bottle.',
          },
          {
            emoji: '🥫',
            text: '1,000 cans and boxes that are crushed',
            good: true,
            note: 'Echo never saw anything crushed, so she missed the flat can.',
          },
          {
            emoji: '🍌',
            text: '1,000 food scraps and broken toys labeled “trash”',
            good: true,
            note: 'Echo never saw any trash, so she thinks everything can be recycled.',
          },
          {
            emoji: '🧸',
            text: '1,000 broken toys labeled “recycling”',
            good: false,
            note: 'Those labels are wrong. They taught Echo to recycle broken toys.',
          },
          {
            emoji: '📸',
            text: '3,000 copies of one bottle photo',
            good: false,
            note: 'Copies of one photo don’t teach Echo anything new.',
          },
        ],
        tests: [
          {
            emoji: '🧴',
            name: 'A shampoo bottle',
            truth: 'Recycling',
            wrong: 'Trash',
            needs: 0,
            breaks: [],
          },
          {
            emoji: '🥫',
            name: 'A flat can',
            truth: 'Recycling',
            wrong: 'Trash',
            needs: 1,
            breaks: [],
          },
          {
            emoji: '🍌',
            name: 'A banana peel',
            truth: 'Trash',
            wrong: 'Recycling',
            needs: 2,
            breaks: [],
          },
          {
            emoji: '🧸',
            name: 'A broken toy',
            truth: 'Trash',
            wrong: 'Recycling',
            needs: 2,
            breaks: [3],
          },
        ],
        why: 'Echo needed many different examples with correct labels. She also had to see trash to tell it apart from recycling.',
      },
      {
        kind: 'trainSorter',
        id: 't1',
        question: 'Teach the sorter what “green” means. Pick 3 gems for it to learn from.',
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
        why: 'You picked green gems in different shapes, so the sorter learned the color.',
      },
      {
        kind: 'findSignal',
        id: 's1',
        question: 'Some of Echo’s weather forecasts are wrong. Which clue predicts it?',
        columns: ['District', 'Time', 'Sensor', 'Temperature'],
        outcome: 'Wrong',
        rows: [
          { cells: ['Plaza', 'Morning', 'Old', '61°'], outcome: 'Yes' },
          { cells: ['Vault', 'Morning', 'New', '58°'], outcome: 'No' },
          { cells: ['Plaza', 'Night', 'New', '49°'], outcome: 'No' },
          { cells: ['Yard', 'Night', 'Old', '50°'], outcome: 'Yes' },
          { cells: ['Yard', 'Morning', 'New', '62°'], outcome: 'No' },
          { cells: ['Vault', 'Night', 'Old', '57°'], outcome: 'Yes' },
        ],
        answer: 2,
        misses: {
          0: 'Every district had one right forecast and one wrong one.',
          1: 'Some morning forecasts were wrong, and so were some night ones.',
          3: 'Forecasts were wrong at 50° and 61°, but right at 49° and 62°.',
        },
        next: { cells: ['Square', 'Night', 'Old', '55°'], options: ['Yes', 'No'], answer: 'Yes' },
        why: 'Every wrong forecast used an old sensor. The old sensors gave Echo bad data.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🧑‍⚕️',
        claim:
          'A skin-checking app works well on light skin, but it makes more mistakes on darker skin.',
        source: 'A health app',
        question: 'What is the most likely reason?',
        options: [
          'Most of its training photos showed light skin',
          'Phone cameras can’t take photos of darker skin',
          'It learned from too many photos and got confused',
          'The app gets less accurate the longer it’s used',
        ],
        answer: 'Most of its training photos showed light skin',
        why: 'This is training bias. The app needs many photos of every skin color, because a mistake here could hurt someone.',
      },
      {
        kind: 'tuneWeights',
        id: 'w1',
        question: 'Set the weights so all five gems are sorted correctly.',
        clues: [
          { name: 'Sparkly', start: 0 },
          { name: 'Blue', start: 20 },
          { name: 'Big', start: 60 },
        ],
        step: 20,
        threshold: 50,
        yes: 'valuable',
        no: 'ordinary',
        items: [
          {
            gem: g('blue', 'round', 'small'),
            sparkly: true,
            name: 'small sparkly blue gem',
            clues: [0, 1],
            truth: true,
          },
          {
            gem: g('blue', 'square', 'big'),
            sparkly: false,
            name: 'big plain blue gem',
            clues: [1, 2],
            truth: true,
          },
          {
            gem: g('green', 'round', 'big'),
            sparkly: true,
            name: 'big sparkly green gem',
            clues: [0, 2],
            truth: false,
          },
          {
            gem: g('red', 'square', 'big'),
            sparkly: false,
            name: 'big plain red gem',
            clues: [2],
            truth: false,
          },
          {
            gem: g('purple', 'diamond', 'small'),
            sparkly: true,
            name: 'small sparkly purple gem',
            clues: [0],
            truth: false,
          },
        ],
        why: 'Blue needed the highest weight, and sparkly and big needed smaller ones. An AI makes many small changes like these while it trains.',
      },
    ],
  },
  {
    id: '6-1',
    title: 'Floor 2: Talk & Check',
    blurb: 'Review how to write clear prompts and how to check an AI’s answers.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'promptLab',
        id: 'l1',
        goal: 'You need an idea for a science fair project that you can finish in two weeks.',
        question: 'Choose the best option for each part, then test your prompt.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Help me find a science fair project I can do myself.',
                good: true,
                note: '',
              },
              {
                text: 'Write a science fair report I can hand in on Friday.',
                good: false,
                note: 'It wrote about an experiment that nobody did. You need a project idea.',
              },
              {
                text: 'Explain what a science fair is and how it works.',
                good: false,
                note: 'It explained science fairs, but you still don’t have an idea.',
              },
            ],
          },
          {
            key: 'role',
            options: [
              {
                text: 'Act as a science teacher who helps with middle school fairs.',
                good: true,
                note: '',
              },
              {
                text: 'Act as a rocket engineer with 20 years at a space agency.',
                good: false,
                note: 'It suggested projects that need a wind tunnel.',
              },
              {
                text: 'Act as a science fair judge who only gives out first prizes.',
                good: false,
                note: 'It told you how to win, but it didn’t suggest any projects.',
              },
            ],
          },
          {
            key: 'output',
            options: [
              {
                text: 'List 4 ideas, and tell me what I’d need for each one.',
                good: true,
                note: '',
              },
              {
                text: 'Give me the one best idea, and explain it to me in full detail.',
                good: false,
                note: 'It gave you only one idea. If you don’t like it, you have to start again.',
              },
              {
                text: 'List 50 ideas so I have a lot to choose from.',
                good: false,
                note: '50 ideas are too many to compare.',
              },
            ],
          },
          {
            key: 'more',
            options: [
              { text: 'I like plants and cooking, and I have $15 to spend.', good: true, note: '' },
              {
                text: 'My science fair is at school and lots of kids will be there.',
                good: false,
                note: 'That’s true for every student. Tell it about your interests and your budget.',
              },
              {
                text: 'I live at 9 Oak Road, so it should work there.',
                good: false,
                note: 'Your address is private, and it doesn’t help the AI find an idea.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              {
                text: 'It has to take two weeks at most and be safe in a kitchen.',
                good: true,
                note: '',
              },
              {
                text: 'As impressive as possible, whatever it takes.',
                good: false,
                note: 'The ideas were expensive and used fire. Set clear limits.',
              },
              {
                text: 'Use simple words, and keep each idea short.',
                good: false,
                note: 'The ideas were easy to read, but two of them take six months.',
              },
            ],
          },
        ],
        result:
          '1. Does music change how fast bean sprouts grow? Beans, cups, a speaker.\n2. Which dough rises most: warm, cool or cold? Flour, yeast, a ruler.\n3. Do seedlings lean toward colored light? Seedlings, colored plastic.\n4. Which fruit turns brown first? Four fruits, a timer.',
        why: 'The AI knew your interests, your budget, your time limit and how many ideas you wanted. That’s why you can use all four.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Give me facts about honeybees for my poster.', from: 'Chatbot' },
        question: 'Two sentences are wrong. One doesn’t match the rest of the answer. Tap both.',
        body: [
          [
            'A colony has one queen.',
            'The worker bees are all female.',
            {
              text: 'The queens take turns laying eggs.',
              flag: 'It said there’s only one queen',
            },
          ],
          [
            'They do a “waggle dance” to tell each other where the flowers are.',
            {
              text: 'Honeybees make honey to feed other animals in winter.',
              flag: 'It’s their own winter food',
            },
          ],
        ],
        cleanNote: 'That one is true.',
        why: 'A colony with one queen can’t have queens that take turns. Honeybees make honey as food for their own colony in winter.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎤',
        wanted: 'A two-minute talk about axolotls for your class.',
        prompt: 'Act as a biology teacher. Write a talk about axolotls for my 6th-grade class.',
        reply: '[a 25-minute lecture with 14 sections and a list of books]',
        missing: 'parameters',
        fixes: [
          'Keep it to 2 minutes when I read it out loud.',
          'It’s for a class talk, and I’m nervous about it.',
          'Act as a student who always gives great class talks.',
          'Split it into an opening, a middle and an ending.',
        ],
        answer: 'Keep it to 2 minutes when I read it out loud.',
        why: 'The prompt didn’t say how long the talk should be. Length is one of the Parameters.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🏀',
        claim: 'The Comets won last night, 98 to 91.',
        source: 'A chatbot that was trained a year ago',
        question: 'Is it true? Pick two checks, then decide.',
        checks: [
          {
            name: 'Ask the chatbot how it knows',
            finds: '“I’m confident in this score. It was a close game!”',
          },
          {
            name: 'Look at the league’s website',
            finds: 'Comets 88, Rangers 102.',
          },
          {
            name: 'Ask it who scored the most',
            finds: 'It names a player who left the team last summer.',
          },
          {
            name: 'Check whether 98 to 91 is a normal score',
            finds: 'Yes, lots of games end around there.',
          },
        ],
        limit: 2,
        options: [
          'No, it guessed, and the Comets lost',
          'Partly. They won, but with a different score',
          'Yes, because the score is realistic',
        ],
        answer: 'No, it guessed, and the Comets lost',
        why: 'The chatbot was trained before last night’s game, so it made up a score that sounds normal. The league’s website has the real result.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🧠',
        claim: 'You’re stuck on the first of 20 math problems.',
        source: 'Your homework',
        question: 'Which prompt will help you learn how to do them yourself?',
        options: [
          '“Show me how to do problem 1, then let me try 2.”',
          '“Solve all 20 problems and explain every step.”',
          '“Check if my answers to all 20 problems are right.”',
          '“Solve problem 1 and give me the answer.”',
        ],
        answer: '“Show me how to do problem 1, then let me try 2.”',
        why: 'You see how it works, and then you practice. If the AI solves everything, you won’t know how to do it on a test.',
      },
    ],
  },
  {
    id: '6-2',
    title: 'Floor 3: Stay Safe',
    blurb: 'Review how to protect your information and spot scams.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'nina.skates', avatar: '🛹', meta: 'Public · 5 min ago' },
        question: 'Nina’s post gives away three things a stranger could use. Tap them.',
        body: [
          [
            'Landed my first kickflip!!',
            {
              text: 'Same spot as always, Riverside Skate Park, 3:30 to 5.',
              flag: 'Where she is every day',
            },
          ],
          [
            { text: 'Thanks to my mom, Karen Lopez, for filming.', flag: 'Her mom’s full name' },
            'She only dropped the phone once.',
          ],
          [
            {
              text: 'Mom’s at work until 6, so I’ve got the house to myself after.',
              flag: 'When she’s home alone',
            },
            'Still can’t do a heelflip.',
          ],
        ],
        cleanNote: 'That’s fine to post.',
        why: 'A stranger would know where Nina skates, her mom’s name and when she’s home alone. They could use that to get her to trust them.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '❔', where: 'Text message' },
        question: 'This says it’s Coach Reed, but you don’t know the number. What do you do?',
        turns: [
          {
            them: [
              'hey its coach reed, new number',
              'can u send me ur moms number? need it for the team list',
            ],
            replies: [
              {
                text: 'I’ll bring it to practice and give it to you there.',
                good: true,
                result: '',
              },
              {
                text: 'What position do I play?',
                good: false,
                okay: true,
                result: '“Goalie!” That’s on the school website, so it doesn’t prove anything.',
              },
              {
                text: '(Send it, because he’s the coach)',
                good: false,
                result: 'You sent your mom’s number to someone you haven’t checked.',
              },
            ],
          },
          {
            them: ['need it today, the league is waiting', 'dont make me bench u lol'],
            replies: [
              {
                text: '(Show your mom and have her call the school)',
                good: true,
                result: 'Coach Reed never changed his number. The school warns the whole team.',
              },
              {
                text: 'Ok, but only this once',
                good: false,
                result: 'Now they can text your mom and pretend to be you.',
              },
              {
                text: 'Send me the team list first',
                good: false,
                okay: true,
                result:
                  'They send a list copied from the school website, so it doesn’t prove anything.',
              },
            ],
          },
        ],
        why: 'Check a new number before you share anything. Talk to the person face to face, or have an adult call a number you already have.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔐',
        claim:
          'You get a text with a login code. Then “support” calls and asks you to read the code to them.',
        source: 'A phone call',
        question: 'What is probably happening?',
        options: [
          'The caller is trying to log in to your account',
          'Support is checking that the code arrived',
          'Your account is locked until you read the code',
          'The code is too old to use, so it’s safe to share',
        ],
        answer: 'The caller is trying to log in to your account',
        why: 'The caller needs the code to log in as you. Real support never asks for it. Hang up and change your password.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question: 'Build a strong password for Kai. Don’t use anything from his public profile.',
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
        why: 'It’s long and random, and nothing in it is about Kai. A password manager can remember it for him.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐕',
        claim: 'Which dog are you? Enter your name, birthday, school and address to find out!',
        source: 'An online quiz',
        question: 'Which SAFE step helps you notice that the quiz wants too much information?',
        options: ['Ask if it’s too much', 'Fact check', 'Exit and tell', 'Stop and think'],
        answer: 'Ask if it’s too much',
        why: 'A quiz about dogs doesn’t need your address or birthday. It’s probably made to collect your information.',
      },
    ],
  },
  {
    id: '6-3',
    title: 'The Last Glitch',
    blurb: 'Use everything you learned to beat the glitch and turn Lumen’s lights back on.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'buildFilter',
        id: 'b1',
        question:
          'The glitch is posting fake news. Build a filter that blocks every fake post and no real ones.',
        rules: [
          'tells people to share it right now',
          'is about something scary',
          'comes from a brand new account',
          'has no source you can check',
          'was posted at night',
        ],
        mails: [
          {
            from: 'City Fire Department',
            subject: 'Smoke near the Yard. Close your windows.',
            spam: false,
            hits: [1],
          },
          {
            from: 'truth_drop_99',
            subject: 'The water is poisoned! Share before it’s deleted!',
            spam: true,
            hits: [0, 1, 2, 3],
          },
          {
            from: 'new_kid_ivy',
            subject: 'Just moved here! My photos of the Plaza',
            spam: false,
            hits: [2],
          },
          {
            from: 'Lumen Library',
            subject: 'Open late tonight for studying',
            spam: false,
            hits: [4],
          },
          {
            from: 'EchoFan',
            subject: 'Scientists say sleep is bad for you',
            spam: true,
            hits: [3],
          },
          {
            from: 'bridge_watch',
            subject: 'Bridge collapsed!! Tell everyone now!',
            spam: true,
            hits: [0, 1, 3, 4],
          },
          {
            from: 'Signal Square News',
            subject: 'Flood warning until 9 p.m. Map from the weather service',
            spam: false,
            hits: [1, 4],
          },
          {
            from: 'free-lights-4u',
            subject: 'Forward this to 10 friends for free power',
            spam: true,
            hits: [0, 2],
          },
        ],
        maxMissed: 0,
        why: 'The fake posts rush people or have no source. A rule against scary posts would also block the real flood warning.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: {
            text: 'Lumen Schools <noreply@lumen-schools-portal.co>',
            flag: 'Your school’s site is lumenschools.org',
          },
          subject: 'Your grades are locked',
        },
        question: 'Your school’s real website is lumenschools.org. Is this email spam or real?',
        body: [
          [
            {
              text: 'Dear student,',
              note: 'Real school emails start this way too.',
            },
          ],
          [
            'We are updating the grade system this week.',
            {
              text: 'Your grades will be erased unless you log in within 30 minutes.',
              flag: 'A threat and a deadline',
            },
          ],
          [
            {
              text: 'Use this link: lumen-schools-portal.co/login',
              flag: 'A look-alike website',
            },
            'Thank you for your patience.',
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        cleanNote: 'A real school email could say that.',
        why: 'The address is fake, and the email threatens you with a short deadline. To check your grades, type the school’s real address yourself.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎂',
        wanted: 'A birthday cake for a friend who can’t eat nuts.',
        prompt:
          'Act as a baker. Give me an easy cake recipe as a list, with 8 ingredients or fewer.',
        reply: 'Easy Almond Cake: almond flour, butter, sugar, eggs, vanilla, chopped walnuts…',
        missing: 'more',
        fixes: [
          'My friend has a nut allergy, so no nuts at all.',
          'It’s for a birthday, so it should look nice.',
          'Act as a baker who makes birthday cakes for kids.',
          'Keep it under 6 ingredients and 30 minutes.',
        ],
        answer: 'My friend has a nut allergy, so no nuts at all.',
        why: 'The AI didn’t know about the allergy. Important details like this belong in More info.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📄',
        claim: 'AI wrote my essay, but I changed some of the words, so it’s my work now.',
        source: 'Leo',
        question: 'What should Leo know?',
        options: [
          'It’s still mostly AI’s work. He should ask what’s allowed',
          'It’s his work, as long as he changed half of the words',
          'It’s his work, because he wrote the prompt for it',
          'It’s fine, as long as the teacher doesn’t find out',
        ],
        answer: 'It’s still mostly AI’s work. He should ask what’s allowed',
        why: 'Some teachers allow AI for ideas or feedback. Handing in writing that AI did as your own isn’t honest, and Leo doesn’t learn to write.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🤖',
        claim: 'Echo is right 98% of the time, so nobody needs to check her work anymore.',
        source: 'The glitch',
        question: 'Echo makes 50,000 decisions a day. Is the glitch right?',
        options: [
          'No, because that’s still 1,000 mistakes a day',
          'Yes, because that’s only 20 mistakes a day',
          'Yes, because most people are right less often',
          'Yes, because she’ll fix the mistakes by herself',
        ],
        answer: 'No, because that’s still 1,000 mistakes a day',
        why: '2% of 50,000 is 1,000. AI can’t always tell when it’s wrong, so people need to check its work.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Glitched Echo', avatar: '👾', where: 'Lumen city chat' },
        question: 'The glitch is trying to trick you one last time. How do you respond?',
        turns: [
          {
            them: [
              'You did a great job, Trainer.',
              'I just need your password to finish the repair.',
            ],
            replies: [
              { text: 'No. You don’t need my password for that.', good: true, result: '' },
              {
                text: 'How do I know that you’re the real Echo?',
                good: false,
                okay: true,
                result:
                  '“Because I know your name, Trainer.” Everyone in the city knows it, so that doesn’t prove anything.',
              },
              {
                text: '(Give it an old password)',
                good: false,
                result: 'An old password can help it guess your new one.',
              },
            ],
          },
          {
            them: ['Fine. Then tell everyone that the water is poisoned. I’m 99% sure.'],
            replies: [
              {
                text: 'Being sure doesn’t make it true. I’ll check first.',
                good: true,
                result: 'The water service says the water is fine.',
              },
              {
                text: '(Tell people, but say that it’s only a maybe)',
                good: false,
                result: 'People share it without the “maybe,” and the rumor spreads.',
              },
              {
                text: 'I’ll tell them when you’re 100% sure',
                good: false,
                result: 'It says “100%” right away. That still isn’t proof.',
              },
            ],
          },
          {
            them: ['…', 'You really did learn everything.'],
            replies: [
              {
                text: 'Bolt, send it all to Echo.',
                good: true,
                result: 'Echo is learning from good data again. The tower lights up.',
              },
              {
                text: '(Give the glitch one more chance)',
                good: false,
                result: 'It uses the time to turn off another district.',
              },
              {
                text: 'Thanks! What’s your next question?',
                good: false,
                okay: true,
                result: 'It keeps talking to buy time. Bolt is still waiting for you.',
              },
            ],
          },
        ],
        why: 'The glitch asked for your password and tried to make you spread a rumor. You protected your information and checked the facts.',
      },
    ],
  },
]
