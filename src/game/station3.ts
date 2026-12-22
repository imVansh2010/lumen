import type { Section } from './tasks'

/* Station 3 · Signal Square. Checking AI's answers and the claims around them.

   This station has no course module of its own. It pulls together "why AI
   gets things wrong" (module 1) and the fake voices, edited photos and
   pressure tricks from module 4, and turns them into habits: who said it,
   where can I check it, and why is it rushing me. Part 4 is the check-in. */

export const STATION_3_SECTIONS: Section[] = [
  {
    id: '3-0',
    title: 'Who’s Talking?',
    blurb:
      'Rumors are pouring into the square. You only have time for a few checks, so pick good ones.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'Would you use this in a school report as is, or look it up somewhere else first?',
        bins: ['Good source', 'Look it up first'],
        cards: [
          {
            emoji: '🌦️',
            text: 'The national weather service on yesterday’s rainfall',
            bin: 0,
            why: 'They’re the ones who measured it.',
          },
          {
            emoji: '🤖',
            text: 'A chatbot’s answer that includes exact dates and numbers',
            bin: 1,
            why: 'Exact numbers sound like proof, but a chatbot can make those up too.',
          },
          {
            emoji: '🎬',
            text: 'A science video with 9 million views and no sources listed',
            bin: 1,
            why: 'Views tell you it’s fun to watch. The video doesn’t say where any of it came from.',
          },
          {
            emoji: '📗',
            text: 'A library book about sharks by a marine biologist',
            bin: 0,
            why: 'The author studies sharks for a living, and an editor went over it.',
          },
          {
            emoji: '🥤',
            text: 'A study that says soda is good for you, paid for by a soda company',
            bin: 1,
            why: 'It’s a real study, but the people who paid for it wanted that answer.',
          },
          {
            emoji: '🏛️',
            text: 'The museum’s own website on when the museum opened',
            bin: 0,
            why: 'If anybody knows its birthday, it’s the museum.',
          },
        ],
        why: 'The soda study is a tricky one, since it looks more official than the library book. Always find out who paid.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🏫',
        claim: 'No school on Friday! The heating broke.',
        source: 'A screenshot in your class group chat',
        question: 'You have time for two checks. Is it true?',
        checks: [
          {
            name: 'Look at the school’s website',
            finds:
              'It was updated this morning. Friday’s lunch menu is up, and there’s nothing about a closure.',
          },
          {
            name: 'Zoom in on the screenshot',
            finds: 'The school logo looks right, and so does the font.',
          },
          {
            name: 'See how many people shared it',
            finds: '214 people so far, and it’s climbing.',
          },
          {
            name: 'Ask who posted it first',
            finds: 'Dev got it from his cousin, who saw it in some other chat.',
          },
        ],
        limit: 2,
        options: [
          'Probably fake, so I won’t pass it on to anyone',
          'Real, because the logo is correct',
          'Real, because hundreds of people wouldn’t all share a fake',
        ],
        answer: 'Probably fake, so I won’t pass it on to anyone',
        why: 'Anyone can copy a logo, and 214 people can all be wrong together. A school that’s closing tells its own website first.',
      },
      {
        kind: 'investigate',
        id: 'i2',
        emoji: '🌉',
        claim: 'riverside bridge closed ALL weekend lol good luck',
        source: 'A comment from someone called toast_goblin',
        question: 'Two checks again. Do you believe toast_goblin?',
        checks: [
          {
            name: 'Look at the city’s road page',
            finds: 'Riverside Bridge: closed Saturday and Sunday for repairs.',
          },
          {
            name: 'Look at toast_goblin’s profile',
            finds: 'The account is a week old. Its picture is a slice of toast.',
          },
          {
            name: 'Read the other comments',
            finds: 'Half of them say it’s fake. The other half are arguing about toast.',
          },
          {
            name: 'Search the local news',
            finds: '“Bridge repairs start Saturday,” with a quote from the city engineer.',
          },
        ],
        limit: 2,
        options: [
          'True, so I’ll take another road this weekend',
          'Fake, because a week-old account can’t be trusted',
          'Fake, because the comments disagree',
        ],
        answer: 'True, so I’ll take another road this weekend',
        why: 'Sometimes the toast is right. A strange source is a reason to check, but it doesn’t make the news false.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🗳️',
        claim: 'Three different websites say the same thing, so it has to be true.',
        source: 'Bolt, being very proud of himself',
        question: 'You notice all three pages use the exact same sentences. What does that mean?',
        options: [
          'They copied each other, so it’s really one source',
          'It’s true, because three sites agree word for word',
          'It’s false, because real sites never agree',
          'One of them must belong to an expert on the topic',
        ],
        answer: 'They copied each other, so it’s really one source',
        why: 'Three copies of one page is still one page. Look for somebody who found it out on their own.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🎂',
        claim: 'Tokyo has more people than all of Canada!',
        source: 'A chatbot, answering your geography question',
        question: 'What’s the best way to check?',
        options: [
          'Look up both populations and compare them',
          'Ask the chatbot whether it’s completely sure',
          'Ask a different chatbot the same question',
          'Decide whether it sounds about right to you',
        ],
        answer: 'Look up both populations and compare them',
        why: 'It depends on what counts as Tokyo. The whole metro area comes close to Canada’s 40 million or so, but the city itself has about 14 million. You only find that out by looking.',
      },
    ],
  },
  {
    id: '3-1',
    title: 'Catch the Made-Up Fact',
    blurb: 'A chatbot wrote these answers, and it made a few things up. It won’t tell you which.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Tell me about the first moon landing.', from: 'Chatbot' },
        question: 'One sentence can’t be true if the others are. Which one?',
        body: [
          [
            'Apollo 11 landed on the Moon on July 20, 1969.',
            'Neil Armstrong stepped out first, and Buzz Aldrin followed about 20 minutes later.',
          ],
          [
            'Michael Collins stayed in orbit in the command module.',
            {
              text: 'All three men collected moon rocks to bring back to Earth.',
              flag: 'Collins never landed',
            },
            'They splashed down in the Pacific Ocean on July 24.',
          ],
        ],
        cleanNote: 'That one is true, and it fits with everything else in the answer.',
        why: 'Two sentences earlier the chatbot said Collins stayed in orbit. It writes one likely word after another, so it doesn’t always notice when it disagrees with itself. A made-up answer like this is called a hallucination.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '📚',
        claim: '“The Cartographer’s Lantern” by J. R. Vale won the Newbery Medal in 2011.',
        source: 'A chatbot, suggesting a book for your report',
        question: 'You’ve never heard of it. You get two checks.',
        checks: [
          {
            name: 'Ask the chatbot if it’s sure',
            finds: '“Yes! It’s a wonderful book about a girl who draws maps by lantern light.”',
          },
          {
            name: 'Look at the list of Newbery winners',
            finds: 'The 2011 medal went to “Moon Over Manifest” by Clare Vanderpool.',
          },
          {
            name: 'Search the library catalog',
            finds: 'No book with that title. No author with that name either.',
          },
          {
            name: 'Ask the chatbot for a summary',
            finds: 'It writes three paragraphs. It sounds like a great story.',
          },
        ],
        limit: 2,
        options: [
          'The chatbot invented the book',
          'The library hasn’t bought it yet',
          'It’s real, but it won in another year',
        ],
        answer: 'The chatbot invented the book',
        why: 'The more you asked, the more it made up. Asking a chatbot to check itself doesn’t get you anywhere.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'answer',
        header: { subject: 'Give me some octopus facts for science class.', from: 'Chatbot' },
        question: 'Two of these are wrong. One of them doesn’t fit with the sentence before it.',
        body: [
          ['Octopuses have three hearts.', 'Their blood is blue.'],
          [
            'Most of them live for only a year or two.',
            {
              text: 'That makes a ten-year-old octopus about average.',
              flag: 'It just said a year or two',
            },
            'They can squeeze through any gap bigger than their beak.',
          ],
          [
            'Most of their brain cells are in their arms.',
            {
              text: 'A 2019 study proved that octopuses can read simple words.',
              flag: 'There is no such study',
            },
          ],
        ],
        cleanNote: 'Strange but true. Octopuses are weird.',
        why: 'If most live a year or two, ten can’t be average. An answer that disagrees with itself is a good place to start checking. The study is harder to spot, because you’d have to look for it.',
      },
      {
        kind: 'hotspot',
        id: 'h4',
        frame: 'answer',
        header: {
          subject:
            'Summarize this: “The council voted 6 to 3 to ban phones during lessons, starting this fall. Students may still use them at lunch.”',
          from: 'Chatbot',
        },
        question: 'Compare the summary with the original. Two parts got changed.',
        body: [
          [
            'The city council held a vote about phones in schools.',
            { text: 'Nine members voted yes.', flag: 'It was 6 yes and 3 no' },
            'Phones will be banned during lessons.',
          ],
          [
            { text: 'Students can’t use them at lunch either.', flag: 'Lunch is allowed' },
            'The rule begins this fall.',
          ],
        ],
        cleanNote: 'That matches the original.',
        why: 'All the right topics are in there, so it reads like a good summary. The mistakes were in the details, and at lunch you’d care about the details.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔗',
        claim: 'Here’s my source: www.oceanfacts.org/octopus-memory',
        source: 'The same chatbot',
        question: 'You click it and get “Page not found.” What’s most likely?',
        options: [
          'The chatbot made up a link that looks right',
          'The page is real but only chatbots can open it',
          'The website is down, so the fact is still fine',
          'You typed your question in the wrong way',
        ],
        answer: 'The chatbot made up a link that looks right',
        why: 'It has seen millions of links, so it’s good at writing something shaped like one. Pages do get moved sometimes, but until you find it, you don’t have a source.',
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
        header: { from: 'LumenTruth247', avatar: '📢', meta: '4 min ago · 12K shares' },
        question: 'This post really wants you to share it. Find the four tricks it uses.',
        body: [
          [
            { text: 'Your family could already be in danger.', flag: 'Tries to scare you first' },
            'This is about the water in Lumen’s reservoir.',
          ],
          [
            {
              text: 'Scientists say it has been poisoned.',
              flag: 'Which scientists? No names',
            },
            'The reservoir serves all six districts.',
          ],
          [
            {
              text: 'The news won’t report it, and that’s how you know it’s true.',
              flag: 'Uses missing proof as proof',
            },
            {
              text: 'Share it before this gets deleted.',
              flag: 'Rushing you',
            },
          ],
        ],
        cleanNote: 'That’s just a fact about the city. Look for the parts that push you.',
        why: 'By the time you’ve gotten to “deleted,” you’re scared and in a hurry, and that’s when people hit share.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '🎙️', where: 'Voice message, then texts' },
        question: 'The voice in this message is your mom’s. What do you do?',
        turns: [
          {
            them: [
              '🔊 “Hi sweetie, it’s Mom. My phone broke, I’m on a friend’s. Can you send $200 to this account for me? I’ll explain tonight.”',
            ],
            replies: [
              {
                text: '(Call Mom’s old number anyway)',
                good: true,
                result: 'She picks up at work. Her phone is fine, and she never sent you anything.',
              },
              {
                text: '(Play it again and listen for anything odd)',
                good: false,
                result:
                  'You play it five times. It sounds exactly like her, and that’s the whole trick.',
              },
              {
                text: 'What’s our dog’s name?',
                good: false,
                okay: true,
                result: '“Biscuit, silly!” Your dog is all over your mom’s public photos.',
              },
            ],
          },
          {
            them: [
              'why did u call my old number??',
              'just send it, I’m in a store and people are waiting',
            ],
            replies: [
              {
                text: 'I’m going to talk to Mom about this.',
                good: true,
                result: 'No answer. You show your mom the messages, and she reports the number.',
              },
              {
                text: '(Send $20 so they calm down)',
                good: false,
                result: 'Now they know it works on you. The next message asks for the other $180.',
              },
              {
                text: 'Send a selfie then',
                good: false,
                result: 'A selfie shows up a minute later. AI made that too.',
              },
            ],
          },
        ],
        why: 'A few seconds of somebody’s voice is enough to copy it. Calling the number you already had settled it in one minute.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '⚽',
        claim:
          'A photo shows a famous soccer player holding a sign with something awful written on it.',
        source: 'Trending everywhere',
        question: 'You want to know if it’s real. Where do you look?',
        options: [
          'For the original photo, and the name of whoever took it',
          'At the hands and shadows, for the kind of mistakes AI makes',
          'In the comments, to see if fans believe it',
          'At the number of accounts that posted it',
        ],
        answer: 'For the original photo, and the name of whoever took it',
        why: 'Counting fingers used to work, but AI doesn’t mess up hands as often now. Finding the original still works. Often it’s the same photo with a different sign.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Priya', avatar: '🌻', where: 'Your friend’s account' },
        question: 'It’s Priya’s real account. Something’s off, though.',
        turns: [
          {
            them: [
              'omg I’m locked out of everything!!',
              'I put ur number as my backup. can u send me the 6 digit code that just came to ur phone?',
            ],
            replies: [
              {
                text: 'I’ll call you, one sec',
                good: true,
                result:
                  'Priya answers. She hasn’t messaged anyone. Somebody else is in her account.',
              },
              {
                text: '(Send the code. It’s her account after all)',
                good: false,
                result: 'The code was for YOUR account. Now they’re in that one too.',
              },
              {
                text: 'What did we do last Saturday?',
                good: false,
                okay: true,
                result: '“Movies!” They scrolled up and read your old chat.',
              },
            ],
          },
          {
            them: ['why aren’t u helping me 😢', 'I’d do it for u'],
            replies: [
              {
                text: '(Report the account and let Priya’s family know)',
                good: true,
                result: 'Priya gets her account back that evening.',
              },
              {
                text: '(Send only the first three digits)',
                good: false,
                result:
                  'There are only a thousand ways to finish it, and a computer can try them fast.',
              },
              {
                text: 'You’re not Priya. Who is this?',
                good: false,
                okay: true,
                result:
                  'They act hurt and keep you talking while they try the same thing on her other friends.',
              },
            ],
          },
        ],
        why: 'You can’t check on somebody through an account that might be stolen. The thief will just say yes.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🎥',
        claim:
          'Uncle Ray video-calls from a new account. He’s stuck at an airport and needs gift cards.',
        source: 'A video call. It’s his face and his voice.',
        question: 'What would prove it’s really him?',
        options: [
          'Hanging up and calling the number your family has',
          'Asking him to turn his head and wave at you',
          'Asking him to say your full name out loud',
          'Staying on the call until his face glitches',
        ],
        answer: 'Hanging up and calling the number your family has',
        why: 'The real Uncle Ray was home watching TV. Good fakes can wave and say your name, so you can’t win by staring harder.',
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
        header: { subject: 'Tell me about Mount Everest.', from: 'Glitched Echo' },
        question: 'Glitched Echo made up two of these. Check the numbers against each other.',
        body: [
          [
            'Mount Everest sits on the border of Nepal and China.',
            'It’s about 29,000 feet tall.',
            {
              text: 'That makes it roughly twice as tall as a 2,900-foot mountain.',
              flag: 'It’s ten times as tall',
            },
          ],
          [
            'Edmund Hillary and Tenzing Norgay reached the top in 1953.',
            {
              text: 'It had already been climbed twice before that.',
              flag: 'They were the first known to reach the top',
            },
            'Many climbers use extra oxygen near the summit.',
          ],
        ],
        cleanNote: 'That one checks out.',
        why: 'You could catch the first one with a bit of math. For the second one you’d have to look it up.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🦈',
        claim: 'A shark is swimming down Main Street after last night’s flood!',
        source: 'Shared 50,000 times. No photographer named.',
        question: 'You get two checks. What’s going on?',
        checks: [
          {
            name: 'Count the shares again',
            finds: '61,000 now.',
          },
          {
            name: 'Search for the same picture',
            finds: 'The exact same shark is in a photo from an ocean magazine, years ago.',
          },
          {
            name: 'Check whether Main Street flooded',
            finds: 'It did, a little. The water was about ankle deep.',
          },
          {
            name: 'Read what people are saying',
            finds: '“OMG,” “so scary” and “is my cat safe??”',
          },
        ],
        limit: 2,
        options: [
          'Somebody pasted in an old shark photo',
          'A real shark got loose in the flood',
          'It’s real, but from a different city',
        ],
        answer: 'Somebody pasted in an old shark photo',
        why: 'Good fakes usually have something true in them. There really was a flood.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📖',
        claim: '“Never trust a quote you find online.” Abraham Lincoln, 1864',
        source: 'A chatbot helping with your essay',
        question: 'How do you know this one’s fake without looking anything up?',
        options: [
          'Nobody could find quotes online in 1864',
          'Lincoln wasn’t president until after 1864',
          'Chatbots never get old quotes right',
          'It’s too short to be a real quote',
        ],
        answer: 'Nobody could find quotes online in 1864',
        why: 'Most fake quotes don’t give themselves away like that. If you can’t find a quote in a real source, leave it out of the essay.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Can you test it yourself right now, or do you need somebody who’d know?',
        bins: ['Test it myself', 'Need a source'],
        cards: [
          { text: '“7 × 8 = 54”', bin: 0, why: 'Do the math. It’s 56.' },
          {
            text: '“The school play is canceled.”',
            bin: 1,
            why: 'You can’t work that out. The school has to tell you.',
          },
          {
            text: '“This paragraph is exactly 100 words.”',
            bin: 0,
            why: 'Count them. Chatbots are surprisingly bad at this.',
          },
          {
            text: '“Sharks are older than trees.”',
            bin: 1,
            why: 'It’s true, but you’d need a fossil expert to tell you so.',
          },
          {
            text: '“You can’t fold a sheet of paper in half more than four times.”',
            bin: 0,
            why: 'Grab a sheet of paper. You’ll get past four.',
          },
        ],
        why: 'Testing it yourself is faster when you can. It also means you don’t have to trust anyone.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Uncle Ray (new account)', avatar: '🎥', where: 'Video call' },
        question: 'Uncle Ray again. The glitch really wants those gift cards.',
        turns: [
          {
            them: [
              '📹 “Kiddo! We got cut off. I need three $50 gift cards, and read me the codes, quick!”',
            ],
            replies: [
              {
                text: '(End the call and tell a parent)',
                good: true,
                result: 'Your parent calls the real Uncle Ray. He’s very confused.',
              },
              {
                text: 'I’ll get one, to be safe',
                good: false,
                result: 'That’s still $50 gone, and he’ll want the other two.',
              },
              {
                text: '(Stay on and ask which airport)',
                good: false,
                result:
                  'He has an answer for everything. The longer you stay, the more real he feels.',
              },
            ],
          },
        ],
        why: 'You don’t owe a scammer an explanation. You can just hang up.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📝',
        claim:
          'An AI summary says the article is about why recess should be shorter. Its title is “In Defense of Recess.”',
        source: 'Homework, due tomorrow',
        question: 'What do you do?',
        options: [
          'Read the article itself, because one of the two is off',
          'Trust the summary, since the AI read all of it',
          'Trust the title, and write about that instead',
          'Ask for a second summary and use that one',
        ],
        answer: 'Read the article itself, because one of the two is off',
        why: 'A second summary could be wrong in the same way. When two things disagree, go back to where they both came from.',
      },
    ],
  },
]
