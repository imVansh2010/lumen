import type { Section } from './tasks'

/* Station 2 · Pattern Plaza - how AI thinks and decides.

   Part 1 asks for the next item in a pattern, the same move an AI makes when it
   predicts. Part 2 turns that into the Gemstone Sorter, where the machine learns
   a shortcut instead of the real rule. Part 3 walks the decision loop, then shows
   the three ways it fails: a spurious pattern, a confidence score mistaken for
   proof, and training data that never covered the new case. */

export const STATION_2_SECTIONS: Section[] = [
  {
    id: '2-0',
    title: 'Pattern Hunter',
    blurb: 'Every prediction starts with a rule. Work out each rule, then pick what comes next.',
    difficulty: 'Warm-up',
    tasks: [
      {
        kind: 'predictNext',
        id: 'p1',
        emoji: '🔵',
        sequence: ['🔴', '🔵', '🔴', '🔵', '🔴'],
        question: 'The colours follow a rule. What comes next?',
        options: ['🔵', '🔴', '🟢', '🟡'],
        answer: '🔵',
        why: 'The colours alternate red, blue, red, blue. Once you know the rule, the next one is easy.',
      },
      {
        kind: 'predictNext',
        id: 'p2',
        emoji: '🔢',
        sequence: ['1', '2', '4', '8'],
        question: 'The numbers follow a rule. What comes next?',
        options: ['10', '12', '16', '24'],
        answer: '16',
        why: 'Each number doubles the one before it. The pattern predicts 16.',
      },
      {
        kind: 'predictNext',
        id: 'p3',
        emoji: '🌳',
        sequence: ['🌱', '🌿', '🌳', '🌱', '🌿'],
        question: 'This pattern repeats. What comes next?',
        options: ['🌳', '🌱', '🌿', '🍂'],
        answer: '🌳',
        why: 'The pattern repeats every three: sprout, leaf, tree. After a leaf comes a tree.',
      },
      {
        kind: 'predictNext',
        id: 'p4',
        emoji: '🍌',
        sequence: ['🍎', '🍎', '🍌', '🍎', '🍎'],
        question: 'Two of one, then one of another. What comes next?',
        options: ['🍌', '🍎', '🍇', '🍊'],
        answer: '🍌',
        why: 'Two apples, then a banana. The rule is a pair, then one different fruit.',
      },
      {
        kind: 'predictNext',
        id: 'p5',
        emoji: '🔢',
        sequence: ['1', '1', '2', '3', '5'],
        question: 'Each number is built from the two before it. What comes next?',
        options: ['8', '7', '9', '10'],
        answer: '8',
        why: 'Add the last two numbers: 3 + 5 = 8. The rule is a sum, not a difference, so counting up by ones is the trap.',
      },
    ],
  },
  {
    id: '2-1',
    title: 'The Gemstone Sorter',
    blurb: 'The belt is running. Sort each gem by the rule it really follows.',
    difficulty: 'Tricky',
    // The sorter is a factory line: 60s on the clock, and every correct gem
    // feeds a little time back in.
    surge: 90,
    tasks: [
      {
        kind: 'sortCrate',
        id: 'g1',
        emoji: '💎',
        label: 'blue',
        question: 'The tag says “blue”. Where does this gem really go?',
        crates: ['Blue', 'Other colours'],
        correctCrate: 0,
        why: 'The tag was right this time. Not every label is a trap.',
      },
      {
        kind: 'sortCrate',
        id: 'g2',
        emoji: '🟩',
        label: 'blue',
        question: 'The tag says “blue”, but look at the gem. Where does it really go?',
        crates: ['Blue', 'Other colours'],
        correctCrate: 1,
        why: 'A green gem is not blue. Check the item, not the label.',
      },
      {
        kind: 'sortCrate',
        id: 'g3',
        emoji: '🟣',
        label: 'blue',
        question: 'Another label from the sorter. Where does this one really go?',
        crates: ['Blue', 'Other colours'],
        correctCrate: 1,
        why: 'Purple is not blue. The sorter’s label is just a guess.',
      },
      {
        kind: 'sortCrate',
        id: 'g4',
        emoji: '🟦',
        label: 'not blue',
        question:
          'The sorter only saw round blue gems in training, so it calls this square blue gem “not blue”. Where does it really go?',
        crates: ['Blue', 'Other colours'],
        correctCrate: 0,
        why: 'The gem is blue. The sorter learned “round” as part of “blue”, and that shortcut failed.',
      },
      {
        kind: 'sortCrate',
        id: 'g5',
        emoji: '🟢',
        label: 'blue',
        question:
          'The sorter learned from a set where every blue gem was round, so it now calls every round gem blue. Where does this round green gem really go?',
        crates: ['Blue', 'Other colours'],
        correctCrate: 1,
        why: 'It learned the shortcut “round = blue” from its examples. A shortcut like that is a bias.',
      },
      {
        kind: 'sortCrate',
        id: 'g6',
        emoji: '🔷',
        label: 'not a gem',
        question:
          'The sorter only saw smooth round gems, so it calls this cut gem “not a gem”. Where does it really go?',
        crates: ['Gem', 'Not a gem'],
        correctCrate: 0,
        why: 'It is a gem, just cut. The sorter learned “smooth and round” as part of “gem”, so a new shape broke its shortcut.',
      },
    ],
  },
  {
    id: '2-2',
    title: 'The decision loop',
    blurb: 'Input, pattern, guess, feedback. Then see what happens when one step goes wrong.',
    difficulty: 'Expert',
    tasks: [
      {
        kind: 'orderSteps',
        id: 'o1',
        emoji: '🔁',
        question: 'Bolt is about to make a prediction. Put the loop in order.',
        steps: [
          'Take in the input: a photo, a question or a message.',
          'Compare it with patterns learned from training data.',
          'Make a guess and give it a confidence score.',
          'Get feedback and adjust the pattern.',
        ],
        why: 'Input, pattern, guess, feedback. The loop repeats every time, and feedback changes the pattern.',
      },
      {
        kind: 'judgeClaim',
        id: 'j1',
        emoji: '🐺',
        claim: 'A wildlife camera AI keeps calling a husky in the snow a wolf.',
        source: 'An AI trained on photos of wolves in snow',
        question: 'Why does it make that mistake?',
        options: [
          'It learned “snow” as part of the wolf pattern',
          'It is trying to trick you',
          'Huskies really are wolves',
          'The camera was broken',
        ],
        answer: 'It learned “snow” as part of the wolf pattern',
        why: 'The training photos taught it a shortcut: wolf = snow. That shortcut fails on a husky in snow.',
      },
      {
        kind: 'judgeClaim',
        id: 'j2',
        emoji: '🐈',
        claim: 'An AI says it is 99% sure a blurry photo shows a cat.',
        source: 'A photo app',
        question: 'What does the 99% actually mean?',
        options: [
          'It matched its learned pattern strongly, but it can still be wrong',
          'It has checked the photo with a person',
          'It is right 99 times out of 100',
          'It is always right when it is that sure',
        ],
        answer: 'It matched its learned pattern strongly, but it can still be wrong',
        why: 'Confidence shows how strongly the answer fits the pattern. It is not proof — a confident guess can still be wrong.',
      },
      {
        kind: 'judgeClaim',
        id: 'j3',
        emoji: '📧',
        claim:
          'A spam filter trained only on English emails starts missing spam written in Spanish.',
        source: 'An email filter',
        question: 'What is the best explanation?',
        options: [
          'It never learned patterns from Spanish examples',
          'Spanish emails are always safe',
          'The filter decided to stop working',
          'Spam only exists in English',
        ],
        answer: 'It never learned patterns from Spanish examples',
        why: 'The filter can only recognise patterns it was trained on. New kinds of input need new examples.',
      },
      {
        kind: 'judgeClaim',
        id: 'j4',
        emoji: '🚗',
        claim:
          'A toy self-driving car works perfectly in the hallway. On a carpet, it swerves into the wall.',
        source: 'A car trained only on smooth hallway floors',
        question: 'Why does it fail on carpet?',
        options: [
          'The carpet is a new input its training never covered',
          'Its sensors stopped working when the room got brighter',
          'It learned that walls are safe to touch',
          'It was trained on too many different floors',
        ],
        answer: 'The carpet is a new input its training never covered',
        why: 'It learned one kind of floor. A new surface is outside its training, so its pattern does not fit.',
      },
    ],
  },
]
