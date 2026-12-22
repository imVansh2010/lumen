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
    blurb: 'Echo is almost ready to learn again. Show her how to do it right this time.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'messyTable',
        id: 'm1',
        question:
          'Echo will learn from this table. Each kind of vehicle should be in it once. Find the four mistakes.',
        columns: ['Vehicle', 'Wheels', 'Engine', 'Label'],
        rows: [
          ['Bicycle', '2', 'No', 'Bike'],
          ['Motorcycle', '2', 'Yes', 'Truck'],
          ['Truck', '6', 'Yes', 'Truck'],
          ['Scooter', '', 'No', 'Scooter'],
          ['Bus', '6', 'Yes', 'Bus'],
          ['Car', '40', 'Yes', 'Car'],
          ['Bus', '6', 'Yes', 'Bus'],
        ],
        mistakes: [
          { cells: [[1, 3]], label: 'A motorcycle labeled “Truck”' },
          { cells: [[3, 1]], label: 'Missing number' },
          { cells: [[5, 1]], label: '40 wheels on a car' },
          {
            cells: [
              [4, 0],
              [4, 1],
              [4, 2],
              [4, 3],
              [6, 0],
              [6, 1],
              [6, 2],
              [6, 3],
            ],
            label: 'The same bus twice',
          },
        ],
        why: 'The motorcycle is the worst one. Nothing is missing from that row and no number looks odd, so Echo would learn it as a fact.',
      },
      {
        kind: 'trainSorter',
        id: 't1',
        question: 'Teach the sorter “green” with 3 gems.',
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
        why: 'There were three green diamonds sitting right there, and you left most of them alone.',
      },
      {
        kind: 'findSignal',
        id: 's1',
        question: 'Some of Echo’s forecasts are wrong. Which column tells you which ones?',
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
          0: 'Every district got one right and one wrong.',
          1: 'It goes wrong in the morning and at night.',
          3: 'It was wrong at 50° and at 61°, and right at 49° and 62°.',
        },
        next: { cells: ['Square', 'Night', 'Old', '55°'], options: ['Yes', 'No'], answer: 'Yes' },
        why: 'Echo was doing her job. The old sensors were feeding her bad numbers.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🧑‍⚕️',
        claim: 'A skin-checking app works well on light skin and misses a lot on darker skin.',
        source: 'A health app',
        question: 'What’s the most likely reason?',
        options: [
          'Its training photos were mostly of light skin',
          'Phone cameras can’t take photos of darker skin',
          'It was trained on too many photos and got confused',
          'The app gets less accurate the longer it’s used',
        ],
        answer: 'Its training photos were mostly of light skin',
        why: 'It’s the round blue gems all over again, except this time somebody could miss a real illness. That’s why training bias matters.',
      },
      {
        kind: 'tuneWeights',
        id: 'w1',
        question: 'Last tuning job. Get all five gems right.',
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
        why: 'Blue did most of the work, with a little help from the other two. You just did by hand what an AI does millions of times.',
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
        goal: 'You need a science fair idea you can finish in two weeks.',
        question: 'Build the prompt, then test it.',
        slots: [
          {
            key: 'purpose',
            options: [
              {
                text: 'Help me find a science fair project I could do myself.',
                good: true,
                note: '',
              },
              {
                text: 'Write a science fair report I can hand in on Friday.',
                good: false,
                note: 'You got a report about an experiment nobody did. The judges will ask about it.',
              },
              {
                text: 'Explain what a science fair is and how it works.',
                good: false,
                note: 'Good explanation. You still don’t have an idea.',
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
                note: 'Step 1: rent a wind tunnel.',
              },
              {
                text: 'Act as a science fair judge who only gives out first prizes.',
                good: false,
                note: 'It told you how to win. It didn’t say with what.',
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
                note: 'It picked bee farming. You’re allergic, and there was no second idea.',
              },
              {
                text: 'List 50 ideas so I have a lot to choose from.',
                good: false,
                note: 'You stopped reading at number 9.',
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
                note: 'So is everybody else’s. It needs to know about you.',
              },
              {
                text: 'I live at 9 Oak Road, so it should work there.',
                good: false,
                note: 'It doesn’t need your address. “At home” would have been plenty.',
              },
            ],
          },
          {
            key: 'parameters',
            options: [
              { text: 'Two weeks at most, and safe to do in our kitchen.', good: true, note: '' },
              {
                text: 'As impressive as possible, whatever it takes.',
                good: false,
                note: 'All four ideas involve fire. Your parents said no.',
              },
              {
                text: 'Use simple words, and keep each idea short.',
                good: false,
                note: 'Easy to read. Two of the ideas take six months.',
              },
            ],
          },
        ],
        result:
          '1. Does music change how fast bean sprouts grow? Beans, cups, a speaker.\n2. Which dough rises most: warm, cool or cold? Flour, yeast, a ruler.\n3. Do seedlings lean toward colored light? Seedlings, colored plastic.\n4. Which fruit turns brown first? Four fruits, a timer.',
        why: '$15 and two weeks turned thousands of possible projects into four you can really do.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Give me facts about honeybees for my poster.', from: 'Chatbot' },
        question: 'Two of these are wrong. One of them doesn’t fit with the rest of the answer.',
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
        cleanNote: 'That one’s right. Bees really do that.',
        why: 'The dance is the weirdest thing on the list, and it’s real. The queens gave themselves away: a colony that has only one can’t take turns.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎤',
        wanted: 'A short talk about axolotls for your class.',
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
        why: 'You’d still be talking when the bell rings. If there’s a limit, the prompt has to say so.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🏀',
        claim: 'The Comets won last night, 98 to 91.',
        source: 'A chatbot. Its training data ends a year ago.',
        question: 'You get two checks. Did they win?',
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
          'It guessed, and it got the winner wrong',
          'It was right about the winner but not the score',
          'It’s right, because the score is realistic',
        ],
        answer: 'It guessed, and it got the winner wrong',
        why: 'It couldn’t have seen last night’s game. It gave you a normal-looking score, because that’s what a sports answer usually looks like.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🧠',
        claim: 'You’re stuck on problem 1 of 20 in math.',
        source: 'Homework',
        question: 'Which prompt will still help you during the test?',
        options: [
          '“Show me how to do problem 1, then let me try 2.”',
          '“Solve all 20 and explain every step.”',
          '“Check whether my answers to all 20 of these are right.”',
          '“Solve problem 1 and give me the answer.”',
        ],
        answer: '“Show me how to do problem 1, then let me try 2.”',
        why: 'All 20 explained sounds helpful, and you’d probably read about three of them. Doing number 2 yourself is what sticks.',
      },
    ],
  },
  {
    id: '6-2',
    title: 'Floor 3: Stay Safe',
    blurb:
      'Everything from Vault Gate comes back on this floor, and nobody tells you which trick is which.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'nina.skates', avatar: '🛹', meta: 'Public · 5 min ago' },
        question: 'Nina is good at skating and bad at secrets. Find all three.',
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
        cleanNote: 'That’s fine to post. Everybody drops the phone.',
        why: 'With all three, a stranger could walk up to her and say, “Hi Nina, Karen asked me to pick you up.”',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '❔', where: 'Text message' },
        question: 'It could be Coach Reed. It could be anybody.',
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
                result:
                  '“Goalie!” The team photo on the school website has everyone’s position on it.',
              },
              {
                text: '(Send it. He’s the coach, so he probably has it already)',
                good: false,
                result: 'If he had it, he wouldn’t be asking.',
              },
            ],
          },
          {
            them: ['need it today, the league is waiting', 'dont make me bench u lol'],
            replies: [
              {
                text: '(Show your mom and let her call the school)',
                good: true,
                result: 'Coach Reed never changed his number. The school warns the whole team.',
              },
              {
                text: 'Ok ok, but only this once',
                good: false,
                result: 'Now they text your mom, and they say they’re you.',
              },
              {
                text: 'Send me the team list first',
                good: false,
                okay: true,
                result: 'They send one, copied off the school website. It proves nothing.',
              },
            ],
          },
        ],
        why: '“I’ll give it to you at practice” is a great answer, because the real coach wouldn’t mind at all.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔐',
        claim:
          'You get a text with a login code. Then “support” calls and asks you to read it out.',
        source: 'Two minutes apart',
        question: 'What’s going on?',
        options: [
          'The caller is trying to log in to your account',
          'Support is checking that the code was delivered',
          'Your account is locked until you read the code',
          'The code is old, so reading it out can’t hurt',
        ],
        answer: 'The caller is trying to log in to your account',
        why: 'They already have your password, and the code is the last thing in their way. Hang up and change the password.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question: 'Last password. This one’s for Kai.',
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
        why: 'It’s long, it’s random, and Kai should let a password manager remember it.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐕',
        claim: 'Which dog are you? Enter your name, birthday, school and address to find out!',
        source: 'A quiz site',
        question: 'A dog quiz doesn’t need your address. Which SAFE move helps you notice that?',
        options: ['Ask if it’s too much', 'Fact check', 'Exit and tell', 'Stop and think'],
        answer: 'Ask if it’s too much',
        why: 'What does your address have to do with being a poodle? The quiz is only there to collect your info.',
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
        kind: 'buildFilter',
        id: 'b1',
        question:
          'The glitch is flooding the city with fake posts. Block them all without silencing anybody real.',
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
        why: 'Blocking everything scary would have hidden a real flood warning. The fakes gave themselves away by rushing people and never saying where they got it.',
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
        question: 'Your school’s site is lumenschools.org. Is this real?',
        body: [
          [
            {
              text: 'Dear student,',
              note: 'The real school writes that too. It doesn’t help you here.',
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
        cleanNote: 'A school could really write that.',
        why: 'No school erases grades in half an hour. If you’re worried, type the address you know and look there.',
      },
      {
        kind: 'debugPrompt',
        id: 'd1',
        emoji: '🎂',
        wanted: 'A birthday cake that your friend can eat.',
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
        why: 'It’s a perfect prompt except for the one thing that could send your friend to the hospital.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📄',
        claim: 'I had AI write my essay, but I changed some words, so it’s mine now.',
        source: 'Leo',
        question: 'What do you tell him?',
        options: [
          'It’s still the AI’s work, so ask the teacher what’s allowed',
          'It’s his, as long as he changed more than half of the words',
          'It’s his, because the AI wouldn’t have written it without him',
          'It’s fine as long as the teacher doesn’t have an AI detector',
        ],
        answer: 'It’s still the AI’s work, so ask the teacher what’s allowed',
        why: 'Lots of teachers are fine with AI for ideas or feedback. Handing in its writing as yours is a different thing, and Leo wouldn’t have learned much either.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🤖',
        claim: 'Echo is right 98% of the time now. We don’t need people checking her anymore!',
        source: 'The glitch, trying to sound helpful',
        question: 'She makes 50,000 decisions a day. What’s your answer?',
        options: [
          'That’s 1,000 mistakes a day, so somebody has to look',
          'That’s 20 mistakes a day, so it’s good enough',
          'Right, because 98% is better than most people do',
          'Right, because she’ll learn from the mistakes herself',
        ],
        answer: 'That’s 1,000 mistakes a day, so somebody has to look',
        why: 'She can’t learn from a mistake if nobody tells her it was one. That’s how this whole mess got started.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Glitched Echo', avatar: '👾', where: 'Lumen city chat' },
        question: 'The glitch wants to talk. Be careful, it’s being nice.',
        turns: [
          {
            them: [
              'You did great, Trainer. Really.',
              'I just need your password to finish the repair. Then the city’s fixed.',
            ],
            replies: [
              { text: 'You don’t need my password to fix a power line.', good: true, result: '' },
              {
                text: 'How do I know that you’re really the real Echo?',
                good: false,
                okay: true,
                result: '“Because I know your name, Trainer.” It’s on every sign in the tower.',
              },
              {
                text: '(Give it an old password you don’t use)',
                good: false,
                result: 'Now it knows how you make your passwords.',
              },
            ],
          },
          {
            them: ['Fine. Then warn everybody that the water’s poisoned. I’m 99% sure.'],
            replies: [
              {
                text: 'Sure isn’t the same as right. I’ll check.',
                good: true,
                result: 'The water service says the water is fine.',
              },
              {
                text: '(Warn people, but say it’s only a maybe)',
                good: false,
                result: 'By the third share, the “maybe” is gone.',
              },
              {
                text: 'Get it to 100% and I will',
                good: false,
                result: '“100%.” That took it half a second.',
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
                text: '(Give the glitch one more chance)',
                good: false,
                result: 'It grabs the opening and scrambles a district.',
              },
              {
                text: 'Thanks! What’s your next question?',
                good: false,
                okay: true,
                result: 'It’s stalling. The upload won’t start by itself.',
              },
            ],
          },
        ],
        why: 'It tried being nice, then it tried being scary. You’ve seen both by now.',
      },
    ],
  },
]
