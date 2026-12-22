export type StationIcon = 'sort' | 'pattern' | 'truth' | 'order' | 'vault' | 'relay'

export interface Station {
  id: number
  name: string
  lesson: string
  blurb: string
  icon: StationIcon
  /** What comes back after parts 1, 2 and 3. Part 4 brings back the whole district. */
  places: [string, string, string]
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
    blurb: 'Learn what uses AI and what doesn’t. Then stop spam and choose good data for Echo.',
    icon: 'sort',
    places: [
      'The container terminal is running',
      'The sorting halls are open',
      'The freight towers are lit',
    ],
    arrive:
      'This is where I sort everything people send me. Half of it has the wrong label, and I learned from all of it. Can you teach Bolt to do it right?',
    glitch: 'I’m the glitch, and I like the yard messy. You’ll run out of lives before you fix it.',
    relit: 'Thank you! The Sorting Yard is lit again. Now I know that good answers need good data.',
  },
  {
    id: 2,
    name: 'Pattern Plaza',
    lesson: 'How AI Thinks & Decides',
    blurb: 'Find patterns, train a gem sorter and learn why AI can be sure and still be wrong.',
    icon: 'pattern',
    places: ['The plaza is open', 'The arcades are open', 'The office towers are lit'],
    arrive:
      'Pattern Plaza is where I make predictions. Lately I’ve been sure of answers that were wrong. I think I learned some bad patterns.',
    glitch: 'Round means blue, and snow means wolf. My patterns are always right!',
    relit: 'My predictions make sense again. I’ll still double-check them, even when I feel sure.',
  },
  {
    id: 3,
    name: 'Signal Square',
    lesson: 'Checking AI’s Answers',
    blurb: 'Learn to check facts, catch made-up answers and spot fake messages.',
    icon: 'truth',
    places: ['The big screens are on', 'The dishes are listening', 'The studios are on air'],
    arrive:
      'Every message in the city comes through Signal Square. I shared things that nobody had checked. Help Bolt learn to check first.',
    glitch: 'Everything I say is true. The moon is made of cheese. You don’t need to check!',
    relit: 'Signal Square is clear. If I’m not sure about something, I’ll say so from now on.',
  },
  {
    id: 4,
    name: 'Word Workshop',
    lesson: 'Talking to AI the Right Way',
    blurb: 'Learn the PROMPT recipe and use it to write prompts that work.',
    icon: 'order',
    places: ['The print works is running', 'The archive is open', 'The newsrooms are lit'],
    arrive:
      'People ask me for things in the Word Workshop. When a request isn’t clear, I have to guess. Teach Bolt how to write a clear prompt.',
    glitch: 'Make it better! Do the thing! You know what I mean. Try to fix these prompts.',
    relit: 'The Workshop is running again. When you ask clearly, I can give you a better answer.',
  },
  {
    id: 5,
    name: 'Vault Gate',
    lesson: 'Staying Safe & Smart',
    blurb: 'Learn to protect private information, build strong passwords and stop scams.',
    icon: 'vault',
    places: ['The gates are guarded', 'The server halls are running', 'The bank towers are locked'],
    arrive:
      'Vault Gate protects everyone’s private information. During the Festival, someone posted one of my codes. Teach Bolt what should stay private.',
    glitch: 'Psst. What’s your password? Your school? Where do you live? Just between us…',
    relit: 'Vault Gate is locked again. From now on, I’ll keep my codes private.',
  },
  {
    id: 6,
    name: 'The Relay Tower',
    lesson: 'Final Review',
    blurb: 'Use everything you’ve learned to reach the top of the tower and bring Lumen back.',
    icon: 'relay',
    places: ['The power station is running', 'The switchyard is live', 'The city center has power'],
    arrive:
      'The Relay Tower connects every district. If Bolt remembers everything you taught him, he can pass it all on to me.',
    glitch: 'You found me. This is your last chance to give up, Trainer.',
    relit:
      'All six districts are back on. At the next Festival, I’ll have people check every upload before I learn from it. Thank you, Trainer.',
  },
]

/** Station ids in journey order. */
export const STATION_IDS = STATIONS.map((s) => s.id)
