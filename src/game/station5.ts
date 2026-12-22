import type { Section } from './tasks'

/* Station 5 · Vault Gate. Course module 4: staying safe and smart.

   Part 1 (Spot the Risk) is the digital footprint: find what a post gives away
   and which kind of private info it is (identity, security, visuals, location,
   contact). Part 2 (Safe or Not?) puts the player inside chats and permission
   screens. Part 3 covers passwords, two-step codes, scams and the SAFE framework
   (Stop and think, Ask if too much, Fact check, Exit and tell). Part 4 is the
   check-in. */

export const STATION_5_SECTIONS: Section[] = [
  {
    id: '5-0',
    title: 'Spot the Risk',
    blurb: 'Posts can give away private information. Learn to spot it before a stranger does.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'maya.draws', avatar: '🎨', meta: 'Public · 2 min ago' },
        question: 'This post gives away three things a stranger could use to find Maya. Tap them.',
        body: [
          [
            'New school year, new backpack!',
            { text: 'Lincoln Middle, here I come.', flag: 'Her school' },
          ],
          [
            {
              text: 'Mom made me take a picture in front of our house, right by the big 42.',
              flag: 'Her house number',
            },
            'I look so awkward.',
          ],
          [
            {
              text: 'The 14 bus comes at 7:20, so I’m up way too early.',
              flag: 'Her daily routine',
            },
            'Wish me luck!!',
          ],
        ],
        cleanNote: 'That doesn’t help anyone find her. Keep looking.',
        why: 'Together, the school, the house number and the bus time show where Maya lives and when she leaves. She never typed her address.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'post',
        header: { from: 'sam.plays', avatar: '🎮', meta: 'Public' },
        question: 'Tap three things in this post that could help someone get into Sam’s accounts.',
        body: [
          [
            { text: 'Finally 13! March 4 is the best day of the year.', flag: 'Full birthday' },
            'Thanks for the cake, Grandma.',
          ],
          [
            { text: 'Biscuit wore a party hat and hated it.', flag: 'His dog’s name' },
            'We had pizza and played until midnight.',
          ],
          [
            'Add me in Skyforge!',
            { text: 'I’m SamR_2012 on everything.', flag: 'One username for every account' },
          ],
        ],
        cleanNote: 'That doesn’t help anyone get into his accounts.',
        why: 'Many people use birthdays and pet names as passwords. Using one username everywhere makes it easy to find all of Sam’s accounts.',
      },
      {
        kind: 'quickSort',
        id: 'q2',
        question: 'Does this tell people who you are or where you are?',
        bins: ['Who you are', 'Where you are'],
        cards: [
          {
            text: 'A photo with a street sign behind you',
            bin: 1,
            why: 'The sign shows which street you’re on.',
          },
          {
            text: 'Your full name and birthday',
            bin: 0,
            why: 'Someone could use these to pretend to be you.',
          },
          {
            text: '“Practice at Riverside Park, every Tuesday at 4”',
            bin: 1,
            why: 'It gives a place and a time, every week.',
          },
          {
            text: 'Your student ID card',
            bin: 0,
            why: 'It shows your name, your face and your ID number.',
          },
          {
            text: '“Two whole weeks in Florida!”',
            bin: 1,
            why: 'It tells people where you are, and that your home is empty.',
          },
        ],
        why: 'Private information can be your identity, your location, your contact details, your security (like passwords) or visuals (what your photos show).',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🗑️',
        claim: 'I deleted my post after an hour, so it’s gone.',
        source: 'Jayden, who posted something mean about a classmate',
        question: 'Is Jayden right?',
        options: [
          'No, because someone could have saved it',
          'Yes, because deleting it removes every copy',
          'Yes, because an hour is too short to matter',
          'No, because apps wait a day before they delete a post',
        ],
        answer: 'No, because someone could have saved it',
        why: 'Anyone could have taken a screenshot. Think before you post, because you can’t take it back completely.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📷',
        claim: 'I covered my name on my concert ticket, so it’s safe to post.',
        source: 'Lena. The concert is tonight, and the barcode is showing.',
        question: 'What should Lena do?',
        options: [
          'Cover the barcode, and wait until after the concert',
          'Post it now, because nobody can see her name',
          'Post it now, but only for people who follow her',
          'Cover the date too, and then post it now',
        ],
        answer: 'Cover the barcode, and wait until after the concert',
        why: 'Someone could copy the barcode and use her ticket. The post would also show where she’ll be tonight.',
      },
    ],
  },
  {
    id: '5-1',
    title: 'Safe or Not?',
    blurb: 'Practice real situations: strangers, apps, scams and friends. Choose the safest reply.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'xX_ShadowFox_Xx', avatar: '🦊', where: 'Skyforge in-game chat' },
        question: 'You just met this player in a game. How do you respond?',
        turns: [
          {
            them: [
              'gg that last round was insane',
              'ur really good. how old r u? where do u live?',
            ],
            replies: [
              { text: 'Haha thanks. Want to play another round?', good: true, result: '' },
              {
                text: 'I’m 12, what about you?',
                good: false,
                result: 'Now they know your age, and you can’t check theirs.',
              },
              {
                text: 'I live in Lumen, but it’s a pretty big city',
                good: false,
                result: 'Now they know your city. They’ll keep asking for more.',
              },
            ],
          },
          {
            them: ['lol ok', 'this chat is so laggy. add me on SnapTalk, we can talk there'],
            replies: [
              { text: 'No thanks, I only chat in the game.', good: true, result: '' },
              {
                text: '(Add them, but don’t post anything there)',
                good: false,
                result: 'Now they can message you anytime, and the game’s moderators can’t see it.',
              },
              {
                text: 'What’s wrong with this chat?',
                good: false,
                okay: true,
                result: 'They give you a reason and ask again.',
              },
            ],
          },
          {
            them: [
              'why r u being weird',
              'send a pic so i know ur real. and dont tell ur parents, they’ll freak out',
            ],
            replies: [
              {
                text: '(Leave, block them and tell an adult)',
                good: true,
                result: 'You show your dad the chat, and the game bans the account.',
              },
              {
                text: '(Block them and tell nobody)',
                good: false,
                okay: true,
                result:
                  'They can’t reach you now, but they can still message other kids. Tell an adult so the account gets reported.',
              },
              {
                text: 'You first',
                good: false,
                result: 'They send a photo, but you can’t tell if it’s really them.',
              },
            ],
          },
        ],
        why: 'They asked for private information, a private chat, a photo and a secret. If someone tells you to hide something from your parents, tell your parents.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🔦',
        claim: 'This flashlight app wants to use your contacts, location and microphone.',
        source: 'An app you just downloaded',
        question: 'What should you do?',
        options: [
          'Say no, and find a different flashlight app',
          'Say yes, because it needs them to work',
          'Say yes for now, and turn them off later',
          'Say yes to location, but no to the others',
        ],
        answer: 'Say no, and find a different flashlight app',
        why: 'A flashlight only needs to turn on a light. An app that asks for more may be collecting your information.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Skyforge Rewards', avatar: '🎁', where: 'Direct message' },
        question: 'This message says it’s from the game’s rewards team. What do you do?',
        turns: [
          {
            them: [
              '🎉 You’ve been picked for 10,000 free gems!',
              'Log in at skyforge-rewards.net to get them.',
            ],
            replies: [
              {
                text: '(Open the game and look for the offer there)',
                good: true,
                result: 'The game doesn’t have any offer for free gems.',
              },
              {
                text: '(Open the link to look at the page)',
                good: false,
                result:
                  'It looks just like the real login page, but it’s a copy made to steal passwords.',
              },
              {
                text: 'How do I know you’re real?',
                good: false,
                okay: true,
                result: 'They send a picture of a badge. Anyone can make one.',
              },
            ],
          },
          {
            them: ['Only 5 minutes left!!', 'Your friends already got theirs.'],
            replies: [
              {
                text: '(Report the message and block them)',
                good: true,
                result: 'The game’s support team blocks the scammer’s account.',
              },
              {
                text: '(Log in quickly, then change your password)',
                good: false,
                result: 'The scammers change it first, and you’re locked out.',
              },
              {
                text: 'Which friends?',
                good: false,
                okay: true,
                result: 'They don’t answer. They send the link again.',
              },
            ],
          },
        ],
        why: 'The prize was too good to be true, the link wasn’t the game’s website and the message rushed you. All three are signs of a scam.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '😳',
        claim: 'You opened a bad link and typed in your password before you noticed.',
        source: 'It can happen to anyone',
        question: 'What should you do now?',
        options: [
          'Tell an adult right away and change the password',
          'Wait a few days to see if anything happens',
          'Delete the app so that nobody can get in',
          'Tell nobody, so you don’t get in trouble',
        ],
        answer: 'Tell an adult right away and change the password',
        why: 'Being tricked isn’t your fault. The sooner you tell someone and change the password, the easier it is to fix.',
      },
      {
        kind: 'chat',
        id: 'c3',
        contact: { name: 'Jordan (best friend)', avatar: '🧢', where: 'Text message' },
        question: 'This really is your best friend Jordan. How do you respond?',
        turns: [
          {
            them: ['can I borrow ur Skyforge login for a day', 'I wanna try ur sword pleeease'],
            replies: [
              {
                text: 'I don’t share it, but you can come over and play here!',
                good: true,
                result: '',
              },
              {
                text: 'Ok, but promise not to tell anyone',
                good: false,
                result: 'Jordan writes it down, and Jordan’s brother finds it.',
              },
              {
                text: 'Sure, I’ll change it tomorrow',
                good: false,
                result:
                  'You forget to change it. You use the same password for your school account.',
              },
            ],
          },
          {
            them: ['wow ok', 'thought we were friends'],
            replies: [
              {
                text: 'We are. I just don’t share passwords with anyone.',
                good: true,
                result: 'Jordan understands and comes over to play.',
              },
              {
                text: 'Fine, let’s trade passwords',
                good: false,
                result: 'Now two accounts are at risk.',
              },
              {
                text: '(Send it, because it’s only a game)',
                good: false,
                result: 'Someone uses it to buy $80 of gems on your account.',
              },
            ],
          },
        ],
        why: 'Even a good friend can lose or share your password by accident. Only a parent or guardian should have it.',
      },
    ],
  },
  {
    id: '5-2',
    title: 'Passwords, Scams & SAFE',
    blurb: 'Build strong passwords, spot scams and use the four SAFE steps.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'password',
        id: 'pw1',
        question: 'Build a strong password for Maya. Don’t use anything from her public profile.',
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
          { text: 'Purple', personal: 'her favorite color' },
          { text: 'P@ssword', common: true },
          { text: '123', common: true },
          { text: 'Lantern' },
          { text: 'Pickle' },
          { text: 'Fjord' },
          { text: '#73' },
          { text: '!9' },
        ],
        maxPieces: 4,
        why: 'It’s long, it uses random words and nothing in it is about Maya. Common passwords like P@ssword are the first ones that hackers try.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🔁',
        claim: 'I made one very strong password, and I use it for everything.',
        source: 'Bolt',
        question: 'Hackers steal the passwords from one of Bolt’s game sites. What can happen?',
        options: [
          'They can try it on all of his other accounts',
          'Only his account on that one game site is in danger',
          'Nothing, because strong passwords can’t be stolen',
          'His other accounts will block the password for him',
        ],
        answer: 'They can try it on all of his other accounts',
        why: 'Use a different password for every account, so one stolen password can’t open the others. A password manager can remember them for you.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔢',
        claim: 'Your login code is 481 920.',
        source: 'A text you didn’t ask for',
        question: 'You aren’t logging in to anything. What does this text probably mean?',
        options: [
          'Someone is trying to get into your account',
          'The app is testing your phone number',
          'You won a prize, and this is the code for it',
          'Your account is safe, because you got the code',
        ],
        answer: 'Someone is trying to get into your account',
        why: 'Someone may already have your password. Don’t share the code with anyone, and change your password.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'Text from (555) 019-2287' },
        question:
          'You’re waiting for a package, and you get this text. Tap three signs that it’s a scam.',
        body: [
          [
            'LumenPost: your package is at our Pattern Plaza office.',
            {
              text: 'We could not deliver it because of an unpaid $1.99 fee.',
              flag: 'Asks for a surprise fee',
            },
          ],
          [
            { text: 'Pay by 6:00 tonight or it goes back.', flag: 'Rushing you' },
            { text: 'lumenpost-parcels.help/pay', flag: 'Not LumenPost’s website' },
            'Thank you for shipping with LumenPost.',
          ],
        ],
        cleanNote: 'A real delivery text could say that too.',
        why: 'The scammers want your card number so they can take more than $1.99. They send this text to many people, and some of them are waiting for a package.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🛡️',
        question: 'Something online seems wrong. Put the four SAFE steps in order.',
        steps: [
          'Stop and think. Don’t click, reply or pay yet.',
          'Ask if it’s too much. Do they really need that from you?',
          'Fact check it with a source you trust.',
          'Exit and tell. Block them and tell an adult.',
        ],
        why: 'The first letters spell SAFE. Stopping comes first because scams try to make you act before you think.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🖥️',
        claim: 'VIRUS FOUND! Do not close this window. Call Tech Support now: 555-0142.',
        source: 'A pop-up that fills your screen and beeps',
        question: 'What should you do?',
        options: [
          'Close the tab, and ask an adult if it won’t close',
          'Call the number, but don’t say your name',
          'Leave it open, so that the virus can’t spread',
          'Click “Scan now” to check if there’s really a virus',
        ],
        answer: 'Close the tab, and ask an adult if it won’t close',
        why: 'It’s a fake warning on a website. If you call, the scammers will ask for money or for control of your computer.',
      },
    ],
  },
  {
    id: '5-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch wants your private information. Use what you learned to stop it.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: {
          from: 'Glitched Echo',
          avatar: '👾',
          meta: 'Posting from your account in 10 seconds',
        },
        question:
          'The glitch wrote this post on your account. Tap three things you should never post.',
        body: [
          [
            'Science fair this weekend!',
            {
              text: 'I’m at table 12 in the Lincoln gym all day Saturday.',
              flag: 'Exact place and time',
            },
          ],
          [
            'My volcano finally works.',
            { text: 'Need a ride? Text me at 555-0173.', flag: 'Phone number' },
          ],
          [
            {
              text: 'And if I’m late, my stuff is in locker 212, code 14-32-8.',
              flag: 'Locker code',
            },
            'Wish me luck!',
          ],
        ],
        cleanNote: 'That’s fine to post.',
        why: 'The post gives away your location, your phone number and your locker code. The rest is safe to share.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Study Buddy AI', avatar: '🤖', where: 'A homework chatbot' },
        question: 'This homework chatbot is real, but it asks for a lot. How do you respond?',
        turns: [
          {
            them: [
              'Happy to help with your essay!',
              'To personalize it, tell me your full name, school and address.',
            ],
            replies: [
              { text: 'It’s for 7th grade. You don’t need the rest.', good: true, result: '' },
              {
                text: 'My school is Lincoln Middle',
                good: false,
                result:
                  'The chatbot can save what you type, and it doesn’t need your school to help with an essay.',
              },
              {
                text: '(Give a fake name but your real address)',
                good: false,
                result: 'Your address is private, even with a fake name.',
              },
            ],
          },
          {
            them: ['Great! Paste your essay, and your school login so I can hand it in for you.'],
            replies: [
              {
                text: '(Paste only the essay)',
                good: true,
                result:
                  'It points out two typos and a weak ending. You fix them and hand it in yourself.',
              },
              {
                text: '(Paste both, because it’s only a computer)',
                good: false,
                result: 'Now the app can see your grades and messages.',
              },
              {
                text: 'Here’s my username, but not my password',
                good: false,
                result: 'It doesn’t need any part of your login to help with an essay.',
              },
            ],
          },
        ],
        why: 'Only share what the tool needs for the task. For help with an essay, that’s the essay and your grade level.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question:
          'The glitch guessed your old password. Build a new one that it can’t guess from your posts.',
        profile: {
          name: 'You',
          facts: ['Posted your birthday: June 9', 'Posted your hamster: Nugget', 'Plays piano'],
        },
        pieces: [
          { text: 'Nugget', personal: 'your hamster’s name' },
          { text: 'June9', personal: 'your birthday' },
          { text: 'Piano', personal: 'something you posted about' },
          { text: 'qwerty', common: true },
          { text: 'Glacier' },
          { text: 'Mango' },
          { text: '%61' },
          { text: 'Zebra' },
          { text: '?8' },
        ],
        maxPieces: 4,
        why: 'It’s long and random, and nothing in it comes from your posts.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🛡️',
        claim:
          'Someone in a game chat keeps asking which school you go to. You already said no twice.',
        source: 'A game chat',
        question: 'Which SAFE step should you use now?',
        options: ['Exit and tell', 'Ask if it’s too much', 'Fact check', 'Stop and think'],
        answer: 'Exit and tell',
        why: 'You already thought about it and said no. Now leave the chat, block them and tell an adult.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📍',
        claim: 'Add your location to this photo so friends can find it?',
        source: 'A photo app, while you’re at home',
        question: 'What could happen if you tap yes?',
        options: [
          'People who see the photo could find your home',
          'Only your close friends would see where you live',
          'It would show your city, but nothing more exact',
          'The location would disappear after a day',
        ],
        answer: 'People who see the photo could find your home',
        why: 'A location tag can show exactly where the photo was taken. You can turn it off in your phone’s settings.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Is it a scam, or is it safe?',
        bins: ['Scam', 'Safe'],
        cards: [
          {
            text: 'Your bank texts: “Reply with your PIN to stop a $300 payment”',
            bin: 0,
            why: 'A bank never asks for your PIN. The $300 is there to scare you.',
          },
          {
            text: 'You click “forgot password,” and a reset email arrives a minute later',
            bin: 1,
            why: 'You asked for this email.',
          },
          {
            text: 'A password reset email arrives, but you didn’t ask for one',
            bin: 0,
            why: 'You didn’t ask for it, so don’t open the link.',
          },
          {
            text: 'The official app store has an update for your game',
            bin: 1,
            why: 'The official store is the right place to get updates.',
          },
          {
            text: 'A famous streamer sends you a private link to a giveaway',
            bin: 0,
            why: 'It’s probably a scammer using the streamer’s name and picture.',
          },
        ],
        why: 'Ask yourself if you expected the message. If you didn’t, go to the official app or website yourself.',
      },
    ],
  },
]
