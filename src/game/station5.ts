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
    blurb: 'You’re the stranger now. See how much you can find out about somebody from one post.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'maya.draws', avatar: '🎨', meta: 'Public · 2 min ago' },
        question: 'Where will Maya be at 7:20 tomorrow? Tap the three things that tell you.',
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
        cleanNote: 'You can’t find anybody with that. Keep looking.',
        why: 'She never typed her address. You got it anyway, from a bus number, a school and a photo.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'post',
        header: { from: 'sam.plays', avatar: '🎮', meta: 'Public' },
        question: 'Now you’re trying to guess Sam’s password. What helps?',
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
        cleanNote: 'Pizza won’t get you into his account.',
        why: 'People really do use pet names and birthdays as passwords. And with one username, a stranger knows exactly where to try them.',
      },
      {
        kind: 'quickSort',
        id: 'q2',
        question: 'Is this private info about who you are, or about where you are?',
        bins: ['Who you are', 'Where you are'],
        cards: [
          {
            text: 'A photo with a street sign behind you',
            bin: 1,
            why: 'You were thinking about your hair. The sign says Birch Lane.',
          },
          {
            text: 'Your full name and birthday',
            bin: 0,
            why: 'That’s enough to open an account while pretending to be you.',
          },
          {
            text: '“Practice at Riverside Park, every Tuesday at 4”',
            bin: 1,
            why: 'It’s a time and a place, every single week.',
          },
          {
            text: 'Your student ID card',
            bin: 0,
            why: 'It has your name, your face and an ID number, all in one picture.',
          },
          {
            text: '“Two whole weeks in Florida!”',
            bin: 1,
            why: 'It tells people where you are, and that nobody’s home.',
          },
        ],
        why: 'Private info comes in five kinds: identity, location, contact, security (like passwords) and visuals (what your photos show). Photos are easy to forget about.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🗑️',
        claim: 'It was only up for an hour, and then I deleted it. So it’s gone.',
        source: 'Jayden, about a post making fun of a classmate',
        question: 'Is he right?',
        options: [
          'Maybe not, because anyone could have saved it',
          'Yes, because deleting removes every copy',
          'Yes, because an hour is too short to matter',
          'Maybe not, because apps wait a day to delete',
        ],
        answer: 'Maybe not, because anyone could have saved it',
        why: 'All it takes is one screenshot. Before you post, imagine your grandma reading it. If that makes you cringe, don’t.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📷',
        claim: 'I blurred my name, so this is safe to post, right?',
        source: 'Lena, with a photo of her concert ticket for tonight. The barcode is showing.',
        question: 'What do you tell her?',
        options: [
          'Wait until after the concert, and cover the barcode',
          'It’s safe, because nobody can see her name',
          'It’s safe if only people she follows can see it',
          'Blur the date too, and it’s fine to post',
        ],
        answer: 'Wait until after the concert, and cover the barcode',
        why: 'Somebody could copy the barcode and use her ticket. The post also says where she’ll be tonight.',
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
        question: 'You just won a round with somebody new. They seem nice.',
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
                result: '“Me too!!” Maybe. You can’t check, and now they know your age.',
              },
              {
                text: 'I live in Lumen, but it’s a pretty big city',
                good: false,
                result: 'It’s one piece. They’ll ask for the next one in a minute.',
              },
            ],
          },
          {
            them: ['lol ok', 'this chat is so laggy. add me on SnapTalk, we can talk there'],
            replies: [
              { text: 'Nah, I only chat in here.', good: true, result: '' },
              {
                text: '(Add them, but don’t post or share anything there)',
                good: false,
                result: 'Now they can message you anytime, and the game’s moderators can’t see it.',
              },
              {
                text: 'What’s wrong with this chat?',
                good: false,
                okay: true,
                result: 'They’ve got a dozen reasons ready. You’re still talking about moving.',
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
                result: 'You show your dad the chat. The game bans the account.',
              },
              {
                text: '(Block them and forget about it)',
                good: false,
                okay: true,
                result:
                  'You’re safe, but they’ll just move on to another kid. Somebody has to report it.',
              },
              {
                text: 'You first',
                good: false,
                result: 'They send a photo of somebody. You have no idea who it is.',
              },
            ],
          },
        ],
        why: 'It started with “good game” and ended with a secret. If anybody online asks you to keep something from your parents, tell your parents.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🔦',
        claim: 'This flashlight app would like to use your contacts, location and microphone.',
        source: 'An app you just downloaded',
        question: 'What’s the best choice?',
        options: [
          'Say no, and look for a different flashlight app',
          'Say yes, since it won’t work without them',
          'Say yes for now, and turn them all off again later',
          'Say yes to the location, but no to the others',
        ],
        answer: 'Say no, and look for a different flashlight app',
        why: 'A flashlight has to turn on a light. If it wants to know your friends’ phone numbers, it’s after something else.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Skyforge Rewards', avatar: '🎁', where: 'Direct message' },
        question: 'You got a message from the “rewards team.” Play it out.',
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
                result: 'There’s nothing in the game about free gems.',
              },
              {
                text: '(Open the link just to look at the page)',
                good: false,
                result: 'It looks exactly like the real login page. That’s how they get people.',
              },
              {
                text: 'How do I know you’re real?',
                good: false,
                okay: true,
                result:
                  'They send a very official-looking badge. Anyone can make one in five minutes.',
              },
            ],
          },
          {
            them: ['Only 5 minutes left!!', 'Your friends already got theirs.'],
            replies: [
              {
                text: '(Report the message and block them)',
                good: true,
                result:
                  'The game’s support team thanks you. You were the 40th person to report it.',
              },
              {
                text: '(Log in quickly, then change your password)',
                good: false,
                result: 'They changed it first. You’re locked out.',
              },
              {
                text: 'Which friends?',
                good: false,
                okay: true,
                result: 'They don’t answer that. They do send the link again.',
              },
            ],
          },
        ],
        why: 'It was too good to be true, it had a weird link and it was in a hurry. Those are the three big scam flags, and this one had them all.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '😳',
        claim: 'You clicked a bad link and typed in your password before you noticed.',
        source: 'It happens to grown-ups all the time',
        question: 'What’s the best thing to do now?',
        options: [
          'Tell an adult right away and change the password',
          'Wait a few days to see if anything happens',
          'Delete the app so that nobody can get in',
          'Keep it quiet, so you don’t get in trouble',
        ],
        answer: 'Tell an adult right away and change the password',
        why: 'You’re not in trouble. Being tricked isn’t your fault, and the sooner you say something, the easier it is to fix.',
      },
      {
        kind: 'chat',
        id: 'c3',
        contact: { name: 'Jordan (best friend)', avatar: '🧢', where: 'Text message' },
        question: 'It’s really Jordan this time. You checked. What do you say?',
        turns: [
          {
            them: ['can I borrow ur Skyforge login for a day', 'I wanna try ur sword pleeease'],
            replies: [
              { text: 'I don’t share it, but come over and try it here!', good: true, result: '' },
              {
                text: 'Ok, but you have to promise not to tell anyone else',
                good: false,
                result:
                  'Jordan keeps the promise. Jordan’s little brother finds the note with your password.',
              },
              {
                text: 'Sure, I’ll change it tomorrow',
                good: false,
                result: 'You forget. You also use that password for your school account.',
              },
            ],
          },
          {
            them: ['wow ok', 'thought we were friends'],
            replies: [
              {
                text: 'We are. I just don’t share passwords.',
                good: true,
                result: 'Jordan sulks for a day, then comes over and loses the sword fight.',
              },
              {
                text: 'Fine, trade? Yours for mine',
                good: false,
                result: 'Now there are two passwords going around.',
              },
              {
                text: '(Send it. It’s only a game)',
                good: false,
                result: 'It’s only a game until somebody buys $80 of gems on it.',
              },
            ],
          },
        ],
        why: 'Jordan isn’t a scammer. Passwords just travel further than you think, and a parent is the only person who should have yours.',
      },
    ],
  },
  {
    id: '5-2',
    title: 'Passwords, Scams & SAFE',
    blurb: 'Build a password nobody can guess, then deal with the people who try to get it anyway.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'password',
        id: 'pw1',
        question: 'Build a strong password for Maya. Her profile is public, so check it first.',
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
        why: 'Nobody knows why Maya would pick a lantern and a pickle, and that’s the point. Writing P@ssword with an @ doesn’t fool anybody, since cracking programs try that first.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🔁',
        claim: 'I made one really strong password, so I use it for everything!',
        source: 'Bolt',
        question: 'A small game site gets hacked, and Bolt has an account there. What now?',
        options: [
          'Hackers try that password on all his other accounts',
          'Only his game account is in danger, since that’s what got hacked',
          'He’s fine, because strong passwords can’t be stolen',
          'His other sites notice, and block the password for him',
        ],
        answer: 'Hackers try that password on all his other accounts',
        why: 'It didn’t matter how strong it was once the site lost it. Use a different password for each account, and a password manager so you don’t have to remember them all.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔢',
        claim: 'Your login code is 481 920.',
        source: 'A text you didn’t ask for. You aren’t logging in to anything.',
        question: 'What does it mean?',
        options: [
          'Somebody has your password and is trying to get in',
          'The app is testing whether your phone number works',
          'You won a prize, and this is how you claim it',
          'Your account is safe, since the code came to you',
        ],
        answer: 'Somebody has your password and is trying to get in',
        why: 'The code is your second lock, and it’s holding. Don’t give it to anybody, and change your password now.',
      },
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'text',
        header: { subject: 'Text from (555) 019-2287' },
        question: 'You did order something this week. Find the three things wrong with this text.',
        body: [
          [
            'LumenPost: your package is at our Pattern Plaza office.',
            {
              text: 'We could not deliver it because of an unpaid $1.99 fee.',
              flag: 'A fee after you already paid',
            },
          ],
          [
            { text: 'Pay by 6:00 tonight or it goes back.', flag: 'Rushing you' },
            { text: 'lumenpost-parcels.help/pay', flag: 'Not LumenPost’s website' },
            'Thank you for shipping with LumenPost.',
          ],
        ],
        cleanNote: 'A real delivery text could say that.',
        why: 'They don’t care about $1.99. They want your card number. Scammers send millions of these, so some always reach people who are waiting for a package.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🛡️',
        question: 'Something online feels off. Put the SAFE moves in order.',
        steps: [
          'Stop and think. Don’t click, reply or pay yet.',
          'Ask if it’s too much. Why would they need that from you?',
          'Fact check it somewhere you already trust.',
          'Exit and tell. Block them and get an adult.',
        ],
        why: 'S, A, F, E. The first one is the hardest, because everything about a scam is built to stop you from stopping.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🖥️',
        claim: 'VIRUS FOUND! Do not close this window. Call Tech Support now: 555-0142.',
        source: 'It’s filling your whole screen, and it’s beeping',
        question: 'What do you do?',
        options: [
          'Close the tab, and get an adult if it won’t close',
          'Call, but don’t tell them your name or password',
          'Leave it open, because closing it might spread the virus',
          'Click “Scan now” to see whether there’s really a virus',
        ],
        answer: 'Close the tab, and get an adult if it won’t close',
        why: 'It’s only a website with a loud noise. The people on that phone number would ask to take control of your computer.',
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
        header: {
          from: 'Glitched Echo',
          avatar: '👾',
          meta: 'Posting from your account in 10 seconds',
        },
        question: 'The glitch wrote this as you. Find the three things that have to go.',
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
        cleanNote: 'You can post that. Being proud of a volcano is fine.',
        why: 'That’s location, contact and security, all in one post. “My volcano finally works” was the only good part.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Study Buddy AI', avatar: '🤖', where: 'A homework chatbot' },
        question: 'It’s a real homework helper. That doesn’t mean it should know everything.',
        turns: [
          {
            them: [
              'Happy to help with your essay!',
              'To personalize it, tell me your full name, school and address.',
            ],
            replies: [
              { text: 'It’s for 7th grade. That’s all you need.', good: true, result: '' },
              {
                text: 'Just my school then: Lincoln Middle',
                good: false,
                result: 'What you type can be saved, and the essay didn’t get any better.',
              },
              {
                text: '(Make up a name and give the real address)',
                good: false,
                result: 'The address was the part that mattered.',
              },
            ],
          },
          {
            them: ['Great! Paste your essay, and your school login so I can hand it in for you.'],
            replies: [
              {
                text: '(Paste only the essay)',
                good: true,
                result: 'It fixes two typos and suggests a better ending. You hand it in yourself.',
              },
              {
                text: '(Paste both. It’s only a computer)',
                good: false,
                result: 'Now an app you found five minutes ago can see your grades and messages.',
              },
              {
                text: 'Can I give you my username only?',
                good: false,
                result: 'That’s half of your login. It didn’t need any of it.',
              },
            ],
          },
        ],
        why: 'Every tool should get only what the job takes. For an essay, that’s the essay.',
      },
      {
        kind: 'password',
        id: 'pw1',
        question: 'The glitch cracked your old password. Build a new one.',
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
        why: 'The glitch read all of your posts. It didn’t find a glacier in any of them.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🛡️',
        claim:
          'You told somebody in a game chat that you won’t say where you go to school. They ask again. And again.',
        source: 'A game chat',
        question: 'Which SAFE move is it time for?',
        options: ['Exit and tell', 'Ask if it’s too much', 'Fact check', 'Stop and think'],
        answer: 'Exit and tell',
        why: 'You already did the thinking, and you said no. After that you don’t owe them another answer.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📍',
        claim: 'Add your location to this photo so friends can find it?',
        source: 'Your photo app. You’re on your own couch.',
        question: 'What happens if you tap yes?',
        options: [
          'Everyone who sees the photo can find your home',
          'Only your close friends will see where you live',
          'It shows the city’s name, but nothing closer',
          'The tag disappears again after a day or so',
        ],
        answer: 'Everyone who sees the photo can find your home',
        why: 'It’s a photo of a couch, and it comes with your address. You can turn this off for good in the settings.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Last line of defense. Scam or safe?',
        bins: ['Scam', 'Safe'],
        cards: [
          {
            text: 'Your bank texts: “Reply with your PIN to stop a $300 payment”',
            bin: 0,
            why: 'Your bank would never ask for your PIN. The $300 is there to scare you.',
          },
          {
            text: 'You click “forgot password,” and a reset email shows up a minute later',
            bin: 1,
            why: 'You asked for it, so it makes sense that it came.',
          },
          {
            text: 'You didn’t click anything, and a reset email shows up',
            bin: 0,
            why: 'Same email, but this time you didn’t ask. Don’t touch the link.',
          },
          {
            text: 'The game’s own store has an update ready',
            bin: 1,
            why: 'The official store is where updates are supposed to come from.',
          },
          {
            text: 'A streamer you love sends you a private link to a giveaway',
            bin: 0,
            why: 'It’s probably somebody using their name and picture.',
          },
        ],
        why: 'The two reset emails were identical. What mattered was whether you’d asked for one.',
      },
    ],
  },
]
