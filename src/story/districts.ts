export type StationIcon = 'sort' | 'pattern' | 'truth' | 'order' | 'vault' | 'relay'

export interface Station {
  id: number
  name: string
  lesson: string
  blurb: string
  /** Shown while the station is still locked. */
  hint: string
  icon: StationIcon
}

export const STATIONS: Station[] = [
  {
    id: 1,
    name: 'The Sorting Yard',
    lesson: 'What AI Is & How It Learns',
    blurb: 'Spot AI in your day, fix its labels and clean up its training data.',
    hint: '',
    icon: 'sort',
  },
  {
    id: 2,
    name: 'Pattern Plaza',
    lesson: 'How AI Thinks & Decides',
    blurb: 'Find the pattern, follow the decision loop and see why a sure guess can fail.',
    hint: 'Light up District 1 first.',
    icon: 'pattern',
  },
  {
    id: 3,
    name: 'Signal Square',
    lesson: 'Checking AI’s Answers',
    blurb: 'Check the source before you believe a confident answer.',
    hint: 'Light up District 2 first.',
    icon: 'truth',
  },
  {
    id: 4,
    name: 'Word Workshop',
    lesson: 'Prompting AI Well',
    blurb: 'Turn vague wishes into clear prompts that get useful answers.',
    hint: 'Light up District 3 first.',
    icon: 'order',
  },
  {
    id: 5,
    name: 'Vault Gate',
    lesson: 'Privacy & Safety',
    blurb: 'Guard your footprint, your passwords and your private details.',
    hint: 'Light up District 4 first.',
    icon: 'vault',
  },
  {
    id: 6,
    name: 'The Relay Tower',
    lesson: 'Final Review',
    blurb: 'One last run through every lesson to bring the whole city back online.',
    hint: 'Light up District 5 first.',
    icon: 'relay',
  },
]

/** Station ids in journey order — the shape of the whole progression. */
export const STATION_IDS = STATIONS.map((s) => s.id)
