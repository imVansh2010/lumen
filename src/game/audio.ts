/* Tiny WebAudio engine — every sound is synthesized, no asset files. */

import { TRACKS, loadTrack, saveTrack, type TrackId } from './music'
import { noise } from './music/noise'
import type { Scene, Track } from './music/types'

let ctx: AudioContext | null = null
let enabled = true
let master: GainNode | null = null

function ac(): AudioContext | null {
  if (!ctx) {
    const AC =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AC) return null
    ctx = new AC()
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** How long a browser may take to start the audio after a press, in milliseconds. */
const WAKE = 1000
let lastPress = -Infinity

/** Call from a real user gesture so the browser lets audio play. */
export function unlockAudio(): void {
  lastPress = performance.now()
  ac()
}

/** False while the browser holds the audio back, which it does until the first press. A sound
    scheduled then isn't dropped: it waits, and goes off late together with all the others. The
    sound of the press itself may wait, because the audio is just starting. */
function audible(): boolean {
  return ac()?.state === 'running' || performance.now() - lastPress < WAKE
}

function out(): GainNode | null {
  const c = ac()
  if (!c) return null
  if (!master) {
    master = c.createGain()
    master.gain.value = enabled ? 1 : 0
    master.connect(c.destination)
  }
  return master
}

export function setAudioEnabled(v: boolean): void {
  enabled = v
  if (!v) stopMusic()
  // Also takes what is already playing, and fades a little so it doesn't click.
  if (master && ctx) master.gain.setTargetAtTime(v ? 1 : 0, ctx.currentTime, 0.03)
}

/* --------------------------------- SFX ----------------------------------- */

function tone(
  freq: number,
  start: number,
  dur: number,
  type: OscillatorType,
  vol = 0.06,
  glideTo?: number,
): void {
  const c = ac()
  const dest = out()
  if (!c || !dest || !enabled || !audible()) return
  const t0 = c.currentTime + start
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, t0)
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(1, glideTo), t0 + dur)
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  osc.connect(g)
  g.connect(dest)
  osc.start(t0)
  osc.stop(t0 + dur + 0.05)
}

/** A burst of filtered noise — relays clacking, wires fizzing, or a low rumble. */
function noiseHit(
  start: number,
  dur: number,
  vol: number,
  freq: number,
  type: BiquadFilterType = 'bandpass',
): void {
  const c = ac()
  const dest = out()
  if (!c || !dest || !enabled || !audible()) return
  const buf = noise(c)
  const t0 = c.currentTime + start
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const filter = c.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = 1.2
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t0)
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.03)
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
  src.connect(filter)
  filter.connect(g)
  g.connect(dest)
  src.start(t0)
  src.stop(t0 + dur + 0.05)
}

/** A cold, glassy strain: a sine with a lightly detuned octave partial on top,
    so a UI cue reads as synthetic rather than as a nursery chime. */
function glassTone(freq: number, start: number, dur: number, vol: number): void {
  tone(freq, start, dur, 'sine', vol)
  tone(freq * 2.01, start, Math.max(0.06, dur * 0.6), 'sine', vol * 0.3)
}

let lastTick = 0
let lastKey = 0

/* Notes from the key of the music, D major. */
const KEY_NOTES = [1174.66, 1318.51, 1479.98, 1760.0]

