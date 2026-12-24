/** What is happening in the game, for soundtracks that change with it. */
export type Scene = 'calm' | 'dark'

export interface Track {
  name: string
  /** Seconds in one bar. */
  bar: number
  /** Volume, and how far it drops under a big sound and under text typing itself out. */
  full: number
  duck: number
  hush: number
  /** Sets up the instruments. What it returns plays one bar at time `t`. */
  open: (c: BaseAudioContext, dest: AudioNode) => (bar: number, t: number, scene: Scene) => void
}
