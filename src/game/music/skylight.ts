import type { Scene, Track } from './types'

/* "Skylight", the second soundtrack, which the dev tools can switch to: slow strings over a
   soft bass, in D major. It has no melody and no beat on purpose, because single notes on top
   of the chords sound like beeping.
   Every note is one voice. Two voices a little out of tune, the usual way to make strings
   sound wide, pulse a few times a second, and on held notes that sounds like beeping too.

     calm    everywhere, lessons included
     dark    the story after the blackout: the same strings, an octave lower and duller

   Notes are MIDI numbers (69 is the A at 440 Hz). */

/** Seconds in one bar, which is one chord. */
const BAR = 3
/** Bars in one line of chords. */
const SECTION = 8
/** How long one bass note takes to hand over to the next. */
const FADE = 0.6

type Chord = [bass: number, ...voices: number[]]

/* The voices move by a step or stay put from one chord to the next. */
const VERSE: Chord[] = [
  [38, 57, 61, 64, 66], // Dmaj9
  [37, 57, 61, 64, 69], // A/C#
  [35, 57, 62, 66, 69], // Bm7
  [43, 57, 59, 62, 66], // Gmaj9
  [42, 57, 62, 66, 69], // D/F#
  [40, 55, 59, 62, 66], // Em9
  [43, 59, 62, 66, 69], // Gmaj9
  [45, 57, 62, 64, 69], // Asus4
]
const BRIDGE: Chord[] = [
  [35, 57, 61, 66, 69], // Bm9
  [42, 57, 61, 64, 66], // F#m7
  [43, 59, 62, 66, 69], // Gmaj9
  [42, 57, 62, 66, 69], // D/F#
  [40, 55, 59, 62, 66], // Em9
  [35, 57, 62, 66, 69], // Bm7
  [43, 57, 59, 62, 66], // Gmaj9
  [45, 57, 61, 64, 69], // A
]

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12)

/** A room made out of fading noise: a soft tail that gets darker as it goes. */
function room(c: BaseAudioContext, seconds: number): AudioBuffer {
  const length = Math.floor(c.sampleRate * seconds)
  const buffer = c.createBuffer(2, length, c.sampleRate)
  for (let side = 0; side < 2; side++) {
    const data = buffer.getChannelData(side)
    let last = 0
    for (let i = 0; i < length; i++) {
      const at = i / length
      last += (Math.random() * 2 - 1 - last) * (0.5 - 0.42 * at)
      data[i] = last * (1 - at) ** 3 * Math.min(1, i / 400)
    }
  }
  return buffer
}

function open(c: BaseAudioContext, dest: AudioNode) {
  /* Everything goes out dry, and the strings into the room as well. The ways out are made
     once and shared by all notes, which keeps slow computers happy. */
  const reverb = c.createConvolver()
  reverb.buffer = room(c, 2.8)
  reverb.connect(dest)

  /** Where the four voices sit, from left to right. */
  const seats = [-0.5, -0.17, 0.17, 0.5].map((pan) => {
    const seat = c.createStereoPanner()
    seat.pan.value = pan
    seat.connect(dest)
    const send = c.createGain()
    send.gain.value = 0.5
    seat.connect(send)
    send.connect(reverb)
    return seat
  })

  const level = (to: AudioNode): GainNode => {
    const g = c.createGain()
    g.gain.value = 0
    g.connect(to)
    return g
  }

  const osc = (type: OscillatorType, freq: number, t: number, end: number, to: AudioNode) => {
    const o = c.createOscillator()
    o.type = type
    o.frequency.value = freq
    o.connect(to)
    o.start(t)
    o.stop(end)
  }

  /** Warm strings: a saw with the top taken off. The room makes them wide. */
  const strings = (note: number, t: number, vol: number, bright: number, to: AudioNode) => {
    const end = t + BAR + 1.6
    const g = level(to)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 1.3)
    g.gain.setValueAtTime(vol, t + BAR - 0.2)
    g.gain.linearRampToValueAtTime(0, end)
    const top = c.createBiquadFilter()
    top.type = 'lowpass'
    top.Q.value = 0.4
    top.frequency.setValueAtTime(bright * 0.7, t)
    top.frequency.linearRampToValueAtTime(bright, t + BAR * 0.5)
    top.frequency.linearRampToValueAtTime(bright * 0.7, end)
    top.connect(g)
    osc('sawtooth', hz(note), t, end, top)
  }

  /** The bass: a sine, with a triangle on top so small speakers have something to play. */
  const bass = (note: number, t: number, vol: number) => {
    const end = t + BAR + FADE
    const g = level(dest)
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + FADE)
    g.gain.setValueAtTime(vol, t + BAR)
    g.gain.linearRampToValueAtTime(0, end)
    osc('sine', hz(note), t, end, g)
    const upper = c.createGain()
    upper.gain.value = 0.35
    upper.connect(g)
    osc('triangle', hz(note + 12), t, end, upper)
  }

  const chord = (voices: number[], t: number, vol: number, bright: number) =>
    voices.forEach((note, i) => strings(note, t, vol, bright, seats[i]))

  const play: Record<Scene, (section: number, bar: number, t: number) => void> = {
    calm(section, bar, t) {
      // Every third line of four has its own chords.
      const [root, ...voices] = (section % 4 === 2 ? BRIDGE : VERSE)[bar]
      chord(voices, t, 0.017, 800)
      bass(root, t, 0.036)
    },
    dark(_section, bar, t) {
      const [root, ...voices] = BRIDGE[bar]
      chord(voices.map((v) => v - 12).slice(1), t, 0.025, 520)
      bass(root, t, 0.04)
    },
  }

  return (bar: number, t: number, scene: Scene) =>
    play[scene](Math.floor(bar / SECTION), bar % SECTION, t)
}

export const skylight: Track = {
  name: 'Skylight',
  bar: BAR,
  full: 0.4,
  duck: 0.18,
  hush: 0.26,
  open,
}