export const sfx = {
  click() {
    tone(760, 0, 0.045, 'square', 0.022)
    tone(1520, 0.008, 0.05, 'sine', 0.013)
  },
  /** A keystroke on the title's console and the login page: like `type()`, but on
      notes that fit the music. */
  consoleKey() {
    const now = performance.now()
    if (now - lastKey < 30) return
    lastKey = now
    const f = KEY_NOTES[(Math.random() * KEY_NOTES.length) | 0]
    tone(f, 0, 0.034, 'triangle', 0.055, f * 1.08)
    tone(f * 2, 0.005, 0.022, 'sine', 0.013)
  },
  /** Soft keys tick while the story types itself out (throttled). */
  type() {
    const now = performance.now()
    if (now - lastTick < 32) return
    lastTick = now
    tone(1150 + Math.random() * 320, 0, 0.038, 'triangle', 0.075)
  },
  whoosh() {
    duckMusic(0.7)
    tone(180, 0, 0.35, 'sine', 0.05, 520)
    tone(240, 0.05, 0.3, 'triangle', 0.03, 640)
  },
  /** Title to story: a rush that builds until the clouds close (about one
      second), then a soft chord as they part. Timed to LaunchSequence. */
  launch() {
    duckMusic(2.0)
    glassTone(880, 0, 0.16, 0.04)
    tone(110, 0.02, 1.1, 'sine', 0.065, 720)
    tone(165, 0.08, 1.0, 'triangle', 0.025, 990)
    noiseHit(0.25, 1.3, 0.035, 1100)
    glassTone(587.33, 1.25, 0.6, 0.035)
    glassTone(880, 1.35, 0.7, 0.028)
  },
  chime() {
    duckMusic(1.0)
    glassTone(587.33, 0, 0.3, 0.05)
    glassTone(880.0, 0.09, 0.34, 0.04)
    glassTone(1174.66, 0.18, 0.4, 0.03)
  },
  upload() {
    duckMusic(0.9)
    glassTone(587.33, 0, 0.09, 0.045)
    glassTone(880.0, 0.07, 0.11, 0.042)
    glassTone(1174.66, 0.15, 0.16, 0.034)
  },
  alarm() {
    duckMusic(0.9)
    tone(300, 0, 0.16, 'sawtooth', 0.045, 180)
    tone(300, 0.22, 0.16, 'sawtooth', 0.045, 180)
  },
  /** The whole grid giving out under Echo: the mains groan and sag for a long,
      heavy few seconds, then everything lands on one deep, final thud. */
  blackout() {
    duckMusic(3.4)
    // a short circuit fizz as the wrong line is cut
    noiseHit(0, 0.6, 0.055, 2600)
    // the mains hum sags away — two detuned voices sliding down together
    tone(196, 0, 2.6, 'sawtooth', 0.05, 42)
    tone(197.5, 0.04, 2.7, 'sawtooth', 0.035, 40)
    tone(98, 0.08, 2.9, 'triangle', 0.045, 30)
    tone(49, 0.14, 3.1, 'sine', 0.09, 24)
    // a low rumble rolls underneath, then the last light drops
    noiseHit(0.2, 2.4, 0.03, 220, 'lowpass')
    tone(58, 2.1, 1.0, 'sine', 0.09, 26)
  },
  boot() {
    duckMusic(1.0)
    // a low servo winding up, then one clean glass strike as the unit comes on
    tone(150, 0, 0.34, 'sawtooth', 0.03, 560)
    tone(75, 0.02, 0.36, 'sine', 0.05, 280)
    glassTone(660, 0.26, 0.3, 0.045)
  },
  success() {
    duckMusic(1.6)
    // open fifths rather than a major arpeggio — lifted, not nursery-bright
    ;[587.33, 880.0, 1174.66].forEach((f, i) => glassTone(f, i * 0.1, 0.26, 0.05))
    glassTone(1567.98, 0.34, 0.44, 0.038)
  },
  /** The surge clock in its last seconds: a dry click that sharpens as the
      number gets small, so the pressure is audible without being a siren. */
  tick(urgent = false) {
    tone(urgent ? 1240 : 900, 0, 0.03, 'square', urgent ? 0.028 : 0.018)
  },
  /** The surge clock reaching zero: the belt's whine drops away underneath. */
  timeUp() {
    duckMusic(1.2)
    tone(560, 0, 0.5, 'triangle', 0.045, 140)
    tone(280, 0.04, 0.55, 'sine', 0.04, 90)
    noiseHit(0, 0.5, 0.028, 700)
  },
  /** Gentle "not quite" for wrong answers — never scary. */
  nudge() {
    tone(300, 0, 0.14, 'sine', 0.045)
    tone(240, 0.14, 0.18, 'sine', 0.04)
  },
  /** A picture lands in the right crate. */
  sort() {
    duckMusic(0.6)
    tone(660, 0, 0.08, 'triangle', 0.04, 990)
    glassTone(990, 0.09, 0.26, 0.045)
  },
  /** Districts shutting down, left to right: a relay clacks, the line drains
      away, and each district lands a little lower and heavier than the last. */
  powerDown(step = 0) {
    duckMusic(2.8)
    const base = 300 - step * 42
    noiseHit(0, 0.18, 0.06, 900) // relay clack
    tone(base, 0.02, 1.0, 'sawtooth', 0.05, 46 + step)
    tone(base * 0.5, 0.05, 1.2, 'triangle', 0.045, 32)
    tone(64 - step * 5, 0.45, 1.2, 'sine', 0.09, 26) // deep thud as it dies
  },
  /** One light coming back on — brighter for each light in a district. */
  lightOn(step = 0) {
    glassTone(587.33 + step * 146.83, 0, 0.26, 0.05)
    glassTone(1174.66 + step * 293.66, 0.05, 0.3, 0.028)
  },
  /** Placing a step or ticking a tile: a soft two-note tick, a little higher
      when it goes in and lower when it comes back out. */
  tap(on = true) {
    tone(on ? 920 : 660, 0, 0.035, 'triangle', 0.025)
    tone(on ? 1380 : 990, 0.012, 0.045, 'sine', 0.014)
  },
  /** The bright little data-stamp that lands with a correct answer's case
      chime, so a right pick reads as *saved* rather than just pleasant. */
  stamp() {
    noiseHit(0, 0.06, 0.018, 2600)
    glassTone(1760, 0.005, 0.16, 0.022)
  },
  /** Seconds bought back on the surge belt. */
  timeBonus() {
    tone(880, 0, 0.07, 'triangle', 0.03, 1320)
    glassTone(1320, 0.05, 0.16, 0.028)
  },
  /** Light rushing through the air for `seconds`, rising until it lands. */
  rush(seconds: number) {
    duckMusic(seconds + 0.4)
    noiseHit(0, seconds, 0.012, 900)
    tone(196, 0, seconds, 'sine', 0.022, 587.33)
  },
  /** The light landing: a deep, soft thump. */
  land() {
    tone(130, 0, 0.5, 'sine', 0.07, 55)
    noiseHit(0, 0.35, 0.016, 420, 'lowpass')
  },
  /** Lights coming on one after another for `seconds`, climbing as they spread. */
  cascade(seconds: number, step = 0) {
    const COUNT = 14
    for (let i = 0; i < COUNT; i++) {
      const note = KEY_NOTES[i % KEY_NOTES.length] * (i >= COUNT / 2 ? 1 : 0.5)
      glassTone(note * (1 + step * 0.12), (i / COUNT) ** 1.2 * seconds, 0.22, 0.014)
    }
  },
  /** A firework far overhead: a soft thud and a crackle. */
  firework() {
    noiseHit(0, 0.45, 0.02, 260, 'lowpass')
    noiseHit(0.12, 0.7, 0.006, 3400)
  },
  /** One star landing during the relight ceremony, climbing with the count. */
  star(step = 0) {
    const f = 1174.66 * Math.pow(2, step / 12)
    glassTone(f, 0, 0.24, 0.035)
    tone(f * 1.5, 0.04, 0.2, 'sine', 0.012)
  },
  /** Leaving a station for the map: a short, soft lift downward. */
  map() {
    tone(720, 0, 0.16, 'sine', 0.03, 360)
    glassTone(440, 0.08, 0.2, 0.02)
  },
  /** A whole new district unlocking: four rising notes, broader than a case
      chime and quieter than the end-of-district fanfare. */
  unlock() {
    duckMusic(2.2)
    ;[440, 587.33, 739.99, 987.77].forEach((f, i) => glassTone(f, i * 0.085, 0.3, 0.04))
  },
  /** A whole station finished — small fanfare. */
  fanfare() {
    duckMusic(1.8)
    ;[587.33, 880.0, 1174.66].forEach((f, i) => glassTone(f, i * 0.12, 0.32, 0.05))
    glassTone(1760.0, 0.46, 0.55, 0.034)
  },
}

