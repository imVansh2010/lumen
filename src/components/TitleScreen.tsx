import { useEffect, useState } from 'react'
import SkyCity, { type PowerBand } from './visuals/SkyCity'
import EchoOrb from './visuals/EchoOrb'
import { StoryTopBar } from './Controls'
import { useTypewriter } from '../hooks/useTypewriter'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { clearHush, hushMusic, sfx } from '../game/audio'
import { IconPlay, IconSkip } from './ui/icons'

interface Props {
  onPlay: () => void
  onSkipToStations: () => void
  sound: boolean
  onToggleSound: () => void
}

/* The boot log the console prints before the briefing unlocks. Kept in the
   machine's own voice — short telemetry lines, lowercase, one per beat — so the
   first thing the player reads is a system waking up, not a marketing blurb.
   The last line is the cue that the button is about to land. */
const BOOT_LINES = [
  '> lumen uplink established',
  '> initializing systems',
  '> crew manifest: bolt-01 online',
  '> briefing ready',
]

/* The city wakes up with the console: it starts dark and each district powers
   on in turn, left to right, while the boot log prints. */
const WAKE_BANDS: PowerBand[] = Array.from({ length: 6 }, (_, i) => ({
  district: i,
  lo: 0,
  hi: 1,
  delay: 1.2 + i * 0.55,
}))
const ALL_ON = WAKE_BANDS.map(() => 1)

const WORDMARK = 'LUMEN'

/** Milliseconds per revealed character. */
const TYPE_MS = 44
/** Beat held after a line lands before the next one starts. */
const LINE_GAP_MS = 320

function BootLine({ text, caret = false }: { text: string; caret?: boolean }) {
  return (
    <p
      className="max-w-full font-display text-2xl font-semibold leading-snug tracking-[0.08em] text-glow sm:text-3xl sm:tracking-[0.14em]"
      style={{
        textShadow: '0 0 18px rgba(156,200,255,0.55), 0 0 46px rgba(156,200,255,0.25)',
      }}
    >
      {text}
      {caret && <span className="typewriter-caret" aria-hidden />}
    </p>
  )
}

export default function TitleScreen({ onPlay, onSkipToStations, sound, onToggleSound }: Props) {
  const reduced = useReducedMotion()
  const [lineIndex, setLineIndex] = useState(0)

  const lastLine = BOOT_LINES.length - 1
  const line = BOOT_LINES[lineIndex]
  const { shown, done } = useTypewriter(line, { interval: TYPE_MS, instant: reduced })

  // The button belongs to the end of the log, so it only arms once the last
  // line has landed. Declared above the effects that read it — an effect's
  // dependency array is evaluated during render, where a later `const` would
  // still be in its temporal dead zone.
  const ready = reduced || (lineIndex >= lastLine && done)

  const printed = reduced ? BOOT_LINES : BOOT_LINES.slice(0, lineIndex)

  // Walk down the log once the current line has finished printing.
  useEffect(() => {
    if (reduced || !done || lineIndex >= lastLine) return
    const id = window.setTimeout(() => setLineIndex((i) => i + 1), LINE_GAP_MS)
    return () => window.clearTimeout(id)
  }, [done, reduced, lineIndex, lastLine])

  // One sharp console blip per revealed character while the log prints.
  useEffect(() => {
    if (!sound || reduced || done) return
    sfx.consoleKey()
  }, [shown, sound, reduced, done])

  // Hush the music bed under the log so the keystrokes read clearly, then let it
  // swell back the moment the last line lands.
  useEffect(() => {
    if (!sound || reduced) return
    if (ready) {
      clearHush()
      return
    }
    hushMusic()
    return () => clearHush()
  }, [ready, sound, reduced])

  return (
    <div className="scanlines relative h-full w-full overflow-hidden">
      <SkyCity levels={ALL_ON} bands={reduced ? [] : WAKE_BANDS} />

      {/* Dark scrim keeps the console text crisp over the busy sky */}
      <div className="absolute inset-0 bg-navy-950/50" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ boxShadow: 'inset 0 0 220px 70px rgba(5,11,26,0.92)' }}
      />
      {/* Extra pool of darkness behind the text */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(680px 460px at 50% 50%, rgba(5,11,26,0.92), transparent 74%)',
        }}
      />

      <StoryTopBar onSkip={onSkipToStations} sound={sound} onToggleSound={onToggleSound} />

      {/* One centred column — Echo, the log it prints, then the button — sitting
          dead in the middle of the viewport, with generous gaps between the
          groups so the screen breathes instead of stacking up. */}
      <div className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center">
        {/* Echo rides inside the column rather than at a fixed `top`, so she
            scales with the root font-size and can never overlap the text; the
            skyline measures this box for clearance. */}
        <h1
          className="font-display text-6xl font-extrabold tracking-[0.35em] text-white sm:text-7xl"
          style={{ textShadow: '0 0 28px rgba(156,200,255,0.6)', paddingLeft: '0.35em' }}
          aria-label="Lumen"
        >
          {WORDMARK.split('').map((ch, i) => (
            <span
              key={i}
              aria-hidden
              className="inline-block"
              style={{ animation: `letter-on 0.9s ease-out ${0.25 + i * 0.18}s both` }}
            >
              {ch}
            </span>
          ))}
        </h1>

        <div className="title-echo pointer-events-none mt-8">
          <div className="animate-float-slow">
            <EchoOrb mood="happy" size="6.5rem" />
          </div>
        </div>

        {/* The log is printed over a spacer holding the *finished* log, so the
            block is exactly as tall as the last line will make it — at any font
            size or wrap. Lines landing one by one therefore never nudge Echo or
            the button. */}
        <div className="relative mt-10 w-full max-w-3xl">
          <div className="invisible flex flex-col items-center gap-4" aria-hidden>
            {BOOT_LINES.map((text) => (
              <BootLine key={text} text={text} />
            ))}
          </div>
          <div className="absolute inset-0 flex flex-col items-center gap-4" aria-live="polite">
            {printed.map((text) => (
              <BootLine key={text} text={text} />
            ))}
            {!reduced && <BootLine text={shown} caret={!done} />}
          </div>
        </div>

        {/* Sits directly under the text and only fades in once the log has
            finished printing. */}
        <div
          className={`mt-12 transition-all duration-500 ${
            ready ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0'
          }`}
        >
          <button
            type="button"
            onClick={onPlay}
            disabled={!ready}
            className="btn btn-primary w-full max-w-md gap-3 whitespace-nowrap px-10 py-5 text-2xl sm:w-auto sm:px-16 sm:text-3xl"
            aria-label="Start the briefing"
          >
            <IconPlay className="h-8 w-8" /> Start the briefing
          </button>
        </div>

        <button
          type="button"
          onClick={onSkipToStations}
          className="mt-8 inline-flex items-center gap-2 font-mono text-xs font-medium uppercase tracking-[0.25em] text-white/55 transition-colors hover:text-glow sm:text-sm"
        >
          <IconSkip className="h-5 w-5" /> Skip to the districts
        </button>
      </div>
    </div>
  )
}
