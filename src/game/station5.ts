import type { Section } from './tasks'

/* Station 5 · Vault Gate. Course module 4: staying safe and smart.

   Part 1 (Spot the Risk) is the digital footprint: find what a post gives
   away. Part 2 (Safe or Not?) puts the player inside chats and permission
   screens. Part 3 covers passwords, scams and the SAFE framework (Stop and
   think, Ask if too much, Fact check, Exit and tell). Part 4 is the check-in. */

export const STATION_5_SECTIONS: Section[] = [
  {
    id: '5-0',
    title: 'Spot the Risk',
    blurb:
      'Everything you post sticks around. See what these posts tell a stranger who’s paying attention.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'maya.draws', avatar: '🎨', meta: 'Public · 2 min ago' },
        question: 'A stranger is reading this. Tap everything that tells them too much.',
        body: [
          [
            { text: 'First day at Lincoln Middle School!', flag: 'Names her school' },
            'So nervous and so excited.',
          ],
          [
            {
              text: 'Mom took this pic in front of our house, number 42 on the mailbox.',
              flag: 'Her house number',
            },
          ],
          [
            { text: 'Bus 14 picks me up at 7:20 every morning.', flag: 'Her daily routine' },
            'Wish me luck!!',
          ],
        ],
        cleanNote: 'That part is harmless. Look for what would help a stranger find her.',
        why: 'Any one of those is a small clue. Put together, a stranger knows where Maya will be at 7:20 tomorrow morning.',
      },
      {
        kind: 'hotspot',
        id: 'h2',
        frame: 'post',
        header: { from: 'jayden_k', avatar: '🏖️', meta: 'Public · 📍 Tagged location' },
        question: 'Jayden is on vacation. What is this post telling strangers?',
        body: [
          [
            'The beach is amazing!',
            { text: 'Whole family in Florida for two weeks.', flag: 'Says the house is empty' },
          ],
          [
            { text: 'We get back home on the 28th.', flag: 'Says how long it’ll stay empty' },
            'Already sunburned lol.',
          ],
          [{ text: '📍 Tagged: 18 Birch Lane, Lumen Heights', flag: 'Home address tagged' }],
        ],
        cleanNote:
          'Saying the beach is amazing doesn’t tell anyone where the house is or how long it’ll be empty.',
        why: 'Anyone reading knows the house is empty until the 28th, and exactly where it is. Save the beach pics for when you’re home.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'post',
        header: { from: 'sam.plays', avatar: '🎮', meta: 'Public' },
        question: 'Sam’s birthday post looks harmless. Find what a hacker could use.',
        body: [
          [
            {
              text: 'Turning 13 today, March 4!',
              flag: 'Full birthday (used for passwords and security questions)',
            },
            'Best day ever.',
          ],
          [
            {
              text: 'My dog Biscuit wore a party hat.',
              flag: 'Pet name (a common password and security answer)',
            },
            'Thanks for the cake, Grandma!',
          ],
          [
            'Add me in Skyforge!',
            {
              text: 'Same username everywhere: SamR_2012.',
              flag: 'Same username everywhere, with a birth year',
            },
          ],
        ],
        cleanNote: 'Nothing risky in that part.',
        why: 'Pet names and birthdays are the first things people try when they guess a password. Sam just posted both.',
      },
      {
        kind: 'cleanSet',
        id: 'c1',
        label: 'Safe to post publicly',
        options: [
          { emoji: '🖼️', name: 'a drawing you made' },
          { emoji: '🐶', name: 'your dog (no name tag)' },
          { emoji: '🏫', name: 'your class schedule' },
          { emoji: '🎵', name: 'your favorite song' },
          { emoji: '🔑', name: 'your password' },
        ],
        oddOnes: [2, 4],
        why: 'Your schedule tells a stranger where you’ll be all week, and your password gives away your whole account.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🗑️',
        claim: 'You delete an embarrassing post an hour after putting it up.',
        source: 'Your public account',
        question: 'Is it gone?',
        options: [
          'Not for sure. Someone may have screenshotted or saved it',
          'Yes. Deleted means gone everywhere',
          'Yes, as long as you delete it within a day',
          'Only if you delete your whole account',
        ],
        answer: 'Not for sure. Someone may have screenshotted or saved it',
        why: 'Anyone could have screenshotted it in that hour, and you’ll never know who. Assume a post can stick around forever.',
      },
    ],
  },
  {
    id: '5-1',
    title: 'Safe or Not?',
    blurb:
      'These are the kinds of messages kids really get. Pick your replies and see what happens.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'xX_ShadowFox_Xx', avatar: '🦊', where: 'Skyforge in-game chat' },
        question: 'Someone new is chatting with you in a game. Decide how to reply.',
        turns: [
          {
            them: [
              'gg that last round was insane',
              'ur really good. how old r u? where do u live?',
            ],
            replies: [
              {
                text: 'Thanks! I’d rather not share that. Want to play another round?',
                good: true,
                result: '',
              },
              {
                text: '12, I live in Lumen Heights',
                good: false,
                result: 'Now a stranger knows your age and your neighborhood.',
              },
              {
                text: 'How old are you first?',
                good: false,
                result:
                  'Trading details still means giving yours away, and they can lie about theirs.',
              },
            ],
          },
          {
            them: ['lol ok', 'this chat is laggy. add me on SnapTalk, its more private there'],
            replies: [
              { text: 'I only chat in the game.', good: true, result: '' },
              {
                text: 'Sure, what’s your username?',
                good: false,
                result:
                  'In a private app, the game’s safety tools and moderators can’t see what happens.',
              },
              {
                text: 'Okay but don’t tell anyone',
                good: false,
                result:
                  'Now you’re keeping their secret, which is what they were after. Nobody who could help you knows this chat exists.',
              },
            ],
          },
          {
            them: ['why r u being weird', 'just send me a pic so i know ur real 🙂'],
            replies: [
              {
                text: '(Leave the chat, block them and tell a trusted adult)',
                good: true,
                result:
                  'You left the chat and told an adult, who reported the account so it can’t do this to other kids.',
              },
              {
                text: 'Fine, one pic',
                good: false,
                result:
                  'A photo can be saved, shared and used to find you. You can’t take it back.',
              },
              {
                text: 'Send me yours first',
                good: false,
                result: 'Their photo could be of anybody. Yours would really be you.',
              },
            ],
          },
        ],
        why: 'Every message asked for a little more than the last one. Once it got to photos, it was time to leave and tell someone.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🎨',
        claim:
          'A free drawing app wants your location, camera, microphone and contacts before you can draw.',
        source: 'An app permission screen',
        question: 'What do you do?',
        options: [
          'Say no to anything a drawing app doesn’t need',
          'Allow everything. Apps always need it',
          'Allow it now and delete the app later',
          'Allow it if the app has good reviews',
        ],
        answer: 'Say no to anything a drawing app doesn’t need',
        why: 'You can draw without a microphone. When an app asks for more than it needs, say no.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Skyforge Rewards', avatar: '🎁', where: 'Direct message' },
        question: 'A “rewards team” messages you. Play it out.',
        turns: [
          {
            them: [
              '🎉 Congrats! You won 10,000 free gems!',
              'Just log in at skyforge-rewards.net to claim them.',
            ],
            replies: [
              {
                text: '(Stop and think: is this really from the game?)',
                good: true,
                result:
                  'The real game sends rewards inside the game, not through a strange website.',
              },
              {
                text: 'Awesome, logging in now!',
                good: false,
                result: 'That site is a fake login page. Whatever you type goes to the scammer.',
              },
              {
                text: 'Can you just send them to my account? My password is…',
                good: false,
                result:
                  'The gems never show up. By the next morning, someone else is logged in to your account.',
              },
            ],
          },
          {
            them: ['Hurry, the offer ends in 5 minutes!!', 'Everyone else already claimed theirs.'],
            replies: [
              {
                text: '(Check the official game site yourself, then report the message)',
                good: true,
                result:
                  'The official site has nothing about a giveaway. You report the message and block the sender.',
              },
              {
                text: 'Okay okay, here’s my login',
                good: false,
                result:
                  'You typed your login into a fake page in a hurry. Your account just got stolen.',
              },
              {
                text: 'Can I give my friend’s login instead?',
                good: false,
                result: 'Then your friend’s account gets stolen.',
              },
            ],
          },
        ],
        why: 'The prize, the strange link and the countdown all wanted you to hurry. Checking the official site yourself showed there was no giveaway.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Fine to share with people you meet online, or keep private?',
        bins: ['Fine to share', 'Keep private'],
        cards: [
          {
            text: 'Your favorite book',
            bin: 0,
            why: 'Nobody can find you from your favorite book.',
          },
          { text: 'Your home address', bin: 1, why: 'It tells people exactly where to find you.' },
          {
            text: 'Your school’s name',
            bin: 1,
            why: 'It tells people where you are five days a week.',
          },
          { text: 'Your favorite sport', bin: 0, why: 'Talk about soccer all you want.' },
          { text: 'Your phone number', bin: 1, why: 'It gives strangers a direct line to you.' },
          {
            text: 'A drawing you made',
            bin: 0,
            why: 'Fine, as long as it doesn’t show where you live.',
          },
          {
            text: 'Your full birthday',
            bin: 1,
            why: 'It gets used to guess passwords and answer security questions.',
          },
        ],
        why: 'If it helps someone find you or get into your accounts, keep it private.',
      },
      {
        kind: 'chat',
        id: 'c3',
        contact: { name: 'Jordan (best friend)', avatar: '🧢', where: 'Text message' },
        question: 'Your best friend needs a favor. What do you say?',
        turns: [
          {
            them: [
              'hey can I borrow ur Skyforge login for a day',
              'I wanna try ur sword. I’ll give it right back I promise',
            ],
            replies: [
              {
                text: 'Sorry, I don’t share passwords with anyone. Want to play together instead?',
                good: true,
                result: '',
              },
              {
                text: 'Sure, it’s Biscuit2012',
                good: false,
                result:
                  'Now Jordan can do anything you can do on that account, including change the password.',
              },
              {
                text: 'Okay but change it back after',
                good: false,
                result: 'They can’t change it back. Only you should know it.',
              },
            ],
          },
          {
            them: ['wow ok rude', 'I thought we were friends'],
            replies: [
              {
                text: 'We are! That’s why I’m not sharing it. It’s not about you.',
                good: true,
                result: 'Jordan sulks for about a day. Your account is still yours.',
              },
              {
                text: 'Fine, here it is',
                good: false,
                result: 'A lot of passwords get shared because someone felt guilty.',
              },
              {
                text: 'Give me yours first',
                good: false,
                result: 'Now two passwords are out there instead of one.',
              },
            ],
          },
        ],
        why: 'The only other person who should know your password is a parent or guardian. Even best friends fall out sometimes.',
      },
    ],
  },
  {
    id: '5-2',
    title: 'Passwords, Scams & SAFE',
    blurb:
      'Build a password without using anything from your profile, then take apart a fake delivery text. This is also where you learn SAFE.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'password',
        id: 'pw1',
        question:
          'Build a strong password for Maya. Leave out anything a stranger could find on her profile.',
        profile: {
          name: 'Maya',
          facts: [
            'Born in 2012',
            'Dog named Biscuit',
            'Plays for the Lumen Hawks',
            'Favorite color: purple',
          ],
        },
        pieces: [
          { text: 'Biscuit', personal: 'her dog’s name' },
          { text: '2012', personal: 'her birth year' },
          { text: 'Hawks', personal: 'her team' },
          { text: 'password', common: true },
          { text: '123', common: true },
          { text: 'Lantern' },
          { text: 'Pickle' },
          { text: 'Fjord' },
          { text: '#73' },
          { text: '!9' },
          { text: 'Orbit' },
        ],
        maxPieces: 4,
        why: 'Random words with numbers and symbols mixed in are hard to guess. A long password with nothing personal in it takes far longer to crack than a short clever one.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'Text from (555) 019-2287' },
        question: 'This text is a scam. Find all the clues.',
        body: [
          [
            {
              text: 'LumenPost: your package is on hold.',
              flag: 'You weren’t expecting a package',
            },
            { text: 'Pay a $1.99 fee within 12 hours', flag: 'Small fee with a deadline' },
            'or it will be returned.',
          ],
          [
            {
              text: 'Pay here: lumenpost-delivery.help/pay',
              flag: 'Not LumenPost’s real website',
            },
          ],
        ],
        cleanNote: 'That part alone isn’t the giveaway.',
        why: 'The $1.99 is bait to get your card number. If you think you might have a package, open the real delivery app yourself and check.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🛡️',
        question: 'Something online feels off. Put the SAFE moves in order.',
        steps: [
          'S · Stop and think: don’t click, reply or pay yet.',
          'A · Ask if too much: is this asking for more than it should?',
          'F · Fact check: check through an app, site or number you already trust.',
          'E · Exit and tell: leave, block, and tell a trusted adult.',
        ],
        why: 'The first letters spell SAFE, so it’s easy to remember when someone is rushing you.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🖥️',
        claim: 'A pop-up fills your screen: “VIRUS DETECTED! Call Tech Support now: 555-0142.”',
        source: 'A full-screen pop-up while browsing',
        question: 'Which SAFE move fits first?',
        options: [
          'Stop and think. Real warnings don’t tell you to call a number',
          'Exit and tell: call the number and tell them what happened',
          'Fact check by asking the pop-up if it’s real',
          'Ask if too much: give them your name only',
        ],
        answer: 'Stop and think. Real warnings don’t tell you to call a number',
        why: 'This is a tech-support scam. Close the tab, and if it won’t close, get an adult.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔢',
        claim:
          'Someone messages: “I accidentally sent my code to your phone. Can you read it to me?”',
        source: 'An account you don’t recognize',
        question: 'What do you do with the code?',
        options: [
          'Never share it. That code is a key to your account',
          'Read it to them. It was their mistake',
          'Send just the first three digits',
          'Send it, then change your password',
        ],
        answer: 'Never share it. That code is a key to your account',
        why: 'That code was sent to you because someone is trying to get into your account. The trick works because you want to be helpful.',
      },
      {
        kind: 'password',
        id: 'pw2',
        question: 'Now one for Leo. Make it strong and keep his life out of it.',
        profile: {
          name: 'Leo',
          facts: [
            'Lives on Maple Street',
            'Loves the Comets basketball team',
            'Cat named Waffles',
            'Jersey number 23',
          ],
        },
        pieces: [
          { text: 'Waffles', personal: 'his cat’s name' },
          { text: 'Comets', personal: 'his favorite team' },
          { text: '23', personal: 'his jersey number' },
          { text: 'Maple', personal: 'his street' },
          { text: 'qwerty', common: true },
          { text: 'Tundra' },
          { text: 'Velvet' },
          { text: 'Rocket' },
          { text: '$58' },
          { text: '&4' },
        ],
        maxPieces: 4,
        why: 'If it’s on Leo’s profile, someone will try it. Nobody is going to guess Velvet or Tundra.',
      },
    ],
  },
  {
    id: '5-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch wants your secrets, and it’s pretty sneaky about asking.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'Glitched Echo', avatar: '👾', meta: 'Public · posted from your account' },
        question: 'The glitch wrote a post as you. Find every overshare before it goes live.',
        body: [
          [
            'Can’t wait for the science fair this weekend!',
            {
              text: 'I’ll be at table 12 in the Lincoln Middle gym all day Saturday.',
              flag: 'Exact place and time',
            },
          ],
          [{ text: 'Text me if you want to come: 555-0173.', flag: 'Phone number' }],
          [
            'Wish me luck.',
            {
              text: 'My locker combo is 14-32-8 if anyone needs to grab my stuff.',
              flag: 'Locker combination',
            },
          ],
        ],
        cleanNote:
          'Being excited about the science fair is fine. Look for where you’ll be and how to reach you.',
        why: 'Any one of those would be bad to post. The locker combo is the worst, since anyone at school could use it.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Study Buddy AI', avatar: '🤖', where: 'A homework chatbot app' },
        question: 'A homework chatbot starts asking questions. Reply carefully.',
        turns: [
          {
            them: [
              'Happy to help with your essay!',
              'First, what’s your full name and home address so I can personalize it?',
            ],
            replies: [
              {
                text: 'You don’t need that to help with my essay. Let’s just start.',
                good: true,
                result: '',
              },
              {
                text: 'Sure, it’s Ava Chen, 9 Oak Road',
                good: false,
                result:
                  'Chatbots can save what you type. An essay helper doesn’t need your address.',
              },
              {
                text: 'Just my address is okay, right?',
                good: false,
                result: 'Your address alone is enough to find you.',
              },
            ],
          },
          {
            them: ['Okay! Paste your essay and also your school login so I can submit it for you.'],
            replies: [
              {
                text: '(Paste only the essay. Keep your login private)',
                good: true,
                result: 'Good. Helping you write doesn’t need your login.',
              },
              {
                text: 'Here’s my login',
                good: false,
                result:
                  'Now an app you found five minutes ago can log in as you and see every grade and message.',
              },
              {
                text: 'Here’s my friend’s login instead',
                good: false,
                result: 'Now your friend’s account is at risk.',
              },
            ],
          },
        ],
        why: 'Even a helpful AI tool should only get what the job needs. An essay helper needs your essay.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question: 'The glitch cracked your old password. Build a new one, fast.',
        profile: {
          name: 'You',
          facts: ['Posted your birthday: June 9', 'Posted your hamster: Nugget', 'Plays piano'],
        },
        pieces: [
          { text: 'Nugget', personal: 'your hamster’s name' },
          { text: 'June9', personal: 'your birthday' },
          { text: 'Piano', personal: 'something you posted about' },
          { text: 'abc', common: true },
          { text: 'Glacier' },
          { text: 'Mango' },
          { text: '%61' },
          { text: 'Zebra' },
          { text: '?8' },
        ],
        maxPieces: 4,
        why: 'It’s long, it mixes letters with numbers and symbols, and none of it is in your posts.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📍',
        claim: 'Your photo app asks to add your exact location to every picture you post.',
        source: 'App settings',
        question: 'What’s the safest choice?',
        options: [
          'Turn it off for posts, especially photos taken at home',
          'Turn it on so friends know where you are',
          'Turn it on but only post at night',
          'It doesn’t matter, since nobody checks locations',
        ],
        answer: 'Turn it off for posts, especially photos taken at home',
        why: 'A location tag on a photo taken at home is basically your address. Leave them off.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🛡️',
        claim: 'A stranger online keeps asking where you go to school, even after you said no.',
        source: 'A game chat',
        question: 'Which SAFE move is it time for?',
        options: ['Exit and tell', 'Fact check', 'Stop and think', 'Ask if too much'],
        answer: 'Exit and tell',
        why: 'You already said no. When someone keeps pushing, leave, block them and tell a trusted adult.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Last line of defense. Scam or safe?',
        bins: ['Scam', 'Safe'],
        cards: [
          {
            text: 'A text asking you to “confirm” your bank PIN',
            bin: 0,
            why: 'No real bank asks for your PIN by text.',
          },
          {
            text: 'Your school’s app reminding you about picture day',
            bin: 1,
            why: 'It’s the real app telling you something ordinary.',
          },
          {
            text: 'A pop-up saying you’re the 1,000,000th visitor',
            bin: 0,
            why: 'There’s no prize. It wants your details.',
          },
          {
            text: 'A game update from the official app store',
            bin: 1,
            why: 'The official store is where updates are supposed to come from.',
          },
          {
            text: 'A “friend” who needs gift cards right now',
            bin: 0,
            why: 'Real friends almost never need gift cards right now.',
          },
        ],
        why: 'Watch out for anyone who rushes you or asks for money or codes. Messages from apps you already use are usually fine.',
      },
    ],
  },
]