/* -------------------------------- Music ---------------------------------- */

/* The soundtracks are in music/. This part plays one of them a bar at a time. */

/** Scenes come in at the top of a section, so nobody hears half a phrase. */
const SECTION_BARS = 8
/** Seconds of music that are always planned already. Building the 3D city can keep the page busy for a
    few seconds, and with less the music would run out meanwhile. */
const AHEAD = 4

interface Music {
  gain: GainNode
  track: Track
  play: ReturnType<Track['open']>
  timer: number
  nextBarTime: number
}
let music: Music | null = null
let trackId: TrackId = loadTrack()
let scene: Scene = 'calm'
/** The next bar of every scene, so going back to one doesn't start it over. */
let bars: Record<Scene, number> = { calm: 0, dark: 0 }

/** Tells the soundtrack what is going on. It changes at the next bar. */
export function setMusicScene(next: Scene): void {
  if (next === scene) return
  scene = next
  bars[next] = Math.ceil(bars[next] / SECTION_BARS) * SECTION_BARS
}

export const currentTrack = (): TrackId => trackId

/** Swaps the soundtrack, and remembers the choice in this browser. */
export function chooseTrack(id: TrackId): void {
  if (id === trackId) return
  trackId = id
  saveTrack(id)
  bars = { calm: 0, dark: 0 }
  if (!music) return
  stopMusic()
  startMusic()
}

