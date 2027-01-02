import type { Section } from './tasks'

/* Station 1 · The Sorting Yard. Course module 1: what AI is and how it learns.

   Part 1 (AI Spotter) finds AI in an ordinary day and names the three steps
   behind it: data, patterns, guesses. Part 2 (Spam Detective) reads real and
   fake emails, then has the player build a filter and meet its two kinds of
   mistakes. Part 3 is timed: pick good training data, fix wrong labels, and tell
   missing data from wrong data. Part 4 is the module check-in. */

export const STATION_1_SECTIONS: Section[] = [
  {
    id: '1-0',
    title: 'AI Spotter',
    blurb: 'Some everyday technology uses AI and some doesn’t. Learn how to tell the difference.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'Does it use AI? AI learns from examples. Other technology only follows steps that a person wrote.',
        bins: ['Uses AI', 'Doesn’t use AI'],
        cards: [
          {
            emoji: '🔓',
            text: 'A phone that unlocks when it sees your face',
            bin: 0,
            why: 'Face unlock uses AI. It learned what your face looks like from the scans you made when you set it up.',
          },
          {
            emoji: '🧮',
            text: 'A calculator that solves 4,817 × 962 instantly',
            bin: 1,
            why: 'A calculator follows math steps that a programmer wrote. It never learns anything.',
          },
          {
            emoji: '🚪',
            text: 'Store doors that open when you walk up',
            bin: 1,
            why: 'The doors have a motion sensor. When something moves, they open.',
          },
          {
            emoji: '⌨️',
            text: 'A keyboard that guesses your next word',
            bin: 0,
            why: 'It learned which words usually come next from lots of writing.',
          },
          {
            emoji: '🌡️',
            text: 'A heater set to turn on at 6:00 every morning',
            bin: 1,
            why: 'A person picked the time. The heater turns on at 6:00 no matter what.',
          },
          {
            emoji: '📺',
            text: 'A streaming app that recommends shows you might like',
            bin: 0,
            why: 'It learns from what you watch and what people with similar taste watch.',
          },
          {
            emoji: '🔎',
            text: 'A photo app that finds every picture with a dog in it',
            bin: 0,
            why: 'It learned what dogs look like from thousands of dog photos.',
          },
          {
            emoji: '🎮',
            text: 'A game enemy that walks the same path back and forth',
            bin: 1,
            why: 'The game’s designer set that path. The enemy repeats it every time.',
          },
        ],
        why: 'AI learns from examples. The calculator, the doors, the heater and the game enemy only follow steps that a person wrote.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'diary',
        header: { subject: 'Maya’s Monday' },
        question: 'Maya used AI five times today. Tap each one.',
        body: [
          [
            'I slept through my alarm this morning.',
            {
              text: 'I grabbed my phone, and it unlocked when it saw my face.',
              flag: 'Face unlock',
            },
            'Leo had already texted to ask where I was.',
            {
              text: 'I typed “I’m on my,” and my phone suggested “way.”',
              flag: 'Predictive text',
            },
          ],
          [
            'I ran to the bus, tapped my card and found a seat.',
            {
              text: 'My music app picked a new song it thought I’d like, and I played it four times.',
              flag: 'Song recommendations',
            },
          ],
          [
            'In math we checked our long division with calculators.',
            'Then my Spanish teacher asked why I was late.',
            {
              text: 'I didn’t know how to say “I overslept,” so I had an app translate it.',
              flag: 'Translation',
            },
          ],
          [
            'After school I heated up some pizza in the microwave while Dad looked for an email from my teacher.',
            {
              text: 'His email app thought it was junk and put it in the spam folder.',
              flag: 'Spam filter',
            },
            'Tonight I’m setting two alarms.',
          ],
        ],
        cleanNote:
          'There’s no AI in that part. Look for something that learns from examples or makes a guess.',
        why: 'The phone, the music app, the translator and the spam filter all learned from examples, and then they made a guess. The alarm, the calculator and the microwave only follow set steps.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🔓',
        question: 'How does face unlock work? Put the steps in order.',
        steps: [
          'You get a new phone, and it scans your face.',
          'The phone learns the patterns in your face.',
          'The next day, you hold up the phone to unlock it.',
          'The phone sees that your face matches, and it unlocks.',
        ],
        why: 'AI works in three steps: it gets data, finds patterns and makes a guess. Here, the data is the scan of your face, and the guess is that it’s really you.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🎧',
        claim: 'My music app always knows what I like. It must be listening to me talk.',
        source: 'Maya’s friend Leo',
        question: 'How does the app know what Leo likes?',
        options: [
          'It learns from the songs that he and similar listeners play',
          'It asks his friends’ phones what music he talks about',
          'Workers at the company pick new songs for each listener',
          'It plays random songs, and he only remembers the good ones',
        ],
        answer: 'It learns from the songs that he and similar listeners play',
        why: 'The app has data on what millions of people play. If people who like the same songs as Leo also like a new band, it recommends that band to him.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '⌨️',
        claim: 'My friend’s name is Rayn, but my phone always changes it to “Rain.”',
        source: 'Maya',
        question: 'Why does the phone do that?',
        options: [
          '“Rain” is far more common in the writing it learned from',
          'Somebody programmed it to turn names into real words',
          'It looked up “Rayn” and found that nobody has that name',
          'It understands the message and thinks she means the weather',
        ],
        answer: '“Rain” is far more common in the writing it learned from',
        why: 'The keyboard picks the word it has seen most often. Maya can fix this by adding “Rayn” to her phone’s dictionary.',
      },
    ],
  },
  {
    id: '1-1',
    title: 'The Spam Detective',
    blurb: 'Find the clues in real and fake emails. Then build a spam filter.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: {
            text: 'Prize Center <winner@free-prizes-4u.biz>',
            flag: 'A made-up looking address',
          },
          subject: 'Your tablet is waiting',
        },
        question:
          'Is this email spam or real? Tap every clue, then decide. You can tap the sender too.',
        body: [
          [
            {
              text: 'Hi there,',
              note: 'Real emails start this way too, so it isn’t a clue.',
            },
            {
              text: 'Congratulations! Your email address won a brand new tablet.',
              flag: 'A prize for a contest you never entered',
            },
          ],
          [
            'We have mailed out thousands of prizes this year.',
            {
              text: 'Yours goes to the next person on the list in 10 minutes.',
              flag: 'Rushing you',
            },
          ],
          [
            {
              text: 'To confirm your address, sign in with your email password.',
              flag: 'Asks for your password',
            },
          ],
          [
            {
              text: 'Have a wonderful day!',
              note: 'Real and fake emails can both be polite, so it isn’t a clue.',
            },
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'It promises a prize, rushes you and asks for your password. No real contest needs your email password.',
      },
      {
        kind: 'hotspot',
        id: 'h4',
        frame: 'email',
        header: {
          from: 'Coach Reed <d.reed@lincolnms.org>',
          subject: 'URGENT!! Practice moved TODAY',
        },
        question: 'Is this email spam or real? Check the sender and what it asks you to do.',
        body: [
          [{ text: 'Team,', note: 'A greeting isn’t a clue.' }],
          [
            'They’re waxing the gym floor, so practice is at 4:00 on the outdoor court.',
            'Please tell anyone who doesn’t check email.',
          ],
          ['Bring water, it’s going to be hot.', 'Tomorrow we’re back inside.'],
          ['Coach Reed'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Real' },
        cleanNote: 'That’s normal team news. It doesn’t ask for anything private.',
        why: 'Capital letters can look like spam. But the address belongs to the school, and nobody asks for a password or money.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'email',
        header: {
          from: {
            text: 'GameZone Support <help@gamezone-security.co>',
            flag: 'GameZone’s real address ends in gamezone.com',
          },
          subject: 'New login to your account',
        },
        question: 'GameZone’s real website is gamezone.com. Is this email spam or real?',
        body: [
          [{ text: 'Hello,', note: 'Real companies start emails this way too.' }],
          [
            'Someone signed in to your account from a new device.',
            'If this was you, there is nothing you need to do.',
          ],
          [
            {
              text: 'If it wasn’t, reply with your username and password so we can lock the account.',
              flag: 'Asks for your login',
            },
            {
              text: 'Accounts that do not reply within 1 hour are deleted.',
              flag: 'A scary deadline',
            },
          ],
          [{ text: 'Thanks for playing!', note: 'Real and fake emails can both say this.' }],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        cleanNote: 'Real login alerts say this too.',
        why: 'The first lines copy a real login alert. The fake address and the request for your password show that it’s a scam.',
      },
      {
        kind: 'buildFilter',
        id: 'b1',
        question:
          'Build a spam filter. Block the spam, but let all the real mail through. You can miss one spam email.',
        rules: [
          'has words in ALL CAPS',
          'offers something for free',
          'comes from a sender you don’t know',
          'asks for a password or a payment',
          'has a web address full of random letters',
        ],
        mails: [
          { from: 'Mom', subject: 'WHERE ARE YOU?? Dinner is ready', spam: false, hits: [0] },
          {
            from: 'prizes@win-xq77z.biz',
            subject: 'You won a FREE phone',
            spam: true,
            hits: [0, 1, 2, 4],
          },
          {
            from: 'City Library',
            subject: 'Free comic books this Saturday',
            spam: false,
            hits: [1],
          },
          {
            from: 'bank-alert@kj3v9.net',
            subject: 'Send us your password today',
            spam: true,
            hits: [2, 3, 4],
          },
          {
            from: 'Mr. Okafor (new science teacher)',
            subject: 'Welcome to my class',
            spam: false,
            hits: [2],
          },
          {
            from: 'parcel-office@mail.com',
            subject: 'Pay $1.99 to get your package',
            spam: true,
            hits: [2, 3],
          },
          { from: 'Coach Reed', subject: 'Game moved to 5:00', spam: false, hits: [] },
          {
            from: 'best-deals@mail.com',
            subject: 'Amazing shoes, tell your friends',
            spam: true,
            hits: [2],
          },
        ],
        maxMissed: 1,
        why: 'Strict rules catch more spam, but they also block real mail, like the email from your new teacher. A good filter balances the two.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📨',
        claim: 'My filter got every training email right, so it’s finished!',
        source: 'Bolt',
        question: 'What should Bolt do next?',
        options: [
          'Test it on new emails that it has never seen',
          'Train it on the same emails a few more times',
          'Start using it, because nothing beats 100%',
          'Delete the easy emails and keep only the hard ones',
        ],
        answer: 'Test it on new emails that it has never seen',
        why: 'The filter may have memorized those emails. New emails show whether it really learned to spot spam.',
      },
    ],
  },
  {
    id: '1-2',
    title: 'Clean the Data',
    blurb: 'Echo learned from bad data. Fix the wrong labels and choose better data for her.',
    difficulty: 'Expert',
    surge: 120,
    tasks: [
      {
        kind: 'pickData',
        id: 'd1',
        question:
          'Echo has to learn what a cat looks like. Pick the 4 sets of photos she should learn from.',
        pick: 4,
        sets: [
          {
            emoji: '🐈',
            text: '500 adult cats of many breeds',
            good: true,
            note: 'Echo never saw different breeds, so she missed one.',
          },
          {
            emoji: '🐱',
            text: '500 kittens',
            good: true,
            note: 'Echo never saw a kitten, so she missed one.',
          },
          {
            emoji: '🌙',
            text: '500 cats in dark rooms',
            good: true,
            note: 'Echo never saw a photo taken in the dark, so she missed one.',
          },
          {
            emoji: '🐶',
            text: '500 dogs and foxes labeled “not a cat”',
            good: true,
            note: 'Echo never saw an animal that isn’t a cat, so she thinks a fox is one.',
          },
          {
            emoji: '🦊',
            text: '500 foxes labeled “cat”',
            good: false,
            note: 'Those labels are wrong. They taught Echo that a fox is a cat.',
          },
          {
            emoji: '📸',
            text: '500 copies of the same cat photo',
            good: false,
            note: 'Copies of one photo don’t teach Echo anything new.',
          },
        ],
        tests: [
          {
            emoji: '🐈',
            name: 'A Siamese cat',
            truth: 'Cat',
            wrong: 'Not a cat',
            needs: 0,
            breaks: [],
          },
          { emoji: '🐱', name: 'A kitten', truth: 'Cat', wrong: 'Not a cat', needs: 1, breaks: [] },
          {
            emoji: '🐈‍⬛',
            name: 'A cat at night',
            truth: 'Cat',
            wrong: 'Not a cat',
            needs: 2,
            breaks: [],
          },
          { emoji: '🦊', name: 'A fox', truth: 'Not a cat', wrong: 'Cat', needs: 3, breaks: [4] },
        ],
        why: 'Good data has correct labels and many different examples. It also shows the AI what doesn’t count, like foxes.',
      },
      {
        kind: 'fixLabel',
        id: 'f1',
        emoji: '🐝',
        image: 'images/samples/f1-bee.jpg',
        badLabel: 'a wasp',
        question: 'This photo is labeled “a wasp.” What is it really?',
        options: ['A bee', 'A wasp', 'A hornet', 'A fly', 'A moth'],
        answer: 'A bee',
        why: 'Bees are fuzzy and wasps are smooth. If nobody fixes this label, Echo will learn to call bees wasps.',
      },
      {
        kind: 'cleanSet',
        id: 'c1',
        question:
          'Echo is learning to spot happy messages. All six are labeled “happy.” Which labels are wrong?',
        options: [
          { emoji: '🎂', name: 'Best birthday ever!' },
          { emoji: '🎒', name: 'Great, I lost my homework again' },
          { emoji: '🐶', name: 'We’re getting a puppy!' },
          { emoji: '🚲', name: 'Someone took my bike' },
          { emoji: '🏆', name: 'We won the finals!' },
          { emoji: '🌧️', name: 'Our class trip got canceled' },
        ],
        oddOnes: [1, 3, 5],
        why: 'Those three aren’t happy. One of them says “great,” but it’s a joke. AI misses jokes easily, so people have to check labels like these.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Each data set has a problem. Is some data missing, or is the data wrong?',
        bins: ['Data is missing', 'Data is wrong'],
        cards: [
          {
            text: 'A pet app has 5,000 photos of dogs and 12 of cats',
            bin: 0,
            why: 'It needs more cat photos to learn what cats look like.',
          },
          {
            text: 'A pet app has 200 fox photos labeled “cat”',
            bin: 1,
            why: 'The photos are there, but their labels are wrong.',
          },
          {
            text: 'A voice assistant learned only from adult voices',
            bin: 0,
            why: 'It needs recordings of kids too.',
          },
          {
            text: 'A broken thermometer recorded 110°F every day for a week',
            bin: 1,
            why: 'The numbers are there, but they aren’t true.',
          },
          {
            text: 'A map app has no roads for one side of town',
            bin: 0,
            why: 'It needs the roads on that side of town.',
          },
        ],
        why: 'You fix missing data by collecting more. You fix wrong data by correcting it.',
      },
      {
        kind: 'fixLabel',
        id: 'f7',
        emoji: '🐋',
        image: 'images/samples/f7-whale.jpg',
        badLabel: 'a fish',
        question:
          'This photo is labeled “a fish” because the animal lives in the ocean. What is it really?',
        options: ['A whale', 'A shark', 'A fish', 'A sea lion', 'A manatee'],
        answer: 'A whale',
        why: 'Somebody guessed from the ocean and didn’t look closely. With enough labels like this one, Echo would call every whale a fish.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🦊',
        claim: 'Echo learned “cat” from 1,000 photos, but 200 of them were really foxes.',
        source: 'The Festival uploads',
        question: 'What will Echo probably do when she sees a fox?',
        options: [
          'Call it a cat, and sound sure about it',
          'Call it a fox, because 800 photos were right',
          'Notice the wrong labels and fix them herself',
          'Say that she has never seen that animal',
        ],
        answer: 'Call it a cat, and sound sure about it',
        why: 'Echo learned that some cats look like foxes. AI can’t tell when its labels are wrong, so people have to check them.',
      },
    ],
  },
  {
    id: '1-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch mixed up the Sorting Yard again. Use what you learned to beat it.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Does it use AI?',
        bins: ['Uses AI', 'Doesn’t use AI'],
        cards: [
          {
            emoji: '🌡️',
            text: 'A heater that learns when your family gets home and warms up before then',
            bin: 0,
            why: 'It learned your family’s schedule from past days.',
          },
          {
            emoji: '🚦',
            text: 'A traffic light that turns green when a car stops on its sensor',
            bin: 1,
            why: 'It follows one fixed rule: when the sensor detects a car, turn green.',
          },
          {
            emoji: '🗺️',
            text: 'A map app that predicts how long your trip will take',
            bin: 0,
            why: 'It learned from thousands of past trips on the same roads.',
          },
          {
            emoji: '🔤',
            text: 'A program that puts a list of names in ABC order',
            bin: 1,
            why: 'ABC order has fixed steps, so the program doesn’t need to learn.',
          },
          {
            emoji: '📸',
            text: 'A camera that takes the photo when everyone is smiling',
            bin: 0,
            why: 'It learned what a smile looks like from many photos.',
          },
        ],
        why: 'The traffic light reacts to cars, but it doesn’t learn from them. That’s why it doesn’t use AI.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: {
            text: 'Lumen City Power <alerts@lumen-power-help.net>',
            flag: 'The city’s address ends in lumencity.gov',
          },
          subject: 'About the blackout',
        },
        question: 'City Power’s real address ends in lumencity.gov. Is this email spam or real?',
        body: [
          [{ text: 'Dear neighbor,', note: 'A greeting isn’t a clue.' }],
          [
            'Crews are working through every district to bring the lights back.',
            {
              text: 'Homes that pay the $20 repair fee are reconnected first.',
              flag: 'A fee nobody told you about',
            },
          ],
          [
            {
              text: 'Buy a gift card and reply with the numbers on the back.',
              flag: 'Wants to be paid in gift cards',
            },
            'We are sorry for the trouble this has caused.',
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        cleanNote: 'That part is true. Crews really are fixing the lights.',
        why: 'Scammers use real news to make a fake email believable. A power company would never ask for gift cards.',
      },
      {
        kind: 'pickData',
        id: 'd1',
        question:
          'A voice assistant has to understand everyone in Lumen. Pick the 3 sets of recordings it should learn from.',
        pick: 3,
        sets: [
          {
            emoji: '🧒',
            text: '1,000 kids and teenagers talking',
            good: true,
            note: 'It never heard kids’ voices, so it didn’t understand the student.',
          },
          {
            emoji: '🌍',
            text: '1,000 people with different accents',
            good: true,
            note: 'It never heard different accents, so it didn’t understand everyone.',
          },
          {
            emoji: '🚌',
            text: '1,000 people talking in noisy places',
            good: true,
            note: 'It never heard speech with noise behind it, so it failed on the bus.',
          },
          {
            emoji: '👔',
            text: '3,000 recordings of one news reader',
            good: false,
            note: 'One person’s voice can’t teach it how everyone talks.',
          },
          {
            emoji: '📝',
            text: '1,000 recordings with the wrong words written down',
            good: false,
            note: 'The words were written down wrong, so it learned the wrong meanings.',
          },
        ],
        tests: [
          {
            emoji: '🎒',
            name: 'A sixth grader',
            truth: 'Understood',
            wrong: 'Not understood',
            needs: 0,
            breaks: [4],
          },
          {
            emoji: '✈️',
            name: 'A visitor with an accent',
            truth: 'Understood',
            wrong: 'Not understood',
            needs: 1,
            breaks: [4],
          },
          {
            emoji: '🚌',
            name: 'Someone on a loud bus',
            truth: 'Understood',
            wrong: 'Not understood',
            needs: 2,
            breaks: [4],
          },
        ],
        why: 'An AI works best for the people in its data. If a group is missing, the AI makes more mistakes with that group, and that’s bias.',
      },
      {
        kind: 'fixLabel',
        id: 's3',
        emoji: '🐧',
        image: 'images/samples/s3-penguin.jpg',
        badLabel: 'a fish',
        question: 'The glitch added this photo, labeled “a fish.” What should you do with it?',
        options: ['Keep it as it is', 'Fix the label', 'Add more copies'],
        answer: 'Fix the label',
        why: 'The photo is fine, but the label is wrong. A penguin labeled “a fish” would teach Echo the wrong thing, and copies would only make it worse.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📋',
        claim:
          'A company’s AI scores people who apply for jobs. It learned from ten years of hiring, and almost everyone hired was a man.',
        source: 'A news story',
        question: 'What will the AI probably do when women apply?',
        options: [
          'Score them lower, because of the pattern in its data',
          'Score everyone fairly, because computers aren’t biased',
          'Score them higher, so that the numbers even out',
          'Stop working, because its data isn’t balanced',
        ],
        answer: 'Score them lower, because of the pattern in its data',
        why: 'AI copies the patterns in its data, even unfair ones. This really happened at a large company, and it stopped using the tool.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐶',
        claim:
          'A dog app says a chihuahua isn’t a dog. It learned from 9,000 photos of huskies and Labradors.',
        source: 'A pet app',
        question: 'How would you fix it?',
        options: [
          'Add photos of small dogs, like pugs and terriers',
          'Add 9,000 more photos of huskies and Labradors',
          'Use sharper versions of the same photos',
          'Remove half of the photos so it learns faster',
        ],
        answer: 'Add photos of small dogs, like pugs and terriers',
        why: 'The app had plenty of photos, but only of big dogs. It needs examples of small dogs too.',
      },
    ],
  },
]
