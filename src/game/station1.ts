import type { Section } from './tasks'

/* Station 1 · The Sorting Yard. Course module 1: what AI is and how it learns.

   Part 1 (AI Spotter) finds AI in an ordinary day and names the three steps
   behind it: data, patterns, guesses. Part 2 (Spam Detective) runs those three
   steps by hand on a real inbox. Part 3 cleans up training data against the
   clock, because bad labels are where wrong answers come from. Part 4 is the
   module check-in. */

export const STATION_1_SECTIONS: Section[] = [
  {
    id: '1-0',
    title: 'AI Spotter',
    blurb:
      'You use AI a lot more than you think. Follow Maya through one Monday and count how often it shows up.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Does it learn from examples, or just follow fixed steps?',
        bins: ['Uses AI', 'No AI'],
        cards: [
          {
            emoji: '🔓',
            text: 'A phone that unlocks when it sees your face',
            bin: 0,
            why: 'When you set it up, it took a bunch of pictures of your face and learned from them.',
          },
          {
            emoji: '🧮',
            text: 'A calculator adding 48 + 37',
            bin: 1,
            why: 'It does the same math the same way every time. It hasn’t learned a thing since the day it was made.',
          },
          {
            emoji: '📺',
            text: 'A streaming app suggesting a show you might like',
            bin: 0,
            why: 'It looked at what millions of other people watched and made a guess about you.',
          },
          {
            emoji: '💡',
            text: 'A light switch',
            bin: 1,
            why: 'Flip it and the light comes on. That’s all it will ever do.',
          },
          {
            emoji: '⌨️',
            text: 'Your phone guessing the next word while you type',
            bin: 0,
            why: 'It learned which words usually come next by going through a huge pile of writing.',
          },
          {
            emoji: '⏲️',
            text: 'A microwave counting down from 30 seconds',
            bin: 1,
            why: 'It counts down the same way for everybody.',
          },
          {
            emoji: '🌐',
            text: 'An app that translates a sign from Spanish to English',
            bin: 0,
            why: 'Translation apps learned from millions of sentences that people had already translated.',
          },
          {
            emoji: '🛗',
            text: 'Elevator buttons',
            bin: 1,
            why: 'Press 5 and you go to floor 5. Somebody wired it that way and it never changes.',
          },
          {
            emoji: '📧',
            text: 'An inbox that moves junk mail to the spam folder',
            bin: 0,
            why: 'Spam filters learned what junk looks like from thousands of emails people marked as spam.',
          },
          {
            emoji: '🗺️',
            text: 'A paper map in the glove box',
            bin: 1,
            why: 'A paper map shows the same roads forever. A map app that reroutes around traffic would be AI.',
          },
        ],
        why: 'Ask yourself whether it had to learn from examples. Things that run the same steps every time, like the calculator, aren’t AI.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'diary',
        header: { subject: "Maya's Monday" },
        question: 'Tap every moment in Maya’s day where AI is doing the work. There are five.',
        body: [
          [
            '6:45. My alarm goes off.',
            { text: 'I unlock my phone just by looking at it.', flag: 'Face unlock' },
            'Mom’s toast pops up a minute later.',
          ],
          [
            {
              text: 'On the bus, my music app plays a song I’ve never heard and it’s exactly my thing.',
              flag: 'Song recommendations',
            },
            'The bus stops at every corner on the route.',
          ],
          [
            'In math we use rulers and graph paper.',
            {
              text: 'In Spanish class, an app turns my sentence into Spanish so I can check my work.',
              flag: 'Translation',
            },
          ],
          [
            {
              text: 'After school I type "see you" and my phone suggests "soon" before I finish.',
              flag: 'Predictive text',
            },
            'The crosswalk light turns green on its timer.',
          ],
          [
            {
              text: 'Dad says his inbox caught a fake prize email and hid it in spam.',
              flag: 'Spam filter',
            },
            'Before bed I set my alarm for 6:45 again.',
          ],
        ],
        cleanNote: 'Nope. Nothing there had to learn from examples.',
        why: 'The five were face unlock, the song pick, the translation app, predictive text and Dad’s spam filter. The alarm, the toaster and the crosswalk light just run on timers.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🔓',
        question: 'How does face unlock work? Put the steps in order.',
        steps: [
          'Data: when you set it up, the phone takes lots of pictures of your face.',
          'Patterns: it learns what makes your face yours, like the space between your eyes.',
          'A new face looks at the phone.',
          'Guess: it checks the new face against the pattern and decides whether to unlock.',
        ],
        why: 'The pictures are the data. What it learns about your face is the pattern, and unlocking (or staying locked) is the guess. The song app and the spam filter work the same way.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🎧',
        claim: 'Your music app plays a band you’ve never heard of, and you love it.',
        source: 'A music app',
        question: 'How did it pick that band?',
        options: [
          'It found a pattern in what you play and what similar listeners like',
          'Someone at the music company picked it for you',
          'It read your messages to see what music you talk about',
          'It chose a band at random and got lucky',
        ],
        answer: 'It found a pattern in what you play and what similar listeners like',
        why: 'Lots of people who play the songs you play also liked that band, so the app guessed you would too.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🗣️',
        claim: 'Your friend says the voice assistant “understands you just like a person does.”',
        source: 'Your friend',
        question: 'What is the voice assistant actually doing?',
        options: [
          'Matching your words to patterns it learned from tons of examples',
          'Thinking about what you said the way a person would',
          'Looking up every possible question in a giant list',
          'Waiting for a person somewhere to type an answer',
        ],
        answer: 'Matching your words to patterns it learned from tons of examples',
        why: 'Matching patterns can sound a lot like understanding. When the pattern doesn’t fit your question, you get an answer that makes no sense.',
      },
    ],
  },
  {
    id: '1-1',
    title: 'The Spam Detective',
    blurb: 'Echo’s inbox is full. Find the clues in each email, then make the call: spam or real?',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: 'Prize Center <winner@free-prizes-4u.biz>',
          subject: '🎉 CONGRATULATIONS!!! You were selected',
        },
        question: 'Tap every clue that gives this email away, then make the call.',
        body: [
          [
            { text: 'Dear Lucky Winner,', flag: 'Doesn’t use your name' },
            {
              text: 'You have been selected to win a brand new tablet!',
              flag: 'A prize you never entered for',
            },
          ],
          [
            {
              text: 'You must claim it in the next 10 minutes or it goes to someone else.',
              flag: 'Rushing you',
            },
            'We have shipped thousands of prizes this year.',
          ],
          [
            { text: 'Click here: free-prizes-4u.biz/claim', flag: 'A strange link' },
            { text: 'and enter your email password to confirm.', flag: 'Asks for your password' },
          ],
          ['Have a wonderful day!'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'A real prize would know your name, and nobody needs your email password to mail you a tablet. Spam filters learn to watch for all of this.',
      },
      {
        kind: 'hotspot',
        id: 'h2',
        frame: 'email',
        header: {
          from: 'Ms. Alvarez <m.alvarez@lincolnms.org>',
          subject: 'Science project: due Friday',
        },
        question: 'Check this one carefully. Tap anything suspicious, then make the call.',
        body: [
          ['Hi everyone,'],
          [
            'Quick reminder that your volcano project is due this Friday.',
            'Bring your model to Room 214 before first period.',
          ],
          ['The rubric is on the class page if you need it.', 'Email me if you have questions.'],
          ['Ms. Alvarez'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Real' },
        cleanNote: 'That’s a normal thing for a teacher to write. Nothing suspicious there.',
        why: 'It’s from the school’s address and it’s about a project your class really has. It doesn’t ask you for anything either. If you’d marked it as spam, you might have missed the due date.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'email',
        header: {
          from: 'Account Team <support@gamezone-security.co>',
          subject: 'Your account will be deleted',
        },
        question: 'This one is sneakier. Find the clues, then make the call.',
        body: [
          [{ text: 'Dear user,', flag: 'Generic greeting' }],
          [
            'We noticed a login to your GameZone account from a new device.',
            {
              text: 'If you do not verify within 1 hour, your account and all your items will be deleted.',
              flag: 'A scary deadline',
            },
          ],
          [
            {
              text: 'To keep your account, reply with your username and password.',
              flag: 'Asks for your login',
            },
          ],
          [
            {
              text: 'Sent from support@gamezone-security.co',
              flag: 'Not GameZone’s real address',
            },
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'Real companies never ask for your password by email, and scary deadlines are there to stop you from thinking.',
      },
      {
        kind: 'hotspot',
        id: 'h4',
        frame: 'email',
        header: {
          from: 'Coach Reed <d.reed@lincolnms.org>',
          subject: 'URGENT: practice moved today',
        },
        question: 'It says URGENT. Does that make it spam? Check it, then make the call.',
        body: [
          ['Team,'],
          [
            'The gym floor is being cleaned, so practice is moved to 4:00 at the outdoor court today.',
            'Same time tomorrow is back to normal.',
          ],
          ['Bring water. See you there.', '- Coach Reed'],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Real' },
        cleanNote: 'That’s ordinary team news. Look at who sent it and what it asks for.',
        why: 'Coaches say URGENT too. This one is from the school and tells you why practice moved. There’s no link and nothing to send back.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Now be the filter. Sort these subject lines as fast as you can.',
        bins: ['Spam', 'Real'],
        cards: [
          {
            text: 'You WON a $500 gift card!!! Claim now',
            bin: 0,
            why: 'Free money you never asked for, with three exclamation points. Definitely spam.',
          },
          {
            text: 'Notes from today’s band rehearsal',
            bin: 1,
            why: 'Boring and specific, which is what most real email looks like.',
          },
          {
            text: 'Your package could not be delivered, pay $1.99 to release it',
            bin: 0,
            why: 'Scammers ask for tiny amounts because people pay them without thinking.',
          },
          {
            text: 'Grandma’s photos from the trip',
            bin: 1,
            why: 'It’s from family and it doesn’t want anything from you.',
          },
          {
            text: 'Final warning: verify your password immediately',
            bin: 0,
            why: 'A “final warning” plus a password request means spam.',
          },
          {
            text: 'Library book due next Tuesday',
            bin: 1,
            why: 'A normal reminder with nothing to click or pay.',
          },
          {
            text: 'Make $$$ from home, no work needed',
            bin: 0,
            why: 'Nobody pays you for doing nothing. This kind of email is after your details.',
          },
          { text: 'Field trip permission slip attached', bin: 1, why: 'Normal school business.' },
        ],
        why: 'A spam filter does what you just did, except it has seen millions of examples and sorts each email in a split second.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📨',
        claim: 'A spam filter has learned from 10,000 spam emails. A brand new one arrives.',
        source: 'Your inbox',
        question: 'What does the filter do with it?',
        options: [
          'Compares it with the patterns it learned and makes a guess',
          'Looks it up on a list of every spam email ever sent',
          'Waits for you to tell it what to do',
          'Reads it and understands what the sender wants',
        ],
        answer: 'Compares it with the patterns it learned and makes a guess',
        why: 'The filter has never seen this exact email. It uses what it learned, like urgency and strange links, to make a guess.',
      },
    ],
  },
  {
    id: '1-2',
    title: 'Clean the Data',
    blurb:
      'Bad labels taught Echo wrong patterns. Fix them before the upload belt runs out of time.',
    difficulty: 'Expert',
    surge: 150,
    tasks: [
      {
        kind: 'fixLabel',
        id: 'f1',
        emoji: '🐝',
        image: '/images/samples/f1-bee.jpg',
        badLabel: 'a wasp',
        question: 'Tagged “a wasp.” Look closely. What is it?',
        options: ['A bee', 'A wasp', 'A fly', 'A hornet', 'A moth'],
        answer: 'A bee',
        why: 'It’s fuzzy and round with no skinny waist. Wasps are smooth and pinched in the middle.',
      },
      {
        kind: 'fixLabel',
        id: 'f2',
        emoji: '🦇',
        image: '/images/samples/f2-bat.jpg',
        badLabel: 'a small bird',
        question: 'Someone tagged this “a small bird” because it flies. What is it?',
        options: ['A bat', 'A small bird', 'A flying squirrel', 'An owl', 'A mouse'],
        answer: 'A bat',
        why: 'It flies, but it has fur and feeds its babies milk. Bats are mammals.',
      },
      {
        kind: 'cleanSet',
        id: 'c1',
        label: 'Pictures of dogs',
        options: [
          { emoji: '🐕', name: 'a golden retriever' },
          { emoji: '🐶', name: 'a puppy' },
          { emoji: '🐈', name: 'a cat' },
          { emoji: '🐺', name: 'a wolf' },
          { emoji: '🌭', name: 'a hot dog' },
        ],
        oddOnes: [2, 3, 4],
        why: 'The cat, the wolf and the hot dog all had to go. Yes, even the hot dog. Leave one in and Echo’s idea of a dog gets a little weirder.',
      },
      {
        kind: 'fixLabel',
        id: 'f4',
        emoji: '🕷️',
        image: '/images/samples/f4-spider.jpg',
        badLabel: 'an insect',
        question: 'Tagged “an insect.” Count before you answer. What is it?',
        options: ['A spider', 'An insect', 'A tick', 'A beetle', 'An ant'],
        answer: 'A spider',
        why: 'Count the legs and you get eight. Insects only have six, so spiders aren’t insects.',
      },
      {
        kind: 'fixLabel',
        id: 'f7',
        emoji: '🐋',
        image: '/images/samples/f7-whale.jpg',
        badLabel: 'a fish',
        question: 'It lives in the ocean, so someone tagged it “a fish.” What is it?',
        options: ['A whale', 'A fish', 'A shark', 'A dolphin', 'A seal'],
        answer: 'A whale',
        why: 'Whales breathe air and feed their calves milk. Whoever tagged it went by where it lives instead of what it is.',
      },
      {
        kind: 'cleanSet',
        id: 'c3',
        label: 'Made of metal',
        options: [
          { emoji: '🔧', name: 'a wrench' },
          { emoji: '🍴', name: 'a fork' },
          { emoji: '🔑', name: 'a key' },
          { emoji: '🪙', name: 'a coin' },
          { emoji: '🥄', name: 'a wooden spoon' },
        ],
        oddOnes: [4],
        why: 'Only the wooden spoon. Next to the fork it’s easy to miss, and a mistake nobody spots stays in the data for good.',
      },
      {
        kind: 'fixLabel',
        id: 'f6',
        emoji: '🦔',
        image: '/images/samples/f6-hedgehog.jpg',
        badLabel: 'a hairbrush',
        question: 'The tag says “a hairbrush.” What is it really?',
        options: ['A hedgehog', 'A hairbrush', 'A porcupine', 'A pinecone', 'A cactus'],
        answer: 'A hedgehog',
        why: 'Spiky and round fits a brush too, but this one has a face, a nose and little feet.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🦊',
        claim:
          'Echo learned “cat” from 1,000 photos. Nobody noticed that 200 of them were actually foxes.',
        source: 'The Festival uploads',
        question: 'What happens next time Echo sees a fox?',
        options: [
          'She may call it a cat, because the bad labels taught her to',
          'She knows it’s a fox, because 800 photos were right',
          'She refuses to answer until someone checks',
          'Nothing, because a few mistakes don’t matter to AI',
        ],
        answer: 'She may call it a cat, because the bad labels taught her to',
        why: 'Echo has no way of knowing those 200 labels were wrong. As far as she can tell, some cats are orange with pointy snouts.',
      },
    ],
  },
  {
    id: '1-3',
    title: 'Beat the Glitch',
    blurb:
      'The glitch got into the Sorting Yard and mixed everything up again. You get a few lives to fix it.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'The glitch mixed these up. AI or not?',
        bins: ['Uses AI', 'No AI'],
        cards: [
          {
            emoji: '🌡️',
            text: 'A thermostat that learns when your family is usually home',
            bin: 0,
            why: 'It notices when your family usually gets home and starts warming the house before you walk in.',
          },
          { emoji: '⏰', text: 'A digital clock', bin: 1, why: 'A clock just keeps time.' },
          {
            emoji: '📸',
            text: 'A photo app that lets you search your pictures for “beach”',
            bin: 0,
            why: 'It learned what beaches look like from labeled photos.',
          },
          {
            emoji: '🚦',
            text: 'A traffic light that changes every 60 seconds',
            bin: 1,
            why: 'It changes every 60 seconds whether anyone is waiting or not.',
          },
          {
            emoji: '🎮',
            text: 'A music app that builds a playlist from the songs you replay most',
            bin: 0,
            why: 'It learns from what you replay and guesses what you’ll want next.',
          },
          { emoji: '🔦', text: 'A flashlight', bin: 1, why: 'It turns on and it turns off.' },
        ],
        why: 'The thermostat, the photo search and the music app all got better by studying examples. The clock, the traffic light and the flashlight will do the same thing forever.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'email',
        header: {
          from: 'Lumen City Power <alerts@lumen-power-help.net>',
          subject: 'Your power will be cut tonight',
        },
        question: 'City Power says it’s cutting your lights tonight. Find the clues, then decide.',
        body: [
          [{ text: 'Hello customer,', flag: 'Generic greeting' }],
          [
            'Because of the blackout, we are checking every home.',
            {
              text: 'Pay a $20 reconnection fee with a gift card within 2 hours',
              flag: 'Gift card payment and a deadline',
            },
            'or your power stays off.',
          ],
          [
            {
              text: 'Call this number and read us the card code: 555-0199.',
              flag: 'Asks for a gift card code',
            },
          ],
        ],
        verdict: { options: ['Spam', 'Real'], answer: 'Spam' },
        why: 'Real utility companies don’t take gift cards and don’t give you two hours. Scammers love using real news, like a blackout.',
      },
      {
        kind: 'fixLabel',
        id: 'f3',
        emoji: '🍄',
        image: '/images/samples/f3-mushroom.jpg',
        badLabel: 'a plant',
        question: 'It grows out of the ground, so it got tagged “a plant.” What is it?',
        options: ['A mushroom', 'A plant', 'A flower', 'A moss', 'A root'],
        answer: 'A mushroom',
        why: 'It has no leaves and isn’t green. Mushrooms are fungi, and they feed on whatever they grow in.',
      },
      {
        kind: 'sortCrate',
        id: 's3',
        emoji: '🐧',
        image: '/images/samples/s3-penguin.jpg',
        label: 'a fish',
        question: 'The tag says “a fish.” Which crate does it really go in?',
        crates: ['Fish', 'Bird', 'Mammal'],
        correctCrate: 1,
        why: 'Penguins swim, but they breathe air, have feathers and hatch from eggs, so they’re birds.',
      },
      {
        kind: 'cleanSet',
        id: 'c2',
        label: 'Living things',
        options: [
          { emoji: '🌳', name: 'an oak tree' },
          { emoji: '🐝', name: 'a honeybee' },
          { emoji: '🍄', name: 'a mushroom' },
          { emoji: '🪨', name: 'a rock' },
          { emoji: '💧', name: 'a water drop' },
        ],
        oddOnes: [3, 4],
        why: 'The rock and the water drop. The mushroom is easy to doubt, but it grows and feeds, so it’s alive.',
      },
      {
        kind: 'fixLabel',
        id: 'f5',
        emoji: '🚲',
        image: '/images/samples/f5-bicycle.jpg',
        badLabel: 'a motorcycle',
        question: 'Two wheels, so it got tagged “a motorcycle.” What is it?',
        options: ['A bicycle', 'A motorcycle', 'A scooter', 'A moped', 'A skateboard'],
        answer: 'A bicycle',
        why: 'It has pedals and no engine. Whoever tagged it only looked at the wheels.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐶',
        claim:
          'A dog-photo AI was trained only on pictures of big dogs. It says a chihuahua is “not a dog.”',
        source: 'A pet app',
        question: 'Why did it get this wrong?',
        options: [
          'Its training data never showed it small dogs',
          'Chihuahuas confuse every AI on purpose',
          'The photo was too bright',
          'It is being careful and that is fine',
        ],
        answer: 'Its training data never showed it small dogs',
        why: 'It never saw a small dog while it was learning, so a chihuahua didn’t fit its idea of a dog. Missing examples cause mistakes the same way wrong labels do.',
      },
    ],
  },
]
