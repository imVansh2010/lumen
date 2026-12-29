import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { warmUpCity } from './visuals/city/load'
import EchoOrb from './visuals/EchoOrb'
import { StoryTopBar } from './story/Controls'
import { usePageClock } from '../hooks/usePageClock'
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
  /** Where Echo was on the login page. She flies from there to her place here. */
  echoFrom?: DOMRect | null
  sound: boolean
  onToggleSound: () => void
}

/* The boot log the console prints before the briefing unlocks. Short and
   lowercase, like a terminal.
   The last line is the cue that the button is about to land. */
const BOOT_LINES = ['> connecting to lumen', '> checking all six districts', '> ready when you are']

const WORDMARK = 'LUMEN'
/** Milliseconds per revealed character. */
const TYPE_MS = 44
/** Beat held after a line lands before the next one starts. */
const LINE_GAP_MS = 320
/** Echo's way over from the login page. */
const FLIGHT_MS = 1000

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
  echoFrom,
  sound,
  onToggleSound,
}: Props) {
  const reduced = useReducedMotion()
  const [lineIndex, setLineIndex] = useState(0)
  // The log waits until Echo has landed.
  const [landing, setLanding] = useState(Boolean(echoFrom) && !reduced)
  const echo = useRef<HTMLDivElement>(null)
  const lens = useRef<HTMLDivElement>(null)
  const clock = usePageClock()
  // Coming from the login page she is drawn at the size she had there and scaled down, so
  // the first frame here looks exactly like the last one there.
  const flying = reduced ? null : (echoFrom ?? null)

  useLayoutEffect(() => {
    const [place, orb] = [echo.current, lens.current]
    if (!place || !orb || !flying) return
    // Both places include her bobbing, so the first frame is exactly where she was.
    const to = orb.parentElement!.getBoundingClientRect()
    const dx = flying.left + flying.width / 2 - (to.left + to.width / 2)
    const dy = flying.top + flying.height / 2 - (to.top + to.height / 2)
    const small = `scale(${to.width / flying.width})`
    orb.style.transform = small
    const timing = { duration: FLIGHT_MS, easing: 'cubic-bezier(0.65, 0, 0.2, 1)' }
    const move = place.animate(
      [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }],
      timing,
    )
    const shrink = orb.animate([{ transform: 'scale(1)' }, { transform: small }], timing)
    move.onfinish = () => setLanding(false)
    return () => {
      move.cancel()
      shrink.cancel()
    }
  }, [flying])

  const lastLine = BOOT_LINES.length - 1
  const line = BOOT_LINES[lineIndex]
  const { shown, done } = useTypewriter(line, {
    interval: TYPE_MS,
    instant: reduced,
    hold: landing,
  })

  // The button belongs to the end of the log, so it only arms once the last
  // line has landed. Declared above the effects that read it — an effect's
  // dependency array is evaluated during render, where a later `const` would
  // still be in its temporal dead zone.
  const ready = reduced || (lineIndex >= lastLine && done)

  const printed = reduced ? BOOT_LINES : BOOT_LINES.slice(0, lineIndex)

  // The console is done and only waits for a click: a good moment to build the 3D city.
  useEffect(() => {
    if (ready) warmUpCity()
  }, [ready])

  // Walk down the log once the current line has finished printing.
  useEffect(() => {
    if (reduced || !done || lineIndex >= lastLine) return
    const id = window.setTimeout(() => setLineIndex((i) => i + 1), LINE_GAP_MS)
    return () => window.clearTimeout(id)
  }, [done, reduced, lineIndex, lastLine])

  // One sharp console blip per revealed character while the log prints.
  useEffect(() => {
    if (reduced || done) return
    sfx.consoleKey()
  }, [shown, reduced, done])

  // Hush the music bed under the log so the keystrokes read clearly, then let it
  // swell back the moment the last line lands.
  useEffect(() => {
    if (reduced) return
    if (ready) {
      clearHush()
      return
    }
    hushMusic()
    return () => clearHush()
  }, [ready, reduced])

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Shade over the city, darkest behind the text */}
      <div
        className="pointer-events-none absolute inset-0 bg-navy-950/25"
        style={{ animation: 'appear 0.8s ease-out' }}
      >
        <div
          className="absolute inset-0"
          style={{ boxShadow: 'inset 0 0 200px 30px rgba(5,11,26,0.8)' }}
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(680px 460px at 50% 50%, rgba(5,11,26,0.8), transparent 74%)',
          }}
        />
      </div>

      <StoryTopBar
        makeRoom={Boolean(flying)}
        onSkip={onSkipToStations}
        sound={sound}
        onToggleSound={onToggleSound}
      />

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
          style={{ paddingLeft: '0.35em', animation: 'appear 0.6s ease-out' }}
          aria-label="Lumen"
        >
          <NeonText
            text={WORDMARK}
            delay={echoFrom ? 0.6 : 0.25}
            step={0.18}
            duration={0.9}
            loose={3}
          />
        </h1>
        <p
          className="mt-5 text-balance text-lg text-white/80 sm:text-2xl"
          style={{ animation: 'appear 0.8s ease-out 0.4s backwards' }}
        >
          Use AI to think more, not less.
        </p>

        <div className="pointer-events-none mb-2 mt-9">
          <div ref={echo}>
            <div className="animate-float-slow" style={{ animationDelay: clock }}>
              <div className="relative h-[7.5rem] w-[7.5rem]">
                <div
                  ref={lens}
                  className="absolute left-1/2 top-1/2"
                  style={flying ? { margin: -flying.width / 2 } : { margin: '-3.75rem' }}
                >
                  <EchoOrb mood="happy" size={flying?.width ?? '7.5rem'} />
                </div>
              </div>
            </div>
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
            {!reduced && <BootLine text={shown} caret={!done && !landing} />}
          </div>
        </div>

        {/* An empty outline while the log prints; it fills white when the last
            line lands. Full size from the first frame, so nothing shifts. */}
        <div className="flex flex-col items-center" style={{ animation: 'appear 0.8s ease-out' }}>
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
    </div>
  )
}
