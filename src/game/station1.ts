import type { Section } from './tasks'

/* Station 1 · The Sorting Yard. Course module 1: what AI is and how it learns.

   Part 1 (AI Spotter) finds AI in an ordinary day and names the three steps
   behind it: data, patterns, guesses. Part 2 (Spam Detective) reads real and
   fake emails, then has the player build a filter and meet its two kinds of
   mistakes. Part 3 is a timed hunt for missing, wrong and messy data. Part 4 is
   the module check-in. */

export const STATION_1_SECTIONS: Section[] = [
  {
    id: '1-0',
    title: 'AI Spotter',
    blurb: 'Plenty of gadgets are smart without being AI. Can you tell which ones had to learn?',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'Computers always follow rules. Did a person write these rules, or did it work them out from examples?',
        bins: ['It learned from examples', 'A person wrote the rules'],
        cards: [
          {
            emoji: '🔓',
            text: 'A phone that unlocks when it sees your face',
            bin: 0,
            why: 'You showed it your face from a few angles when you set it up. It learned from those pictures.',
          },
          {
            emoji: '🧮',
            text: 'A calculator that solves 4,817 × 962 instantly',
            bin: 1,
            why: 'It’s fast, but somebody programmed the steps for multiplying and it repeats them every time.',
          },
          {
            emoji: '🚪',
            text: 'Store doors that open when you walk up',
            bin: 1,
            why: 'There’s a motion sensor above the door. It would open for a shopping cart too.',
          },
          {
            emoji: '⌨️',
            text: 'A keyboard that keeps changing your friend’s name to a common word',
            bin: 0,
            why: 'It learned from tons of writing, and your friend’s name hardly ever came up in it.',
          },
          {
            emoji: '🌡️',
            text: 'A heater set to turn on at 6:00 every morning',
            bin: 1,
            why: 'Somebody picked 6:00. It’ll do that even when you’re away on vacation.',
          },
          {
            emoji: '📺',
            text: 'A streaming app that puts a new show at the top of your screen',
            bin: 0,
            why: 'It compared what you watch with what millions of other people watch.',
          },
          {
            emoji: '🔎',
            text: 'A photo app that finds every picture with a dog in it',
            bin: 0,
            why: 'Nobody can write exact steps for “dog.” It had to see a lot of them first.',
          },
          {
            emoji: '🎮',
            text: 'A game enemy that walks the same path back and forth',
            bin: 1,
            why: 'A game designer drew that path. Play it a hundred times and the enemy never changes.',
          },
        ],
        why: 'Being fast or automatic doesn’t make something AI. The learners on that list all started with a pile of examples.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'diary',
        header: { subject: "Maya's Monday" },
        question: 'Five things in Maya’s day use AI. Tap them.',
        body: [
          [
            'My alarm rang at 6:45 like it does every day.',
            {
              text: 'I held up my phone, still half asleep, and it knew it was me.',
              flag: 'Face unlock',
            },
            'The hall light came on when I walked past the sensor.',
          ],
          [
            {
              text: 'On the bus my music app played a band I’d never heard of and I loved it.',
              flag: 'Song recommendations',
            },
            'I paid with my bus card and the gate beeped.',
          ],
          [
            'In math we used calculators for the long division.',
            {
              text: 'In Spanish I typed a sentence in English and checked my translation against the app’s.',
              flag: 'Translation',
            },
          ],
          [
            {
              text: 'I texted Mom “see you” and my phone offered “soon” before I got there.',
              flag: 'Predictive text',
            },
            'The crossing light by school takes exactly 60 seconds. I’ve counted.',
          ],
          [
            {
              text: 'Dad found a fake prize email sitting in his spam folder.',
              flag: 'Spam filter',
            },
            'I set the microwave for two minutes and went to bed after a snack.',
          ],
        ],
        cleanNote: 'A person wrote the rules for that one. It never had to learn from examples.',
        why: 'The hall light and the bus gate react to you, which makes them look clever. They’re still only sensors.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🔓',
        question: 'You just got a new phone. Put face unlock in order, from setup to unlocking.',
        steps: [
          'The phone takes pictures of your face from a few angles.',
          'It works out what stays the same in all of them.',
          'The next day, somebody holds the phone up.',
          'It compares that face with what it learned.',
          'It decides whether to unlock.',
        ],
        why: 'First data, then a pattern, then a guess. That’s how pretty much every AI in this game works, including Echo.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🎧',
        claim: 'My music app must be listening to me talk. It always knows what I like.',
        source: 'Maya’s friend Leo',
        question: 'What’s a better explanation?',
        options: [
          'It found people who play the same songs Leo does',
          'It asks his friends’ phones what music he talks about',
          'Workers at the company pick new songs for each listener',
          'It plays random songs, and he only remembers the good ones',
        ],
        answer: 'It found people who play the same songs Leo does',
        why: 'If thousands of people who love Leo’s favorite songs also love some new band, there’s a decent chance he will too.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '⌨️',
        claim: 'Your friend is named Rayn. Your phone changes it to “Rain” every single time.',
        source: 'Your keyboard',
        question: 'Why does it keep doing that?',
        options: [
          '“Rain” showed up far more often in the writing it learned from',
          'Somebody programmed it to turn every name into a real word',
          'It looked up “Rayn” and decided that nobody has that name',
          'It understands the sentence and thinks you mean the weather',
        ],
        answer: '“Rain” showed up far more often in the writing it learned from',
        why: 'It’s only playing the odds. Add “Rayn” to your phone’s dictionary and it’ll quit.',
      },
    ],
  },
  {
    id: '1-1',
    title: 'The Spam Detective',
    blurb:
      'Read Echo’s mail and decide what’s fake. Then build a filter that can do it without you.',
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
        question: 'Find every clue in this email, then make the call. Check the sender too.',
        body: [
          [
            {
              text: 'Hi there,',
              note: 'Lots of real emails start that way too, so it proves nothing.',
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
              note: 'Scammers can be polite. So can everybody else.',
            },
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'To mail you a tablet they’d need your street address. The only thing they asked for was your password.',
      },
      {
        kind: 'hotspot',
        id: 'h4',
        frame: 'email',
        header: {
          from: 'Coach Reed <d.reed@lincolnms.org>',
          subject: 'URGENT!! Practice moved TODAY',
        },
        question: 'Capital letters, two exclamation points, and it says URGENT. What do you think?',
        body: [
          [{ text: 'Team,', note: 'A greeting doesn’t tell you much either way.' }],
          [
            'They’re waxing the gym floor, so practice is at 4:00 on the outdoor court.',
            'Please tell anyone who doesn’t check email.',
          ],
          ['Bring water, it’s going to be hot.', 'Tomorrow we’re back inside.'],
          ['Coach Reed'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Real' },
        cleanNote: 'That’s ordinary team news. What would a scammer get out of it?',
        why: 'Coach Reed is just excited about capital letters. The address is the school’s, and all he wants from you is to show up with water.',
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
        question: 'You do play GameZone, and its real site is gamezone.com. Is this from them?',
        body: [
          [{ text: 'Hello,', note: 'Real companies write “Hello” all the time.' }],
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
          [{ text: 'Thanks for playing!', note: 'Friendly, but anyone can type that.' }],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        cleanNote: 'A real login alert says that too. That’s why this one is hard.',
        why: 'Half of this email is copied from a real login alert. A company never needs your password though, because it runs the account.',
      },
      {
        kind: 'buildFilter',
        id: 'b1',
        question:
          'Now build the filter. Block the spam without losing any real mail. One spam email may slip by.',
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
        why: 'Blocking everyone you don’t know would catch every spam email and your new science teacher. Losing real mail is annoying, letting a scam in can be dangerous, and filters have to balance the two.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📨',
        claim: 'My filter got 100% on the emails I trained it with, so it’s finished!',
        source: 'Bolt',
        question: 'What should you tell him?',
        options: [
          'Test it on a pile of emails that it has never seen before',
          'Train it on those same emails a few more times',
          'It’s ready, because nothing scores higher than 100%',
          'Delete all of the emails it found easy, and keep only the hard ones',
        ],
        answer: 'Test it on a pile of emails that it has never seen before',
        why: 'He might have memorized the answers. You’d also do great on a quiz if you’d already seen every question.',
      },
    ],
  },
  {
    id: '1-2',
    title: 'Clean the Data',
    blurb:
      'Echo learned from data nobody checked. Find what’s missing, wrong or messy before the next upload goes out.',
    difficulty: 'Expert',
    surge: 220,
    tasks: [
      {
        kind: 'messyTable',
        id: 'm1',
        question:
          'Echo is learning animals from this table. Each animal should be in it once. Tap the four mistakes.',
        columns: ['Animal', 'Legs', 'Body', 'Can it fly?'],
        rows: [
          ['Robin', '2', 'Feathers', 'Yes'],
          ['Cat', '4', 'Fur', 'No'],
          ['Trout', '0', 'Scales', 'No'],
          ['Honeybee', '6', 'Fuzz', ''],
          ['Bat', '2', 'Feathers', 'Yes'],
          ['Cat', '4', 'Fur', 'No'],
          ['Frog', 'four', 'Smooth skin', 'No'],
        ],
        mistakes: [
          {
            cells: [
              [1, 0],
              [1, 1],
              [1, 2],
              [1, 3],
              [5, 0],
              [5, 1],
              [5, 2],
              [5, 3],
            ],
            label: 'The same cat twice',
          },
          { cells: [[3, 3]], label: 'Missing answer' },
          { cells: [[4, 2]], label: 'Bats have fur' },
          { cells: [[6, 1]], label: 'A word where the numbers go' },
        ],
        why: 'You can tell “four” means 4. To a computer they’re two different things, so the frog’s legs would get lost.',
      },
      {
        kind: 'fixLabel',
        id: 'f1',
        emoji: '🐝',
        image: '/images/samples/f1-bee.jpg',
        badLabel: 'a wasp',
        question: 'Somebody labeled this “a wasp.” What is it?',
        options: ['A bee', 'A wasp', 'A hornet', 'A fly', 'A moth'],
        answer: 'A bee',
        why: 'Wasps are smooth with a skinny waist. This one looks like it’s wearing a sweater.',
      },
      {
        kind: 'cleanSet',
        id: 'c1',
        label: 'Mammals',
        options: [
          { emoji: '🐬', name: 'a dolphin' },
          { emoji: '🦇', name: 'a bat' },
          { emoji: '🐧', name: 'a penguin' },
          { emoji: '🦔', name: 'a hedgehog' },
          { emoji: '🐊', name: 'a crocodile' },
          { emoji: '🦈', name: 'a shark' },
        ],
        oddOnes: [2, 4, 5],
        why: 'Penguins are birds, crocodiles are reptiles and sharks are fish. The bat and the dolphin look wrong, but they both feed their babies milk.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'Something is wrong with each of these data sets. Is data missing, or is it incorrect?',
        bins: ['Missing', 'Incorrect'],
        cards: [
          {
            text: 'A pet app has 5,000 photos of dogs and 12 of cats',
            bin: 0,
            why: 'Twelve cats aren’t enough to learn from. It needs more of them.',
          },
          {
            text: '200 fox photos are labeled “cat”',
            bin: 1,
            why: 'There are plenty of photos. Their labels are wrong.',
          },
          {
            text: 'A voice assistant only ever heard adults talk',
            bin: 0,
            why: 'It never heard a kid’s voice, so it may not understand yours.',
          },
          {
            text: 'A thermometer was broken all week and wrote down 110°F every day',
            bin: 1,
            why: 'The numbers are there, but none of them are true.',
          },
          {
            text: 'A map app has no roads for one side of town',
            bin: 0,
            why: 'It can’t send you down a street it has never heard of.',
          },
        ],
        why: 'It helps to know which problem you have. More data fixes the first kind, but it won’t fix wrong labels.',
      },
      {
        kind: 'fixLabel',
        id: 'f7',
        emoji: '🐋',
        image: '/images/samples/f7-whale.jpg',
        badLabel: 'a fish',
        question: 'It lives in the ocean, so somebody labeled it “a fish.” What is it?',
        options: ['A whale', 'A shark', 'A fish', 'A sea lion', 'A manatee'],
        answer: 'A whale',
        why: 'A whale has to come up for air. Whoever wrote the label only thought about where it lives.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🦊',
        claim: 'Echo learned “cat” from 1,000 photos. It turns out 200 of them were foxes.',
        source: 'The Festival uploads',
        question: 'She sees a new fox. What probably happens?',
        options: [
          'She says it’s probably a cat, and she sounds pretty sure',
          'She says it’s a fox, because 800 photos were right',
          'She notices the mistake and fixes her own labels',
          'She says she has never seen that animal before',
        ],
        answer: 'She says it’s probably a cat, and she sounds pretty sure',
        why: 'Echo can’t tell which labels were wrong. As far as she knows, some cats are orange with a pointy nose.',
      },
    ],
  },
  {
    id: '1-3',
    title: 'Beat the Glitch',
    blurb:
      'The glitch got into the Sorting Yard and mixed everything up again. Your lives are limited.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'The glitch mixed these up. Did it learn from examples, or did a person write its rules?',
        bins: ['It learned from examples', 'A person wrote the rules'],
        cards: [
          {
            emoji: '🌡️',
            text: 'A heater that noticed when your family gets home and warms up before that',
            bin: 0,
            why: 'Nobody typed in a time. It worked that out from watching.',
          },
          {
            emoji: '🚦',
            text: 'A traffic light with a sensor that turns green when a car pulls up',
            bin: 1,
            why: 'Car on the sensor, light goes green. It’s one fixed rule.',
          },
          {
            emoji: '🗺️',
            text: 'A map app that looks at past trips to guess how long yours will take',
            bin: 0,
            why: 'Nobody typed in “22 minutes.” It worked that out from thousands of earlier trips on those roads.',
          },
          {
            emoji: '🔤',
            text: 'A program that puts a list of names in ABC order',
            bin: 1,
            why: 'Alphabetical order has exact steps, so it doesn’t have to learn anything.',
          },
          {
            emoji: '📸',
            text: 'A camera that waits until everybody is smiling',
            bin: 0,
            why: 'It saw a lot of smiles before it could spot yours.',
          },
        ],
        why: 'The traffic light was the mean one. Reacting to a car isn’t the same as learning about cars.',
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
        question: 'City Power’s real address ends in lumencity.gov. Find the clues, then decide.',
        body: [
          [{ text: 'Dear neighbor,', note: 'The greeting could go either way.' }],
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
        cleanNote: 'That part matches what’s really going on in the city.',
        why: 'Scammers love real news because it makes the rest sound true. Once you read out a gift card’s numbers, the money is gone.',
      },
      {
        kind: 'messyTable',
        id: 'm1',
        question: 'The weather log feeds Echo’s forecasts. Find the three mistakes.',
        columns: ['Day', 'High', 'Sky', 'Umbrellas sold'],
        rows: [
          ['Mon', '71°F', 'Sunny', '3'],
          ['Tue', '68°F', 'Rain', '41'],
          ['Wed', '6°F', 'Cloudy', '9'],
          ['Thu', '66°F', 'Rain', ''],
          ['Fri', '70°F', 'Sunny', '4'],
          ['Sat', '65°F', 'Sunny', '44'],
        ],
        mistakes: [
          { cells: [[2, 1]], label: '6°F, in the middle of a warm week' },
          { cells: [[3, 3]], label: 'Missing number' },
          {
            cells: [
              [5, 2],
              [5, 3],
            ],
            label: '44 umbrellas on a “sunny” day',
          },
        ],
        why: 'Nothing is wrong with the word “Sunny” until you look at the umbrellas next to it. Some mistakes only show up when you compare.',
      },
      {
        kind: 'sortCrate',
        id: 's3',
        emoji: '🐧',
        image: '/images/samples/s3-penguin.jpg',
        label: 'a fish',
        question: 'The glitch labeled this “a fish.” Which crate does it go in?',
        crates: ['Fish', 'Bird', 'Mammal'],
        correctCrate: 1,
        why: 'It swims like a fish and can’t fly, but it has feathers and it hatched from an egg.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📋',
        claim:
          'A company’s AI picks who gets a job interview. It learned from ten years of hiring, and almost everyone they hired was a man.',
        source: 'A news story',
        question: 'What will it probably do?',
        options: [
          'Score women lower, because that’s the pattern it saw',
          'Treat everyone the same, because computers can’t be unfair',
          'Hire more women, so that the numbers even out',
          'Stop working, because its data isn’t balanced',
        ],
        answer: 'Score women lower, because that’s the pattern it saw',
        why: 'This really happened at a big company, and they had to shut it down. The AI copied an unfair pattern without anyone telling it to.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐶',
        claim:
          'A dog app says a chihuahua is “not a dog.” It learned from 9,000 photos of huskies and Labradors.',
        source: 'A pet app',
        question: 'What would fix it?',
        options: [
          'A few thousand photos of small dogs, like pugs and terriers',
          '9,000 more photos of huskies and Labradors',
          'Sharper versions of the photos it already has',
          'Taking out half of the photos so that it can learn a bit faster',
        ],
        answer: 'A few thousand photos of small dogs, like pugs and terriers',
        why: '9,000 is a lot of photos. They were just all of big dogs.',
      },
    ],
  },
]
