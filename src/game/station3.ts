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
    blurb: 'Rumors are spreading through the city. Learn how to check which ones are true.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'quickSort',
        id: 'q1',
        question:
          'You’re writing a school report. Is this a good source, or should you check it first?',
        bins: ['Good source', 'Check it first'],
        cards: [
          {
            emoji: '🌦️',
            text: 'The national weather service on yesterday’s rainfall',
            bin: 0,
            why: 'The weather service measured the rain itself.',
          },
          {
            emoji: '🤖',
            text: 'A chatbot’s answer that includes exact dates and numbers',
            bin: 1,
            why: 'A chatbot can make up exact dates and numbers.',
          },
          {
            emoji: '🎬',
            text: 'A science video with 9 million views and no sources listed',
            bin: 1,
            why: 'Views show that it’s popular. They don’t show that it’s true.',
          },
          {
            emoji: '📗',
            text: 'A library book about sharks by a marine biologist',
            bin: 0,
            why: 'The author is an expert, and an editor checked the book.',
          },
          {
            emoji: '🥤',
            text: 'A study that says soda is good for you, paid for by a soda company',
            bin: 1,
            why: 'The company makes money if people believe it, so the study could be unfair.',
          },
          {
            emoji: '🏛️',
            text: 'A museum’s own website on the year the museum opened',
            bin: 0,
            why: 'The museum has its own records.',
          },
        ],
        why: 'A good source knows the topic and shows where its facts come from. Also check who paid for it.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🏫',
        claim: 'No school on Friday! The heating broke.',
        source: 'A screenshot in your class group chat',
        question: 'Is it true? Pick two checks, then decide.',
        checks: [
          {
            name: 'Look at the school’s website',
            finds:
              'It was updated this morning. It shows Friday’s lunch menu and says nothing about closing.',
          },
          {
            name: 'Zoom in on the screenshot',
            finds: 'The school’s logo and font look right.',
          },
          {
            name: 'See how many people shared it',
            finds: '214 people have shared it so far.',
          },
          {
            name: 'Ask who posted it first',
            finds: 'Dev got it from his cousin, who saw it in another chat.',
          },
        ],
        limit: 2,
        options: [
          'Probably fake, so I won’t share it',
          'Real, because the logo is correct',
          'Real, because so many people shared it',
        ],
        answer: 'Probably fake, so I won’t share it',
        why: 'A school that closes would post it on its website. Anyone can copy a logo, and many people can share a fake.',
      },
      {
        kind: 'investigate',
        id: 'i2',
        emoji: '🌉',
        claim: 'Riverside Bridge is closed ALL weekend lol good luck',
        source: 'A comment from an account called toast_goblin',
        question: 'Is it true? Pick two checks, then decide.',
        checks: [
          {
            name: 'Look at the city’s road page',
            finds: 'Riverside Bridge: closed Saturday and Sunday for repairs.',
          },
          {
            name: 'Look at toast_goblin’s profile',
            finds: 'The account is a week old and has no real name on it.',
          },
          {
            name: 'Read the other comments',
            finds: 'Half of them say it’s true, and half say it’s fake.',
          },
          {
            name: 'Search the local news',
            finds: '“Bridge repairs start Saturday,” with a quote from a city engineer.',
          },
        ],
        limit: 2,
        options: [
          'True, because the city says so too',
          'Fake, because the account is only a week old',
          'Fake, because the comments don’t agree',
        ],
        answer: 'True, because the city says so too',
        why: 'The city’s road page and the local news both confirm it. An unknown account can still be right, so check before you decide.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🗳️',
        claim: 'Three different websites say the same thing, so it must be true.',
        source: 'Bolt',
        question: 'All three websites use exactly the same sentences. What does that tell you?',
        options: [
          'They probably copied one source, so it isn’t proof',
          'It’s true, because three websites agree',
          'It’s false, because real websites never agree',
          'One of them must be written by an expert',
        ],
        answer: 'They probably copied one source, so it isn’t proof',
        why: 'Three copies of the same text count as one source. Look for another source that found the information on its own.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🎂',
        claim: 'Tokyo has more people than all of Canada.',
        source: 'A chatbot',
        question: 'What’s the best way to check this?',
        options: [
          'Look up both populations and compare them',
          'Ask the chatbot if it’s completely sure',
          'Ask a different chatbot the same question',
          'Decide if it sounds right to you',
        ],
        answer: 'Look up both populations and compare them',
        why: 'Reliable sources show that it’s false. Canada has about 41 million people, and even the whole Tokyo area has fewer than that.',
      },
    ],
  },
  {
    id: '3-1',
    title: 'Catch the Made-Up Fact',
    blurb: 'Chatbots sometimes make things up. Find the mistakes in these answers.',
    difficulty: 'Tricky',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Tell me about the first moon landing.', from: 'Chatbot' },
        question: 'One sentence is wrong because it doesn’t match the others. Tap it.',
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
        cleanNote: 'That sentence is true, and it matches the rest of the answer.',
        why: 'Collins stayed in orbit, so he couldn’t collect moon rocks. When an AI makes something up and states it as a fact, it’s called a hallucination.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '📚',
        claim: '“The Cartographer’s Lantern” by J. R. Vale won the Newbery Medal in 2011.',
        source: 'A chatbot',
        question: 'Does this book exist? Pick two checks, then decide.',
        checks: [
          {
            name: 'Ask the chatbot if it’s sure',
            finds: '“Yes! It’s a wonderful book about a girl who draws maps.”',
          },
          {
            name: 'Look at the list of Newbery winners',
            finds: 'The 2011 medal went to “Moon Over Manifest” by Clare Vanderpool.',
          },
          {
            name: 'Search the library catalog',
            finds: 'There’s no book with that title and no author with that name.',
          },
          {
            name: 'Ask the chatbot for a summary',
            finds: 'It writes a three-paragraph summary that sounds real.',
          },
        ],
        limit: 2,
        options: [
          'No, the chatbot made it up',
          'Yes, but the library doesn’t have it',
          'Yes, but it won in a different year',
        ],
        answer: 'No, the chatbot made it up',
        why: 'The list of winners and the library catalog show that the book isn’t real. Asking the chatbot doesn’t help, because it can keep making things up.',
      },
      {
        kind: 'hotspot',
        id: 'h3',
        frame: 'answer',
        header: { subject: 'Give me some octopus facts for science class.', from: 'Chatbot' },
        question:
          'Two sentences are wrong. One doesn’t match the sentence before it, and one is about a fake study. Tap both.',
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
        cleanNote: 'That one is true.',
        why: 'If most octopuses live a year or two, ten years can’t be average. The study isn’t real either: octopuses can’t read words.',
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
        question:
          'Compare the summary with the original text. Tap the two sentences that are wrong.',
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
        cleanNote: 'That matches the original text.',
        why: 'The summary changed the vote and the lunch rule. AI summaries can get details wrong, so compare them with the original.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🔗',
        claim: 'Here’s my source: www.oceanfacts.org/octopus-memory',
        source: 'The same chatbot',
        question: 'You open the link and see “Page not found.” What probably happened?',
        options: [
          'The chatbot made up a link that looks real',
          'The page is real, but only chatbots can open it',
          'The website is down, so the fact is still correct',
          'You typed your question the wrong way',
        ],
        answer: 'The chatbot made up a link that looks real',
        why: 'Chatbots can invent links that look real. A page can also be moved or deleted, but you still need another source before you use the fact.',
      },
    ],
  },
  {
    id: '3-2',
    title: 'The Pressure Trap',
    blurb: 'Scammers use fake voices, fake photos and pressure. Practice how to respond.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'post',
        header: { from: 'LumenTruth247', avatar: '📢', meta: '4 min ago · 12K shares' },
        question: 'This post uses four tricks to make you share it. Tap them.',
        body: [
          [
            { text: 'Your family could already be in danger.', flag: 'Tries to scare you' },
            'This is about the water in Lumen’s reservoir.',
          ],
          [
            {
              text: 'Scientists say it has been poisoned.',
              flag: 'Doesn’t name the scientists',
            },
            'The reservoir serves all six districts.',
          ],
          [
            {
              text: 'The news won’t report it, and that’s how you know it’s true.',
              flag: 'Says that having no proof is proof',
            },
            {
              text: 'Share it before this gets deleted.',
              flag: 'Rushing you',
            },
          ],
        ],
        cleanNote: 'That’s a plain fact about the city. Look for the parts that try to push you.',
        why: 'The post scares you and rushes you so that you share it before you check. Stop and look for a real source first.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Unknown number', avatar: '🎙️', where: 'Voice message, then texts' },
        question: 'This message sounds exactly like your mom. What do you do?',
        turns: [
          {
            them: [
              '🔊 “Hi sweetie, it’s Mom. My phone broke, I’m on a friend’s. Can you send $200 to this account for me? I’ll explain tonight.”',
            ],
            replies: [
              {
                text: '(Call Mom’s usual number)',
                good: true,
                result: 'Mom answers. Her phone works fine, and she didn’t send the message.',
              },
              {
                text: '(Listen again for anything strange)',
                good: false,
                result: 'It still sounds exactly like her. AI can copy a voice very well.',
              },
              {
                text: 'What’s our dog’s name?',
                good: false,
                okay: true,
                result:
                  '“Biscuit, silly!” The dog’s name is in your mom’s public photos, so this doesn’t prove anything.',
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
                result: 'You show Mom the messages, and she reports the number.',
              },
              {
                text: '(Send $20 so they stop asking)',
                good: false,
                result: 'Now they know that you’ll pay. They ask for the other $180.',
              },
              {
                text: 'Send me a selfie first',
                good: false,
                result: 'They send a selfie that was made with AI, so it doesn’t prove anything.',
              },
            ],
          },
        ],
        why: 'AI can copy a voice from a short recording. To check, call the person on a number you already have.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '⚽',
        claim: 'A photo shows a famous soccer player holding a sign with a mean message on it.',
        source: 'A post that’s going viral',
        question: 'What’s the best way to find out if the photo is real?',
        options: [
          'Search for the original photo and who took it',
          'Look for mistakes in the hands and shadows',
          'Read the comments to see what his fans think',
          'Count how many accounts have shared it',
        ],
        answer: 'Search for the original photo and who took it',
        why: 'The original photo shows whether the sign was changed. New AI images often have no visible mistakes, so looking closely isn’t enough.',
      },
      {
        kind: 'chat',
        id: 'c2',
        contact: { name: 'Priya', avatar: '🌻', where: 'Your friend’s account' },
        question:
          'This is your friend Priya’s real account, but the messages seem strange. What do you do?',
        turns: [
          {
            them: [
              'omg I’m locked out of everything!!',
              'I put ur number as my backup. can u send me the 6 digit code that just came to ur phone?',
            ],
            replies: [
              {
                text: 'I’ll call you in a second',
                good: true,
                result:
                  'Priya answers. She hasn’t messaged anyone, so someone else is using her account.',
              },
              {
                text: '(Send her the code)',
                good: false,
                result: 'The code was for YOUR account. Now they can get into it too.',
              },
              {
                text: 'What did we do last Saturday?',
                good: false,
                okay: true,
                result:
                  '“Movies!” They read that in your old messages, so it doesn’t prove anything.',
              },
            ],
          },
          {
            them: ['why aren’t u helping me 😢', 'I’d do it for u'],
            replies: [
              {
                text: '(Report the account and tell Priya’s family)',
                good: true,
                result: 'Priya gets her account back that evening.',
              },
              {
                text: '(Send only the first three digits)',
                good: false,
                result:
                  'There are only 1,000 ways to finish the code, and a computer can try them quickly.',
              },
              {
                text: 'You’re not Priya. Who is this?',
                good: false,
                okay: true,
                result: 'They pretend to be hurt and keep you talking.',
              },
            ],
          },
        ],
        why: 'Someone can steal a friend’s account and pretend to be them. Contact your friend another way, and never share a login code.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '🎥',
        claim:
          'Uncle Ray video-calls you from a new account. He says he’s stuck at an airport and needs gift cards.',
        source: 'A video call with his face and his voice',
        question: 'What’s the best way to find out if it’s really him?',
        options: [
          'Hang up and call the number your family has for him',
          'Ask him to turn his head and wave at you',
          'Ask him to say your full name out loud',
          'Stay on the call and watch his face for glitches',
        ],
        answer: 'Hang up and call the number your family has for him',
        why: 'A deepfake is an AI video that copies someone’s face and voice. It can wave and say your name, so use a number you already trust.',
      },
    ],
  },
  {
    id: '3-3',
    title: 'Beat the Glitch',
    blurb: 'The glitch is spreading made-up facts. Check them before anyone believes them.',
    difficulty: 'Check-In',
    boss: true,
    tasks: [
      {
        kind: 'hotspot',
        id: 'h1',
        frame: 'answer',
        header: { subject: 'Tell me about Mount Everest.', from: 'Glitched Echo' },
        question: 'The glitch made up two of these sentences. Tap both.',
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
        cleanNote: 'That one is true.',
        why: '29,000 is ten times 2,900, so you can catch the first mistake with math. For the second one, you would have to look it up.',
      },
      {
        kind: 'investigate',
        id: 'i1',
        emoji: '🦈',
        claim: 'A shark is swimming down Main Street after last night’s flood!',
        source: 'A photo shared 50,000 times, with no photographer named',
        question: 'Is the photo real? Pick two checks, then decide.',
        checks: [
          {
            name: 'Check how many people shared it',
            finds: 'It’s now at 61,000 shares.',
          },
          {
            name: 'Search for the same picture',
            finds: 'The same shark is in an ocean magazine photo from years ago.',
          },
          {
            name: 'Check whether Main Street flooded',
            finds: 'It did, but the water was only ankle deep.',
          },
          {
            name: 'Read the comments',
            finds: 'People say “OMG” and “so scary.”',
          },
        ],
        limit: 2,
        options: [
          'Fake. Someone added an old shark photo',
          'Real. A shark got loose in the flood',
          'Real, but it’s from a different city',
        ],
        answer: 'Fake. Someone added an old shark photo',
        why: 'The shark was copied from an old magazine photo. Fakes often include something true, like the flood, to seem real.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '📖',
        claim: '“Never trust a quote you find online.” Abraham Lincoln, 1864',
        source: 'A chatbot',
        question: 'How can you tell that this quote is fake?',
        options: [
          'There was no internet in 1864',
          'Lincoln wasn’t president in 1864',
          'Chatbots always get quotes wrong',
          'It’s too short to be a real quote',
        ],
        answer: 'There was no internet in 1864',
        why: 'Lincoln couldn’t have talked about finding quotes online. If you can’t find a quote in a reliable source, don’t use it.',
      },
      {
        kind: 'quickSort',
        id: 'q1',
        question: 'Can you check this yourself, or do you need a source?',
        bins: ['Check it myself', 'Need a source'],
        cards: [
          { text: '“7 × 8 = 54”', bin: 0, why: 'You can do the math. The answer is 56.' },
          {
            text: '“The school play is canceled.”',
            bin: 1,
            why: 'Only the school can tell you that.',
          },
          {
            text: '“This paragraph is exactly 100 words.”',
            bin: 0,
            why: 'You can count the words.',
          },
          {
            text: '“Sharks are older than trees.”',
            bin: 1,
            why: 'You’d need a science source. It says that this is true.',
          },
          {
            text: '“You can’t fold a sheet of paper in half more than four times.”',
            bin: 0,
            why: 'You can try it with a sheet of paper. It folds more than four times.',
          },
        ],
        why: 'You can check math, counting and simple experiments yourself. For everything else, use a reliable source.',
      },
      {
        kind: 'chat',
        id: 'c1',
        contact: { name: 'Uncle Ray (new account)', avatar: '🎥', where: 'Video call' },
        question: 'The fake Uncle Ray calls again. What do you do?',
        turns: [
          {
            them: [
              '📹 “Kiddo! We got cut off. I need three $50 gift cards, and read me the codes, quick!”',
            ],
            replies: [
              {
                text: '(End the call and tell a parent)',
                good: true,
                result:
                  'Your parent calls the real Uncle Ray. He’s at home and doesn’t need anything.',
              },
              {
                text: 'I’ll get one card, just in case',
                good: false,
                result: 'You lose $50, and he asks for the other two cards.',
              },
              {
                text: '(Stay on and ask which airport)',
                good: false,
                result: 'He has an answer ready. The longer you stay, the more he can trick you.',
              },
            ],
          },
        ],
        why: 'Hang up when someone pressures you for money. Then tell an adult you trust.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '📝',
        claim:
          'An AI summary says the article wants a shorter recess. The article’s title is “In Defense of Recess.”',
        source: 'Your homework',
        question: 'The summary and the title don’t match. What should you do?',
        options: [
          'Read the article to see what it really says',
          'Trust the summary, since the AI read all of it',
          'Trust the title, and write your homework from that',
          'Ask the AI for a second summary and use that one',
        ],
        answer: 'Read the article to see what it really says',
        why: 'The article is the original source, so it settles the question. A second AI summary could be wrong too.',
      },
    ],
  },
]
