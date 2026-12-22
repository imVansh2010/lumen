import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { sfx } from '../game/audio'
import { usePageClock } from '../hooks/usePageClock'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { StoryTopBar } from './story/Controls'
import { IconArrow, IconEye } from './ui/icons'
import NeonText from './ui/NeonText'
import EchoOrb from './visuals/EchoOrb'
import { warmUpCity } from './visuals/city/load'
import { LAMP_ON } from './visuals/PowerGrid'

/* A mock login page. There are no accounts: any username and password work, and the
   password never leaves this component. The game only gets the name, to show it. */

interface Props {
  /** Echo wakes up and says hello before the form comes in. */
  greet: boolean
  /** Somebody has played on this device before, so start with "Sign in" instead of "Sign up". */
  returning: boolean
  /** `echo` is where Echo was, so the title can pick her up from there. */
  onEnter: (name: string, isNew: boolean, echo: DOMRect) => void
  sound: boolean
  onToggleSound: () => void
}

/** The form, Echo looking it up, her hello, then making room for the next screen. */
type Stage = 'form' | 'checking' | 'hello' | 'out'
type Field = 'name' | 'code'

const SHORTEST = 4
/** Seconds each stage lasts. */
const CHECK = 1
const HELLO = 1.3
const OUT = 0.35

/** The hello, in seconds: Echo opens her eye, looks around, and moves over for the form. */
const WAKE = 0.8
const GLANCES: [at: number, x: string][] = [
  [1.25, '-0.8'],
  [1.7, '0.8'],
  [2.15, '0'],
]
const GREET_END = 3.4
/** How dark the city stays meanwhile, so the words stand out. */
const GREET_SHADE = 0.55

/** Seconds between two letters when the password turns into lights or back. */
const WAVE = 0.02

const COPY = {
  signIn: {
    title: 'Sign in',
    intro: 'Pick up where you left off.',
    button: 'Sign in',
    busy: 'Signing in',
    ask: 'Hi again! What’s your username?',
    hello: (name: string) => `Welcome back, ${name}!`,
    other: 'New here?',
    swap: 'Create an account',
  },
  signUp: {
    title: 'Sign up',
    intro: 'Choose a username and a password.',
    button: 'Create account',
    busy: 'Creating account',
    ask: 'Hi, I’m Echo. What should I call you?',
    hello: (name: string) => `Nice to meet you, ${name}!`,
    other: 'Already have an account?',
    swap: 'Sign in',
  },
}

/** For every letter of the password: how far it is from its light, in pixels. */
function lettersToLights(input: HTMLInputElement): number[] {
  const pen = document.createElement('canvas').getContext('2d')
  if (!pen) return Array.from(input.value, () => 0)
  pen.font = getComputedStyle(input).font
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize)
  return Array.from(input.value, (letter, i) => {
    const start = pen.measureText(input.value.slice(0, i)).width
    return start + pen.measureText(letter).width / 2 - (0.375 + i * 1.125) * rem
  })
}

const inputStyle =
  'h-14 w-full rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-xl text-white outline-none placeholder:text-white/30 focus:border-white disabled:opacity-60'

