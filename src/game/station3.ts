import type { Section } from './tasks'

/* Station 3 · Signal Square. Checking AI's answers and the claims around them.

   This station has no course module of its own. It pulls together "why AI
   gets things wrong" (module 1) and the fake voices, edited photos and
   pressure tricks from module 4, and turns them into habits: who said it,
   can I check it, and why is it rushing me. Part 4 is the check-in. */

export const STATION_3_SECTIONS: Section[] = [
  {
    id: '3-0',
    title: 'Who’s Talking?',
    blurb:
      'Messages are flooding into the square. Before you believe one, find out where it came from.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Can you lean on this source, or should you check it first?',
        bins: ['Pretty reliable', 'Check it first'],
        cards: [
          {
            emoji: '🏫',
            text: 'An announcement on your school’s own website',
            bin: 0,
            why: 'It comes straight from the people who make the decision.',
          },
          {
            emoji: '📱',
            text: 'A screenshot with no date and no link',
            bin: 1,
            why: 'Screenshots are easy to edit and you can’t see where they came from.',
          },
          {
            emoji: '🤖',
            text: 'A chatbot’s answer with no sources',
            bin: 1,
            why: 'Chatbots can make things up and sound sure while they do it.',
          },
          {
            emoji: '📚',
            text: 'Your science textbook',
            bin: 0,
            why: 'Experts wrote it and editors checked it.',
          },
          {
            emoji: '💬',
            text: '“My cousin’s friend said…”',
            bin: 1,
            why: 'By the time a story gets through two people, who knows what changed.',
          },
          {
            emoji: '🌦️',
            text: 'The national weather service',
            bin: 0,
            why: 'It updates from real measurements every hour.',
          },
          {
            emoji: '🎥',
            text: 'A viral video with no date and no original poster',
            bin: 1,
            why: 'Without the original, you can’t tell when, where or even if it happened.',
          },
        ],
        why: 'Before you believe something, ask who made it and whether they’d really know.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🍪',
        claim: '“Our cookies are the healthiest snack in the world!”',
        source: 'An ad paid for by the cookie company',
        question: 'What’s the problem with this source?',
        options: [
          'They make money if you believe it, so check with someone who doesn’t',
          'Nothing. Companies know their own products best',
          'Ads are always lies',
          'It’s fine because lots of people buy them',
        ],
        answer: 'They make money if you believe it, so check with someone who doesn’t',
        why: 'Ads aren’t always lying, but a source that gains from a claim shouldn’t be the only one you trust.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📰',
        claim: 'A screenshot says school is canceled tomorrow.',
        source: 'Forwarded in a group chat. No link, no date.',
        question: 'What’s the best next step?',
        options: [
          'Look for the announcement on the school’s website',
          'Believe it, because it looks official',
          'Forward it so everyone knows sooner',
          'Zoom in to check the font',
        ],
        answer: 'Look for the announcement on the school’s website',
        why: 'Go to the source. If the school really canceled, it’ll be on their site.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '💬',
        claim: '“The city is making everyone pay for rooftop gardens next month.”',
        source: 'A friend who heard it from someone else',
        question: 'Lots of people are repeating it now. Is it true?',
        options: [
          'You don’t know yet. Repeating a story doesn’t make it true',
          'Yes, because so many people are saying it',
          'Yes, because a friend wouldn’t lie',
          'No, because all rumors are false',
        ],
        answer: 'You don’t know yet. Repeating a story doesn’t make it true',
        why: 'Repeating a rumor doesn’t add proof, no matter how many people do it. Look for the city’s own announcement.',
      },
      {
        kind: 'judgeClaim',
        id: 'j4',
        emoji: '🌧️',
        claim: 'Rain at 3:00 this afternoon.',
        source: 'The Lumen weather service, updated every hour from real readings',
        question: 'Should you bring an umbrella?',
        options: [
          'Yes. This source checks itself and updates often',
          'No. Forecasts are never right',
          'Only if your friends say so too',
          'Only if it’s already raining',
        ],
        answer: 'Yes. This source checks itself and updates often',
        why: 'You don’t have to doubt everything. A forecast that updates from real readings every hour has earned some trust.',
      },
    ],
  },
  {
    id: '3-1',
    title: 'Catch the Made-Up Fact',
    blurb:
      'A chatbot wrote these answers, and somewhere in each one it made something up. Find the line that isn’t true.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Tell me about the first moon landing.', from: 'Chatbot' },
        question: 'One sentence in this answer is made up. Tap it.',
        body: [
          [
            'Apollo 11 landed on the Moon on July 20, 1969.',
            'Neil Armstrong was the first person to step onto the surface, followed by Buzz Aldrin.',
          ],
          [
            'Michael Collins stayed in orbit around the Moon in the command module.',
            {
              text: 'The astronauts camped on the Moon for three weeks before flying home.',
              flag: 'Made up. They were on the surface for less than a day',
            },
          ],
        ],
        cleanNote: 'That part is true. You can check it in any encyclopedia.',
        why: 'The made-up line sounds just as confident as the true ones. When an AI invents something like that, it’s called a hallucination.',
      },
      {
        kind: 'hotspot',
        id: 'h2',
        frame: 'answer',
        header: { subject: 'Recommend award-winning books for my report.', from: 'Chatbot' },
        question: 'One of these books doesn’t exist. Find it.',
        body: [
          ['Here are three great choices:'],
          ['"Holes" by Louis Sachar won the Newbery Medal in 1999.'],
          ['"Hatchet" by Gary Paulsen is a survival story about a boy alone in the woods.'],
          [
            {
              text: '"The Lighthouse of Mars" by J. R. Vale won the Newbery Medal in 2011.',
              flag: 'Invented book and award',
            },
          ],
        ],
        cleanNote: 'That one is real. You could find it in a library catalog.',
        why: 'Chatbots invent books all the time, and quotes and websites too. Look a book up in the library catalog before it goes in your report.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'answer',
        header: { subject: 'Give me some octopus facts for science class.', from: 'Chatbot' },
        question: 'Two of these facts are wrong. Find both.',
        body: [
          ['Octopuses have three hearts.', 'Their blood is blue.'],
          [
            {
              text: 'Most octopuses live for about 50 years.',
              flag: 'Wrong. Most live 1 to 2 years',
            },
            'They can change color to blend in.',
          ],
          [
            {
              text: 'In 2019, Harvard scientists proved octopuses can read simple words.',
              flag: 'Invented study',
            },
          ],
        ],
        cleanNote: 'That one checks out, strange as it sounds.',
        why: 'Three hearts sounds fake, but it’s true. Fifty years sounds believable, but most octopuses only live a year or two. You can’t go by what sounds right.',
      },
      {
        kind: 'hotspot',
        id: 'h4',
        frame: 'answer',
        header: {
          subject:
            'Summarize this: “The city council voted to ban phones in classrooms, starting in the fall.”',
          from: 'Chatbot',
        },
        question: 'Compare the summary with the original. Tap the part it got wrong.',
        body: [
          [
            'The city council voted on a new rule about phones in classrooms.',
            {
              text: 'Under the rule, students may use phones in every class.',
              flag: 'Flipped “ban” into “allow”',
            },
            'The rule starts in the fall.',
          ],
        ],
        cleanNote: 'That matches the original.',
        why: 'Changing one word flipped the whole meaning. If it matters, read the original.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🧮',
        claim: 'A chatbot says 12 × 12 = 124.',
        source: 'A chatbot helping with math homework',
        question: 'How do you check it?',
        options: [
          'Work it out yourself: 12 × 12 = 144',
          'Ask the same chatbot again and use the new answer',
          'Trust it, because computers are good at math',
          'Use it anyway. 124 is close enough',
        ],
        answer: 'Work it out yourself: 12 × 12 = 144',
        why: 'Chatbots predict text, so they can slip on math. When you can work something out yourself, do that.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔗',
        claim: 'A chatbot backs up its answer with a link that looks real.',
        source: 'A chatbot',
        question: 'Does the link prove it?',
        options: [
          'Not until you open it and see the page says the same thing',
          'Yes, because it has a link',
          'Yes, if the link ends in .com',
          'No. Links are never useful',
        ],
        answer: 'Not until you open it and see the page says the same thing',
        why: 'Chatbots invent links too. Open it and make sure the page exists and says what the chatbot claims.',
      },
    ],
  },
  {
    id: '3-2',
    title: 'The Pressure Trap',
    blurb:
      'A voice that sounds like Mom, a friend who suddenly needs a code, an uncle on video who isn’t really there. Answer the way you would in real life.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'TruthNews247', avatar: '📢', meta: 'Posted 4 min ago · 12K shares' },
        question: 'This post wants you to share it fast. Find every trick it uses.',
        body: [
          [{ text: 'BREAKING!!!', flag: 'Shouting to get attention' }],
          [
            {
              text: 'Scientists say the Lumen water supply is poisoned.',
              flag: 'Which scientists? No names',
            },
            'Photos from the reservoir below.',
          ],
          [
            {
              text: 'The government is hiding it. Share before they delete this!',
              flag: 'Rushing you to share',
            },
          ],
          [
            {
              text: 'Not one news station is reporting it. That’s how you know it’s true.',
              flag: 'Turns missing proof into “proof”',
            },
          ],
        ],
        cleanNote:
          'That part on its own isn’t a trick. Look for what pushes you to act without checking.',
        why: 'Poisoned water would be on every news site within an hour. A post that says only it knows the truth and you have to share right now is a fake trying to spread.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '🎙️', where: 'Voice message, then texts' },
        question: 'A voice message sounds exactly like your mom. Decide what to do.',
        turns: [
          {
            them: [
              '🔊 “Hi sweetie, it’s Mom. My phone broke so I’m on a friend’s. I need you to send $200 to this account for me, okay? It’s urgent.”',
            ],
            replies: [
              {
                text: '(Stop. Call Mom on the number you already have)',
                good: true,
                result: 'Mom picks up at work. Her phone is fine and she never sent anything.',
              },
              {
                text: 'Okay Mom, sending it now',
                good: false,
                result:
                  'The voice was made with AI from a video your mom posted. The money is gone.',
              },
              {
                text: 'Is this really you?',
                good: false,
                result: 'The scammer just says yes. Asking the same number can’t prove anything.',
              },
            ],
          },
          {
            them: ['why did u call my old number??', 'just send it, I’ll explain later'],
            replies: [
              {
                text: '(Stop replying, block the number and show Mom the messages)',
                good: true,
                result: 'Mom reports it. You checked through a number you already trusted.',
              },
              {
                text: 'Sorry! Sending half now',
                good: false,
                result: 'You send $100. An hour later “Mom” texts again asking for the other half.',
              },
              {
                text: 'Send me a selfie to prove it',
                good: false,
                result:
                  'A selfie shows up a minute later. It looks just like her, and the same AI that copied her voice made it.',
              },
            ],
          },
        ],
        why: 'AI can copy a voice from a few seconds of audio. Checking through a number you already had is what caught it.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '⚽',
        claim: 'A photo shows a famous soccer player holding a sign with something shocking on it.',
        source: 'No original post, and no news site has it',
        question: 'What should you do?',
        options: [
          'Don’t share it until a trusted source confirms it',
          'Share it. The photo looks real',
          'Believe it. Famous people say shocking things',
          'Zoom in until you’re sure',
        ],
        answer: 'Don’t share it until a trusted source confirms it',
        why: 'AI can make a fake photo look real enough that zooming in won’t help. A trusted news source checking it will.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Priya', avatar: '🌻', where: 'Your friend’s account' },
        question: 'Your friend Priya messages you, but something is off.',
        turns: [
          {
            them: [
              'OMG I’m locked out of everything!!',
              'I put ur number as my backup. Can you send me the 6-digit code that just came to ur phone?',
            ],
            replies: [
              {
                text: '(Check with Priya another way, like calling her or asking at school)',
                good: true,
                result:
                  'Priya says on the phone that she never sent that. Someone took over her account.',
              },
              {
                text: 'Sure, it’s 481 920',
                good: false,
                result: 'That code was for YOUR account. Now the hacker has yours too.',
              },
              {
                text: 'Prove it’s you. What’s my favorite color?',
                good: false,
                result: 'Whoever took her account can read your old chats and find the answer.',
              },
            ],
          },
          {
            them: ['why r u ignoring me 😢', 'I thought we were friends'],
            replies: [
              {
                text: '(Don’t reply. Report the account and tell Priya what happened)',
                good: true,
                result: 'Priya resets her password with her parents’ help.',
              },
              {
                text: 'Fine, here’s the code',
                good: false,
                result:
                  'You sent it so you’d stop feeling bad. Ten minutes later you’re locked out of your own account too.',
              },
              {
                text: 'Sorry, I’ll send it in an hour',
                good: false,
                result:
                  'An hour later the code still works exactly the same for whoever has Priya’s account.',
              },
            ],
          },
        ],
        why: 'Accounts get taken over. If you reply on that same account, the person who took it is the one answering.',
      },
      {
        kind: 'chat',
        id: 'c3',
        contact: { name: 'Uncle Ray (new account)', avatar: '🎥', where: 'Video call' },
        question: 'A video call from your uncle. His face looks a bit off when he moves.',
        turns: [
          {
            them: [
              '📹 “Hey kiddo! Listen, I’m stuck at the airport. Can you buy me three $50 gift cards and read me the codes?”',
            ],
            replies: [
              {
                text: '(Hang up and call Uncle Ray on the number your family has)',
                good: true,
                result: 'The real Uncle Ray is at home watching TV. The video was a deepfake.',
              },
              {
                text: 'Say my name if it’s really you',
                good: false,
                result: '“Of course, Sam!” AI can use your name too. It’s all over your posts.',
              },
              {
                text: 'I’ll buy one card to be safe',
                good: false,
                result: 'One card is still $50 gone, and they’ll ask for more.',
              },
            ],
          },
          {
            them: ['📹 “Why did you hang up? We got cut off. Quick, the gift cards!”'],
            replies: [
              {
                text: '(Ignore it and tell a parent right away)',
                good: true,
                result:
                  'Your parent reports the account. Getting out and telling someone was the right call.',
              },
              {
                text: 'Okay, okay, buying them now',
                good: false,
                result:
                  'You read out the codes. “Uncle Ray” hangs up, and the $150 is spent before you put the phone down.',
              },
              {
                text: 'Keep talking to see if it glitches',
                good: false,
                result:
                  'You watch his face for a flicker and never see one. A good fake doesn’t glitch, so staring harder won’t tell you anything.',
              },
            ],
          },
        ],
        why: 'AI can fake a face and a voice on a live call. A call you start yourself, to a number you already had, is much harder to fake.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🔍',
        question: 'A wild claim shows up in your feed. Put your check in order.',
        steps: [
          'Pause. Notice how it makes you feel.',
          'Ask who posted it first.',
          'Look for a trusted source that says the same thing.',
          'Then decide whether to share it.',
        ],
        why: 'Fakes are made to get you scared or angry so you share before you think. Pausing first gives you time to check.',
      },
    ],
  },
  {
    id: '3-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch is sending made-up facts all over the city. Catch them before they spread.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'What’s the tallest mountain in the world?', from: 'Glitched Echo' },
        question: 'Find the made-up part.',
        body: [
          [
            'Mount Everest is the tallest mountain above sea level.',
            'It sits on the border of Nepal and China.',
          ],
          [
            { text: 'It is about 2,000 feet tall.', flag: 'Wrong. It’s about 29,000 feet' },
            'Climbers often use extra oxygen near the top.',
          ],
        ],
        cleanNote: 'That one checks out. Look harder at the numbers.',
        why: 'Everest is about 29,000 feet tall. A wrong number hidden between true facts is easy to miss, so check the numbers.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📖',
        claim:
          'A chatbot gives you a quote from “Abraham Lincoln” for your essay. You can’t find it anywhere else.',
        source: 'A chatbot, no source given',
        question: 'What do you do?',
        options: [
          'Don’t use it unless you can find it in a trusted source',
          'Use it. It sounds like something he would say',
          'Use it but change a few words',
          'Ask the chatbot if it’s sure, and use it if it says yes',
        ],
        answer: 'Don’t use it unless you can find it in a trusted source',
        why: 'Chatbots make up quotes a lot, and famous people get the most fake quotes. If you can’t find it in a real source, leave it out.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Fast: can you check this yourself, or do you need a trusted source?',
        bins: ['Check it myself', 'Need a source'],
        cards: [
          { text: '“7 × 8 = 54”', bin: 0, why: 'You can do the math: it’s 56.' },
          {
            text: '“The school play is canceled.”',
            bin: 1,
            why: 'Only the school can confirm that.',
          },
          { text: '“Ice floats in water.”', bin: 0, why: 'Drop an ice cube in a glass and see.' },
          {
            text: '“A new law passed yesterday.”',
            bin: 1,
            why: 'Look for a news site or government page.',
          },
          {
            text: '“This word is spelled ‘recieve’.”',
            bin: 0,
            why: 'A dictionary settles it: it’s “receive.”',
          },
        ],
        why: 'Some things you can test with a calculator or a glass of water. For the rest, find someone who would know.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📝',
        claim: 'An AI summary of a 10-page article says the opposite of what the title says.',
        source: 'An AI summary',
        question: 'What’s the smart move?',
        options: [
          'Read the original to see what it really says',
          'Trust the summary. That’s what it’s for',
          'Ask for a shorter summary',
          'Go with the title and skip the article',
        ],
        answer: 'Read the original to see what it really says',
        why: 'Summaries can drop or flip important words. When the summary and the title disagree, go read the original.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🖼️',
        claim: 'A photo of a shark swimming down a flooded city street is going viral.',
        source: 'Shared 50,000 times. No photographer named.',
        question: 'What’s the best clue that you should check before sharing?',
        options: [
          'Nobody knows who took it or where it came from',
          'It has been shared a lot',
          'Sharks can’t swim',
          'It’s a color photo',
        ],
        answer: 'Nobody knows who took it or where it came from',
        why: 'Lots of shares only means lots of people saw it. Not knowing who took the photo is the warning sign.',
      },
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🤖',
        question: 'A chatbot gave you an answer for homework. Put your check in order.',
        steps: [
          'Read the answer and pick out the facts it claims.',
          'Look for anything that sounds too specific or too surprising.',
          'Check those facts in a trusted source.',
          'Use only what you could confirm.',
        ],
        why: 'Think of a chatbot answer as a first draft from someone who sometimes makes things up.',
      },
    ],
  },
]
