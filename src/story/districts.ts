export type StationIcon = 'sort' | 'pattern' | 'truth' | 'order' | 'vault' | 'relay'

export interface Station {
  id: number
  name: string
  lesson: string
  blurb: string
  /** Shown while the station is still locked. */
  hint: string
  icon: StationIcon
  /** Echo's line on the station briefing. */
  arrive: string
  /** What the glitch says when the Check-In starts. */
  glitch: string
  /** Echo's line once the district is back online. */
  relit: string
}

export const STATIONS: Station[] = [
  {
    id: 1,
    name: 'The Sorting Yard',
    lesson: 'What AI Is & How It Learns',
    blurb:
      'Spot the AI in an ordinary day and play spam detective. Then clean up the bad data that started this whole mess.',
    hint: '',
    icon: 'sort',
    arrive:
      'This is where I sort everything people send me. Right now half of it has the wrong label on it, and I learned from all of it. Can you show Bolt how to do it properly?',
    glitch:
      'Glitch here. I like the yard messy, thanks. Bet you can’t clean it up before you run out of lives.',
    relit:
      'The Sorting Yard is lit up again, and I can tell a bee from a wasp. The bees were pretty upset about that one.',
  },
  {
    id: 2,
    name: 'Pattern Plaza',
    lesson: 'How AI Thinks & Decides',
    blurb:
      'Crack a few patterns, then train the Gemstone Sorter yourself and find out how a confident guess can still be wrong.',
    hint: 'Light up District 1 first.',
    icon: 'pattern',
    arrive:
      "Pattern Plaza is where I make predictions. Lately I've been very sure and very wrong. I think I learned some shortcuts I shouldn't have.",
    glitch:
      'Shortcuts are the best part! Round means blue, snow means wolf. Prove me wrong, if you have the lives for it.',
    relit:
      'My predictions make sense again. I’ll still double-check the ones I’m really sure about.',
  },
  {
    id: 3,
    name: 'Signal Square',
    lesson: 'Checking AI’s Answers',
    blurb:
      'Some answers sound sure and are completely made up. Learn to catch them, and to keep your cool when a message tries to rush you.',
    hint: 'Light up District 2 first.',
    icon: 'truth',
    arrive:
      'Every message in the city comes through Signal Square. I passed along things that sounded sure, but nobody had checked them. Help Bolt learn to check first.',
    glitch:
      'Here’s a fact: I’m always right. Here’s another: the moon is made of cheese. Can you tell which one I made up?',
    relit: 'Signal Square is clear. If I’m not sure about something, I’ll say so from now on.',
  },
  {
    id: 4,
    name: 'Word Workshop',
    lesson: 'Talking to AI the Right Way',
    blurb: 'Learn the PROMPT recipe, then use it to rebuild prompts that went wrong.',
    hint: 'Light up District 3 first.',
    icon: 'order',
    arrive:
      "People ask me for things in the Word Workshop. When the request is fuzzy, I guess, and my guesses haven't been great lately. Teach Bolt what a clear prompt looks like.",
    glitch: 'Make it better. Do the thing. You know what I mean! Ha. Fix my prompts if you can.',
    relit: 'The Workshop is running again. Ask me clearly and I’ll get it right more often.',
  },
  {
    id: 5,
    name: 'Vault Gate',
    lesson: 'Staying Safe & Smart',
    blurb:
      'Find what people give away online without meaning to. Later you’ll deal with a pushy stranger and build a password nobody can guess.',
    hint: 'Light up District 4 first.',
    icon: 'vault',
    arrive:
      "Vault Gate guards everyone's private stuff. During the Festival someone posted one of my codes, and that's how the break-in started. Bolt needs to know what stays private.",
    glitch: 'Psst. What’s your password? Your school? Where do you live? Just between us…',
    relit: 'Vault Gate is locked again, and my codes stay with me this time.',
  },
  {
    id: 6,
    name: 'The Relay Tower',
    lesson: 'Final Review',
    blurb:
      'Climb the tower floor by floor using everything you’ve learned. Make it to the top and Lumen comes back.',
    hint: 'Light up District 5 first.',
    icon: 'relay',
    arrive:
      'The Relay Tower links every district. If Bolt gets through this with everything you taught him, I can take it all back in at once.',
    glitch:
      'You found me. Everything I learned from those uploads is up here. Last chance, Trainer.',
    relit:
      'All six districts are back on. Next Festival, I’m checking every upload before I learn from it, and I know who to ask for help.',
  },
]

/** Station ids in journey order. */
export const STATION_IDS = STATIONS.map((s) => s.id)
