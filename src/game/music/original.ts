import { noise } from './noise'
import type { Track } from './types'

/* The first soundtrack, and the one that plays. Its notes are unchanged, only a little louder,
   and each chord now lasts until the next one has come in. */

/* The score is written for the *feeling of the world*, not a genre. Lumen is a
   cold, enormous machine-city that is quietly thinking, so the bed is built
   from evolving textures rather than a tune: a deep sub drone that never sits
   still, wide detuned pads, a dry 16-step "processing" grid ticking like a
   system working through a task, and a sparse FM-bell motif for the
   intelligence watching it all. Deliberately no drums, no arpeggio chase and
   no theremin glide — this future is calm and precise, not cartoon sci-fi. */

/** Slow enough that each chord is a place you sit in, not a beat you tap. */
const BAR = 4.8
/** Sixteenth-note grid inside one bar — the machine's processing pulse. */
const STEP = BAR / 16

/** How long one chord takes to fade into the next. */
const FADE = 2.6
/** A quarter of a sine wave. Two sounds crossing over along it stay equally loud together, where
    straight lines would leave a dip in the middle. */
const RISE = Float32Array.from({ length: 65 }, (_, i) => Math.sin((i / 64) * (Math.PI / 2)))

/** Fades a sound in from `t`, and out again at the end of `dur`. */
function fadeInOut(level: AudioParam, t: number, dur: number, vol: number): void {
  const up = RISE.map((v) => v * vol)
  level.setValueAtTime(0, t)
  level.setValueCurveAtTime(up, t, FADE)
  level.setValueCurveAtTime(up.slice().reverse(), t + dur - FADE, FADE)
}

/* Open, add9-ish voicings: fifths and added seconds left unresolved so the
   harmony reads vast rather than sentimental. The low voice is the root an
   octave below the pad. */
const CHORDS: number[][] = [
  [73.42, 220.0, 329.63, 369.99, 554.37], // Dmaj9  — home, open sky
  [61.74, 185.0, 246.94, 277.18, 440.0], // Bm9    — searching, unsettled
  [98.0, 196.0, 246.94, 293.66, 392.0], // Gmaj9  — lift, resolve outward
  [55.0, 164.81, 246.94, 329.63, 415.3], // Asus   — suspension, pulls home
]

/* The signature: a few FM bells per bar in D major pentatonic, sparse on
   purpose — the silence between them is what makes the city feel big.
   Positions are in beats; `v` is that note's own level. */
const MOTIF: { at: number; f: number; v: number }[][] = [
  [
    { at: 0, f: 587.33, v: 0.02 },
    { at: 2.5, f: 739.99, v: 0.014 },
    { at: 3.5, f: 880.0, v: 0.017 },
  ],
  [
    { at: 1, f: 659.25, v: 0.016 },
    { at: 3, f: 587.33, v: 0.013 },
  ],
  [
    { at: 0.5, f: 880.0, v: 0.017 },
    { at: 2, f: 739.99, v: 0.014 },
    { at: 3.25, f: 987.77, v: 0.012 },
  ],
  [
    { at: 1, f: 880.0, v: 0.015 },
    { at: 2.75, f: 587.33, v: 0.012 },
  ],
]

/* Which of the sixteen steps carry the dry processing tick — a regular count
   with an accent on the downbeat and the midpoint. */
const PULSE_STEPS = [0, 2, 4, 6, 8, 10, 12, 14]
const PULSE_ACCENT = new Set([0, 8])

/** A wide, cold pad. Two slightly detuned triangle voices per note through a
    gentle lowpass: the shimmer between the detunes keeps the space alive
    without any melody doing the work. */
function pad(
  c: BaseAudioContext,
  freq: number,
  t: number,
  dur: number,
  vol: number,
  dest: AudioNode,
): void {
  const g = c.createGain()
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 900
  filter.Q.value = 0.7
  fadeInOut(g.gain, t, dur, vol)
  filter.connect(g)
  g.connect(dest)
  ;[-7, 7].forEach((detune) => {
    const osc = c.createOscillator()
    osc.type = 'triangle'
    osc.frequency.value = freq
    osc.detune.value = detune
    osc.connect(filter)
    osc.start(t)
    osc.stop(t + dur + 0.05)
  })
}

/** The floor of the mix: two detuned saws behind a lowpass whose cutoff drifts
    on a very slow LFO. It never plays a riff — it just breathes, so the world
    underneath never feels static. */
function subDrone(
  c: BaseAudioContext,
  freq: number,
  t: number,
  dur: number,
  vol: number,
  dest: AudioNode,
): void {
  const g = c.createGain()
  const filter = c.createBiquadFilter()
  filter.type = 'lowpass'
  filter.Q.value = 2.4
  filter.frequency.setValueAtTime(160, t)
  filter.frequency.linearRampToValueAtTime(320, t + dur * 0.5)
  filter.frequency.linearRampToValueAtTime(150, t + dur)
  const lfo = c.createOscillator()
  const lfoGain = c.createGain()
  lfo.type = 'sine'
  lfo.frequency.value = 0.055
  lfoGain.gain.value = 70
  lfo.connect(lfoGain)
  lfoGain.connect(filter.frequency)
  fadeInOut(g.gain, t, dur, vol)
  filter.connect(g)
  g.connect(dest)
  ;[-4, 4].forEach((detune) => {
    const osc = c.createOscillator()
    osc.type = 'sawtooth'
    osc.frequency.value = freq
    osc.detune.value = detune
    osc.connect(filter)
    osc.start(t)
    osc.stop(t + dur + 0.05)
  })
  lfo.start(t)
  lfo.stop(t + dur + 0.05)
}