export default function LoginScreen({ greet, returning, onEnter, sound, onToggleSound }: Props) {
  const reduced = useReducedMotion()
  const [isNew, setIsNew] = useState(!returning)
  const [stage, setStage] = useState<Stage>('form')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [focus, setFocus] = useState<Field | null>(null)
  const [shown, setShown] = useState(false)
  /** Filled while letters turn into lights or back: see `lettersToLights`. */
  const [turning, setTurning] = useState<number[]>([])
  const clock = usePageClock()
  const [error, setError] = useState<{ field: Field; text: string } | null>(null)
  const [upset, setUpset] = useState(false)
  const [greeting, setGreeting] = useState(greet && !reduced)
  const [asleep, setAsleep] = useState(greeting)
  /** Puts Echo in the middle of the screen during the hello. */
  const [middle, setMiddle] = useState('none')
  const echo = useRef<HTMLDivElement>(null)
  const nameBox = useRef<HTMLInputElement>(null)
  const codeBox = useRef<HTMLInputElement>(null)
  const timers = useRef<number[]>([])

  const later = (seconds: number, run: () => void) => {
    timers.current.push(window.setTimeout(run, seconds * 1000))
  }
  useEffect(() => {
    const all = timers.current
    return () => all.forEach((t) => window.clearTimeout(t))
  }, [])

  useLayoutEffect(() => {
    const el = echo.current
    if (!greeting || !el) return
    const box = el.getBoundingClientRect()
    const dx = window.innerWidth / 2 - (box.left + box.width / 2)
    const dy = window.innerHeight * 0.4 - (box.top + box.height / 2)
    setMiddle(`translate(${dx}px, ${dy}px)`)

    const end = () => {
      el.style.setProperty('--gaze-x', '0')
      setAsleep(false)
      setGreeting(false)
    }
    const waits = [
      window.setTimeout(() => setAsleep(false), WAKE * 1000),
      ...GLANCES.map(([at, x]) =>
        window.setTimeout(() => el.style.setProperty('--gaze-x', x), at * 1000),
      ),
      window.setTimeout(end, GREET_END * 1000),
    ]
    // Any key or tap skips it.
    window.addEventListener('keydown', end)
    window.addEventListener('pointerdown', end)
    return () => {
      waits.forEach((t) => window.clearTimeout(t))
      window.removeEventListener('keydown', end)
      window.removeEventListener('pointerdown', end)
    }
  }, [greeting])

  const look = (x: number, y: number) => {
    const el = echo.current
    if (!el) return
    const box = el.getBoundingClientRect()
    const dx = (x - box.left - box.width / 2) / (window.innerWidth * 0.35)
    const dy = (y - box.top - box.height / 2) / (window.innerHeight * 0.35)
    const far = Math.max(1, Math.hypot(dx, dy))
    el.style.setProperty('--gaze-x', (dx / far).toFixed(2))
    el.style.setProperty('--gaze-y', (dy / far).toFixed(2))
  }

  /** Echo reads along: she looks at about the last letter of the username. */
  const readName = (letters: number) => {
    const box = nameBox.current!.getBoundingClientRect()
    look(box.left + Math.min(box.width - 24, 24 + letters * 12), box.top + box.height / 2)
  }

  const type = (field: Field, value: string) => {
    setError(null)
    if (field === 'name') {
      setName(value)
      readName(value.length)
      sfx.consoleKey()
    } else {
      setCode(value)
      setTurning([])
      sfx.tap(value.length > code.length)
    }
  }

  const refuse = (field: Field, text: string) => {
    sfx.nudge()
    setError({ field, text })
    setUpset(true)
    later(1.1, () => setUpset(false))
    const box = field === 'name' ? nameBox : codeBox
    box.current?.focus()
    if (reduced) return
    box.current?.parentElement?.animate(
      [0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 380, easing: 'ease-in-out' },
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (stage !== 'form') return
    if (!name.trim()) return refuse('name', 'Enter your username.')
    if (!code) return refuse('code', 'Enter your password.')
    if (isNew && code.length < SHORTEST)
      return refuse('code', `Use at least ${SHORTEST} characters.`)
    sfx.click()
    setUpset(false)
    setError(null)
    if (shown) setTurning(lettersToLights(codeBox.current!))
    setShown(false)
    setStage('checking')
    ;(document.activeElement as HTMLElement | null)?.blur()
    echo.current?.style.setProperty('--gaze-x', '0')
    echo.current?.style.setProperty('--gaze-y', '0')
    // The stations need their pictures soon. New players have the title to load them.
    if (!isNew) warmUpCity()
    later(CHECK, () => {
      sfx.success()
      setStage('hello')
    })
    later(CHECK + HELLO, () => setStage('out'))
    later(CHECK + HELLO + OUT, () =>
      onEnter(name.trim(), isNew, echo.current!.firstElementChild!.getBoundingClientRect()),
    )
  }

  const reveal = () => {
    const box = codeBox.current!
    setShown((s) => !s)
    setTurning(lettersToLights(box))
    box.focus()
    // Browsers move the cursor to the front when the field changes its type.
    requestAnimationFrame(() => box.setSelectionRange(box.value.length, box.value.length))
  }

  const swap = () => {
    sfx.click()
    setIsNew((n) => !n)
    setCode('')
    setTurning([])
    setError(null)
    setShown(false)
  }

  const copy = isNew ? COPY.signUp : COPY.signIn
  const leaving = stage === 'hello' || stage === 'out'
  const secret = focus === 'code' && !upset
  const mood = upset ? 'glitch' : leaving ? 'happy' : 'calm'
  const line = leaving
    ? copy.hello(name.trim())
    : stage === 'checking'
      ? 'Just a second.'
      : upset
        ? 'You missed something.'
        : secret
          ? 'I won’t look.'
          : name.trim()
            ? `Hi, ${name.trim()}!`
            : copy.ask

  const problem = (field: Field) =>
    error?.field === field && (
      <p
        id={`${field}-error`}
        role="alert"
        className="absolute left-0 top-full mt-0.5 text-danger-400"
      >
        {error.text}
      </p>
    )
  const enter = (i: number) => ({
    animation: greeting ? undefined : `rise-in 0.5s ease-out ${0.35 + i * 0.09}s backwards`,
  })

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(e) => stage === 'form' && !greeting && look(e.clientX, e.clientY)}
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy-950/80 via-navy-950/40 to-transparent transition-opacity duration-500"
        style={{ opacity: leaving || greeting ? 0 : 1, animation: 'appear 0.8s ease-out' }}
      />
      {greet && !reduced && (
        <>
          {/* The city comes out of the dark */}
          <div
            className="pointer-events-none absolute inset-0 bg-navy-950 transition-opacity duration-700"
            style={{ opacity: greeting ? GREET_SHADE : 0, animation: 'dawn 1.4s ease-in-out' }}
          />
          <div
            className="pointer-events-none absolute inset-x-0 top-[66%] z-20 px-6 text-center"
            style={{ animation: greeting ? undefined : 'title-leave 0.35s ease-in forwards' }}
            aria-hidden={!greeting}
          >
            <p
              className="font-display text-4xl font-extrabold text-white sm:text-6xl"
              aria-label="Welcome to Lumen"
            >
              <NeonText text="Welcome to Lumen" delay={1.5} step={0.05} />
            </p>
          </div>
        </>
      )}
      <StoryTopBar sound={sound} onToggleSound={onToggleSound} />

      <div className="relative z-20 h-full overflow-y-auto overflow-x-hidden">
        <div className="mx-auto flex min-h-full max-w-[76rem] flex-col-reverse items-center justify-center gap-6 px-5 py-20 lg:flex-row lg:justify-between lg:gap-16 lg:px-10">
          <form
            onSubmit={submit}
            noValidate
            autoComplete="off"
            aria-hidden={leaving || greeting}
            className="w-full max-w-[27rem] rounded-3xl border-2 border-white/20 bg-navy-900/90 p-6 sm:p-8"
            style={{
              visibility: greeting ? 'hidden' : undefined,
              animation: greeting
                ? undefined
                : leaving
                  ? 'login-leave 0.45s ease-in forwards'
                  : 'rise-in 0.6s ease-out 0.15s backwards',
            }}
          >
            <h1 className="font-display text-4xl font-extrabold text-white" aria-label={copy.title}>
              <NeonText
                key={`${copy.title}${greeting}`}
                text={copy.title}
                delay={0.4}
                step={0.07}
              />
            </h1>
            <p className="mt-2 text-lg text-white/75" style={enter(1)}>
              {copy.intro}
            </p>

            <div className="relative mt-6" style={enter(2)}>
              <label htmlFor="login-name" className="mb-1.5 block text-lg text-white/85">
                Username
              </label>
              <div>
                <input
                  ref={nameBox}
                  id="login-name"
                  className={`${inputStyle} transition-colors`}
                  value={name}
                  maxLength={14}
                  autoComplete="off"
                  spellCheck={false}
                  disabled={stage !== 'form'}
                  aria-invalid={error?.field === 'name'}
                  aria-describedby={error?.field === 'name' ? 'name-error' : undefined}
                  onChange={(e) => type('name', e.target.value)}
                  onFocus={() => {
                    setFocus('name')
                    readName(name.length)
                  }}
                  onBlur={() => setFocus(null)}
                />
              </div>
              {problem('name')}
            </div>

            <div className="relative mt-7" style={enter(3)}>
              <label htmlFor="login-code" className="mb-1.5 block text-lg text-white/85">
                Password
              </label>
              <div className="relative">
                <input
                  ref={codeBox}
                  id="login-code"
                  type={shown ? 'text' : 'password'}
                  className={`${inputStyle} pr-14 ${shown ? 'transition-colors duration-300' : 'transition-[border-color] !text-transparent caret-transparent selection:bg-transparent selection:text-transparent'}`}
                  value={code}
                  maxLength={16}
                  autoComplete="off"
                  spellCheck={false}
                  disabled={stage !== 'form'}
                  aria-invalid={error?.field === 'code'}
                  aria-describedby={error?.field === 'code' ? 'code-error' : undefined}
                  onChange={(e) => type('code', e.target.value)}
                  onFocus={() => setFocus('code')}
                  onBlur={() => setFocus(null)}
                />
                {/* The hidden letters are power lights. Showing or hiding the password runs
                    along it from left to right, one letter after the other. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-[1.125rem] flex items-center gap-1.5"
                >
                  {Array.from(shown ? code.slice(0, turning.length) : code, (_, i) => (
                    <span
                      key={i}
                      className="h-3 w-3 rounded-full"
                      style={{
                        background: LAMP_ON,
                        ['--letter' as string]: `${turning[i] ?? 0}px`,
                        animation: shown
                          ? `dot-out 0.24s ease-in ${i * WAVE}s forwards`
                          : `dot-in 0.34s cubic-bezier(0.22, 1, 0.36, 1) ${i < turning.length ? i * WAVE : 0}s backwards`,
                      }}
                      onAnimationEnd={i === turning.length - 1 ? () => setTurning([]) : undefined}
                    />
                  ))}
                  {!shown && focus === 'code' && <span className="typewriter-caret h-[1em]" />}
                </span>
                {!shown && turning.length > 0 && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-[1.125rem] flex items-center whitespace-pre text-xl text-white"
                  >
                    {Array.from(code, (letter, i) => (
                      <span
                        key={i}
                        style={{ animation: `vanish 0.14s ease-in ${i * WAVE}s forwards` }}
                      >
                        {letter}
                      </span>
                    ))}
                  </span>
                )}
                <button
                  type="button"
                  disabled={stage !== 'form'}
                  aria-pressed={shown}
                  aria-label="Show password"
                  // Keeps the cursor in the field
                  onPointerDown={(e) => e.preventDefault()}
                  onClick={reveal}
                  className="absolute inset-y-0 right-0 grid w-14 place-items-center rounded-xl text-white/60 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
                >
                  <IconEye crossed={shown} className="h-6 w-6" />
                </button>
              </div>
              {problem('code')}
            </div>

            <button
              type="submit"
              disabled={stage !== 'form'}
              className="btn btn-primary relative mt-9 w-full overflow-hidden py-4 text-xl disabled:opacity-100"
              style={enter(4)}
            >
              {stage !== 'form' && (
                <span
                  className="absolute inset-0 origin-left bg-glow"
                  style={{ animation: `login-check ${CHECK}s ease-in-out both` }}
                />
              )}
              <span className="relative inline-flex items-center gap-2">
                {stage === 'form' ? copy.button : copy.busy}
                {stage === 'form' && <IconArrow className="h-6 w-6" />}
              </span>
            </button>
            <p className="mt-5 text-center text-lg text-white/75" style={enter(5)}>
              {copy.other}{' '}
              <button
                type="button"
                onClick={swap}
                disabled={stage !== 'form'}
                className="rounded font-semibold text-white underline decoration-white/40 underline-offset-4 transition-colors hover:decoration-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow"
              >
                {copy.swap}
              </button>
            </p>
            <p className="mt-4 text-center text-sm text-white/60" style={enter(6)}>
              This is a demo. Please don’t use a real password.
            </p>
          </form>

          <div
            className="flex shrink-0 flex-col items-center lg:flex-1"
            style={{
              // On the way to the title only her words go. She flies there herself.
              animation:
                stage === 'out' && !isNew
                  ? `title-leave ${OUT}s ease-in forwards`
                  : greet && !reduced
                    ? undefined
                    : 'rise-in 0.7s ease-out 0.05s backwards',
            }}
          >
            <div
              ref={echo}
              style={{
                transform: greeting ? middle : 'none',
                transition: greeting ? undefined : 'transform 0.9s cubic-bezier(0.65, 0, 0.2, 1)',
              }}
            >
              <div className="animate-float-slow" style={{ animationDelay: clock }}>
                <span className="block lg:hidden">
                  <EchoOrb mood={mood} size="8rem" shut={secret || asleep} />
                </span>
                <span className="hidden lg:block">
                  <EchoOrb mood={mood} size="17rem" shut={secret || asleep} />
                </span>
              </div>
            </div>
            <p
              key={line}
              aria-live="polite"
              className={`mt-6 text-center text-xl text-white transition-opacity duration-300 lg:mt-12 lg:text-2xl ${stage === 'out' ? 'opacity-0' : ''}`}
              style={{
                visibility: greeting ? 'hidden' : undefined,
                animation: greeting
                  ? undefined
                  : `fade-in 0.4s ease-out ${greet && line === copy.ask ? 0.5 : 0}s backwards`,
              }}
            >
              {line}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
