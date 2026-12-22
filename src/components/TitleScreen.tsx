import { useEffect, useState } from 'react'
import Skyline from './visuals/skyline/Skyline'
import { warmUpCity } from './visuals/city/load'
import { FULL_POWER, NO_POWER } from './visuals/city/shows'
import EchoOrb from './visuals/EchoOrb'
import { StoryTopBar } from './story/Controls'
import { useTypewriter } from '../hooks/useTypewriter'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { clearHush, hushMusic, sfx } from '../game/audio'
import { IconArrow, IconSkip } from './ui/icons'
import NeonText from './ui/NeonText'

interface Props {
  onPlay: () => void
  /** The jump into the story is playing over this screen. */
  launching: boolean
  onSkipToStations: () => void
  sound: boolean
  onToggleSound: () => void
}

/* The boot log the console prints before the briefing unlocks. Short and
   lowercase, like a terminal.
   The last line is the cue that the button is about to land. */
const BOOT_LINES = ['> connecting to lumen', '> checking all six districts', '> ready when you are']

/** Seconds until district `d` wakes up. */
const wakeAt = (d: number) => 0.9 + d * 0.5

const WORDMARK = 'LUMEN'
/** Milliseconds per revealed character. */
const TYPE_MS = 44
/** Beat held after a line lands before the next one starts. */
const LINE_GAP_MS = 320

function BootLine({ text, caret = false }: { text: string; caret?: boolean }) {
  return (
    <p className="max-w-full font-display text-xl font-semibold leading-snug tracking-[0.08em] text-glow sm:text-3xl sm:tracking-[0.14em]">
      {/* An empty line has no height, so the caret would sit too high until the
          first letter. A zero-width space holds the line open. */}
      {text || '\u200B'}
      {caret && <span className="typewriter-caret" aria-hidden />}
    </p>
  )
}

export default function TitleScreen({
  onPlay,
  launching,
  onSkipToStations,
  sound,
  onToggleSound,
}: Props) {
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
  // The console is done and only waits for a click: a good moment to build the 3D city.
  useEffect(() => {
    if (ready) warmUpCity()
  }, [ready])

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
    <div className="relative h-full w-full overflow-hidden">
      <div
        className="absolute inset-0"
        style={launching ? { animation: 'launch-zoom 1s ease-in both' } : undefined}
      >
        {/* The city wakes up with the console: each district powers on in turn while the
          boot log prints. */}
        <Skyline lights={FULL_POWER} before={NO_POWER} at={wakeAt} still={reduced} />
      </div>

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
      <div
        className="relative z-20 flex h-full w-full flex-col items-center justify-center px-6 text-center"
        style={launching ? { animation: 'launch-out 0.65s ease-in both' } : undefined}
      >
        {/* Echo rides inside the column rather than at a fixed `top`, so she
            scales with the root font-size and can never overlap the text. */}
        <h1
          className="font-display text-5xl font-extrabold leading-none tracking-[0.35em] text-white sm:text-8xl"
          style={{ textShadow: '0 0 28px rgba(156,200,255,0.6)', paddingLeft: '0.35em' }}
          aria-label="Lumen"
        >
          <NeonText text={WORDMARK} delay={0.25} step={0.18} duration={0.9} loose={3} />
        </h1>

        <div className="pointer-events-none mb-2 mt-9">
          <div className="animate-float-slow">
            <EchoOrb mood="happy" size="7.5rem" />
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

        {/* An empty outline while the log prints; it fills white when the last
            line lands. Full size from the first frame, so nothing shifts. */}
        <button
          type="button"
          onClick={onPlay}
          disabled={!ready}
          className="btn-start mt-12"
          aria-label="Start the briefing"
        >
          <span className="relative">Start the briefing</span>
          <IconArrow className="btn-start-arrow" />
        </button>

        <button
          type="button"
          onClick={onSkipToStations}
          className="mt-7 inline-flex items-center gap-2.5 text-lg sm:text-xl text-white/70 transition-colors hover:text-white"
        >
          <IconSkip className="h-6 w-6" /> Skip to the districts
        </button>
      </div>
    </div>
  )
}