/** An FM bell: a sine carrier whose frequency is pushed by a fast sine
    modulator, with the modulation index decaying so the strike is metallic and
    the tail rings pure. Glassy and unmistakably synthetic — the score's
    signature timbre, never a music box. */
function fmBell(
  c: BaseAudioContext,
  freq: number,
  t: number,
  vol: number,
  dest: AudioNode,
  ratio = 2.01,
  index = 240,
): void {
  const dur = 3.2
  const carrier = c.createOscillator()
  const modulator = c.createOscillator()
  const modGain = c.createGain()
  const g = c.createGain()
  carrier.type = 'sine'
  carrier.frequency.value = freq
  modulator.type = 'sine'
  modulator.frequency.value = freq * ratio
  modGain.gain.setValueAtTime(index, t)
  modGain.gain.exponentialRampToValueAtTime(1, t + 0.5)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.015)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  modulator.connect(modGain)
  modGain.connect(carrier.frequency)
  carrier.connect(g)
  g.connect(dest)
  carrier.start(t)
  modulator.start(t)
  carrier.stop(t + dur + 0.05)
  modulator.stop(t + dur + 0.05)
}

/** The processing pulse: a dry, bandpassed click on the grid, with no low end
    at all. It reads as a system stepping through work, not as percussion. */
function pulse(c: BaseAudioContext, t: number, vol: number, dest: AudioNode, accent = false): void {
  const buf = noise(c)
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.frequency.value = accent ? 2400 : 3200
  bp.Q.value = 6
  const g = c.createGain()
  const dur = accent ? 0.06 : 0.035
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.004)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(bp)
  bp.connect(g)
  g.connect(dest)
  src.start(t)
  src.stop(t + dur + 0.03)
}

/** A short digital pluck: a sine with a fast decay and a small downward pitch
    drop. Precise — no body, no reverb. */
function pluck(
  c: BaseAudioContext,
  freq: number,
  t: number,
  dur: number,
  vol: number,
  dest: AudioNode,
): void {
  const osc = c.createOscillator()
  const g = c.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, t)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.985, t + dur)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  osc.connect(g)
  g.connect(dest)
  osc.start(t)
  osc.stop(t + dur + 0.05)
}

/** A filtered-noise swell whose band climbs as it opens. Used once per phrase
    as a transition, never as a "whoosh" effect. */
function swell(
  c: BaseAudioContext,
  t: number,
  dur: number,
  vol: number,
  dest: AudioNode,
  from: number,
  to: number,
): void {
  const buf = noise(c)
  const src = c.createBufferSource()
  src.buffer = buf
  src.loop = true
  const bp = c.createBiquadFilter()
  bp.type = 'bandpass'
  bp.Q.value = 1.1
  bp.frequency.setValueAtTime(from, t)
  bp.frequency.exponentialRampToValueAtTime(to, t + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, t)
  g.gain.linearRampToValueAtTime(vol, t + dur * 0.7)
  g.gain.linearRampToValueAtTime(0.0001, t + dur)
  src.connect(bp)
  bp.connect(g)
  g.connect(dest)
  src.start(t)
  src.stop(t + dur + 0.05)
}

function scheduleBar(c: BaseAudioContext, bar: number, t: number, dest: AudioNode): void {
  const chord = CHORDS[bar % CHORDS.length]
  const beat = BAR / 4

  // Foundation: the sub drone grounds the bar, the detuned pads open the space.
  subDrone(c, chord[0], t, BAR + FADE, 0.026, dest)
  chord.slice(1).forEach((f, i) => pad(c, f, t, BAR + FADE, i === 0 ? 0.016 : 0.0085, dest))

  // The processing grid: a dry count across the bar. Quiet enough to be felt
  // more than heard, so it never turns into a beat to dance to.
  PULSE_STEPS.forEach((s) =>
    pulse(c, t + s * STEP, PULSE_ACCENT.has(s) ? 0.0075 : 0.0035, dest, PULSE_ACCENT.has(s)),
  )

  // The motif: sparse FM bells ringing out over the pads.
  MOTIF[bar % MOTIF.length].forEach(({ at, f, v }) => fmBell(c, f, t + at * beat, v, dest))

  // Every other bar, one low inharmonic blip as a distant sonar ping — the
  // world noticing something. Kept rare so it always lands.
  if (bar % 2 === 0) fmBell(c, chord[0] * 2, t + 0.06, 0.012, dest, 3.5, 340)

  // Resolving run on the phrase-closing bar: a short rising sequence of dry
  // digital plucks, like the system working a problem and finding the answer,
  // under a single gentle swell. This is the score's own signature.
  if (bar % 4 === 3) {
    const run = [587.33, 659.25, 739.99, 880.0, 987.77, 1174.66]
    run.forEach((f, i) => pluck(c, f, t + beat * (2.0 + i * 0.24), 1.3, 0.0085, dest))
    swell(c, t + BAR * 0.35, BAR * 0.62, 0.011, dest, 260, 3600)
  }
}

export const original: Track = {
  name: 'Original',
  bar: BAR,
  full: 0.45,
  duck: 0.45 * 0.7,
  hush: 0.45 * 0.65,
  open: (c, dest) => (bar, t) => scheduleBar(c, bar, t, dest),
}