/** Text is typing itself out. */
let hushed = false
/** When the last of the big sounds playing now is over, on the audio clock. */
let duckedUntil = 0

/** Moves the music to where it should be. Always a gentle slope from wherever it is, and never far
    down: it should make room without seeming to stop. */
function settleMusic(): void {
  if (!music || !ctx) return
  const now = ctx.currentTime
  const { full, hush, duck } = music.track
  const rest = hushed ? hush : full
  const p = music.gain.gain
  p.cancelScheduledValues(now)
  p.setValueAtTime(p.value, now)
  if (duckedUntil > now) {
    p.setTargetAtTime(Math.min(duck, rest), now, 0.12)
    p.setTargetAtTime(rest, duckedUntil, 0.5)
  } else p.setTargetAtTime(rest, now, 0.3)
}

/** Eases the music down while a bigger sound plays, then swells it back. */
function duckMusic(seconds = 1.2): void {
  if (!ctx) return
  // A short sound can't cut a longer one's room off.
  duckedUntil = Math.max(duckedUntil, ctx.currentTime + seconds)
  settleMusic()
}

/** Holds the music down for as long as needed (e.g. a line typing itself out). */
export function hushMusic(): void {
  hushed = true
  settleMusic()
}

/** Brings the music back to full after `hushMusic`. */
export function clearHush(): void {
  hushed = false
  settleMusic()
}

export function startMusic(): void {
  const c = ac()
  const dest = out()
  if (!c || !dest || !enabled || music) return
  const track: Track = TRACKS[trackId]
  const gain = c.createGain()
  gain.gain.value = track.full
  gain.connect(dest)
  music = {
    gain,
    track,
    play: track.open(c, gain),
    timer: 0,
    nextBarTime: c.currentTime + 0.12,
  }

  const schedule = () => {
    if (!music || !ctx) return
    // If the tab was throttled or the context resumed late, don't dump a pile
    // of bars into the past — jump forward to now.
    if (music.nextBarTime < ctx.currentTime) music.nextBarTime = ctx.currentTime + 0.08
    while (music.nextBarTime < ctx.currentTime + AHEAD) {
      music.play(bars[scene], music.nextBarTime, scene)
      bars[scene] += 1
      music.nextBarTime += music.track.bar
    }
  }

  settleMusic()
  schedule()
  music.timer = window.setInterval(schedule, 300)
}

export function stopMusic(): void {
  if (!music || !ctx) return
  const current = music
  const now = ctx.currentTime
  current.gain.gain.cancelScheduledValues(now)
  current.gain.gain.setValueAtTime(current.gain.gain.value, now)
  current.gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.8)
  window.clearInterval(current.timer)
  music = null
  window.setTimeout(() => {
    try {
      current.gain.disconnect()
    } catch {
      /* already disconnected */
    }
  }, 1200)
}

// While developing, an edit loads this file again. Without this the old music would play on
// under the new one.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    if (music) window.clearInterval(music.timer)
    void ctx?.close()
  })
}
