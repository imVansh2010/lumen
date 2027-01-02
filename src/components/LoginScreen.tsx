import { useEffect, useLayoutEffect, useRef, useState, type FormEvent } from 'react'
import { sfx } from '../game/audio'
import { AccountError, NAME_MAX, PASSWORD_MAX, googleEnabled, weakness } from '../cloud/account'
import { EMAIL_ON } from '../cloud/config'
import ConfirmEmail from './ConfirmEmail'
import ResetPassword from './ResetPassword'
import { usePageClock } from '../hooks/usePageClock'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { StoryTopBar } from './story/Controls'
import { IconArrow, IconEye, IconGoogle } from './ui/icons'
import NeonText from './ui/NeonText'
import EchoOrb from './visuals/EchoOrb'
import { warmUpCity } from './visuals/city/load'
import { LAMP_ON } from './visuals/PowerGrid'

/* Sign up or sign in. Accounts live in `cloud/`, and playing needs one. */

/** Where a signed-in player goes next. */
export interface Arrival {
  /** Empty if the player still has to pick one. */
  name: string
  /** To the title, for a player with no lights yet. */
  start: boolean
  /** The account has never saved anything. */
  created: boolean
}

interface Props {
  /** Echo wakes up and says hello before the form comes in. */
  greet: boolean
  /** Somebody has played on this device before, so start with "Sign in" instead of "Sign up".
   */
  returning: boolean
  /** A new player also gives the name they want to be called. Null if they have to type the code
      from their email first. */
  onSignIn: (email: string, password: string, newName?: string) => Promise<Arrival | null>
  /** The same player again, with that code. */
  onConfirm: (email: string, code: string, password: string, newName?: string) => Promise<Arrival>
  /** Leaves the page for Google. */
  onGoogle: () => Promise<void>
  /** The page was opened by coming back from Google, and `resume` finishes signing in. */
  fromGoogle: boolean
  /** Saves the name of a player who came through Google. */
  onName: (name: string) => Promise<void>
  /** Signs out a player who doesn't want to go on with this Google account. */
  onLeave: () => void
  /** Signs in whoever is still signed in on this computer. */
  resume?: () => Promise<Arrival | null>
  /** `echo` is where Echo was, so the title can pick her up from there. */
  onEnter: (name: string, isNew: boolean, echo: DOMRect) => void
  sound: boolean
  onToggleSound: () => void
}

/** The form, leaving for Google, Echo looking it up, her hello, then making room for the next
    screen. */
type Stage = 'form' | 'google' | 'checking' | 'hello' | 'out'
/** `called` is the player's name, `name` their email and `code` their password. */
type Field = 'called' | 'name' | 'code' | 'google'

const EMAIL = /^\S+@\S+\.\S+$/
/** Seconds each stage lasts. */
const CHECK = 1
const HELLO = 1.3
const OUT = 0.35
/** How long a new Google player reads that they are signed in, before the form asks for a name. */
const SIGNED_IN = 2

/** The hello, in seconds: Echo opens her eye, looks around, and moves over for the form. */
const WAKE = 0.8
const GLANCES: [at: number, x: string][] = [
  [1.25, '-0.8'],
  [1.7, '0.8'],
  [2.15, '0'],
]
const GREET_END = 6
/** How dark the city stays meanwhile, so the words stand out. */
const GREET_SHADE = 0.55

const COPY = {
  signIn: {
    title: 'Sign in',
    intro: 'Pick up where you left off.',
    button: 'Sign in',
    busy: 'Signing in',
    ask: 'Hi again! What’s your email?',
    hello: (name: string) => (name ? `Welcome back, ${name}!` : 'Welcome back!'),
    other: 'New here?',
    swap: 'Create an account',
  },
  signUp: {
    title: 'Sign up',
    intro: 'Add your name, email and a password.',
    button: 'Create account',
    busy: 'Creating account',
    ask: 'Hi, I’m Echo. What’s your name?',
    hello: (name: string) => (name ? `Nice to meet you, ${name}!` : 'Nice to meet you!'),
    other: 'Already have an account?',
    swap: 'Sign in',
  },
  /** After Google, for a player without a name. */
  pickName: {
    title: 'Your name',
    intro: 'Last step. What should Echo call you?',
    button: 'Continue',
    busy: 'Saving your name',
    ask: 'Hi, I’m Echo. What’s your name?',
    hello: (name: string) => `Nice to meet you, ${name}!`,
    other: 'Wrong Google account?',
    swap: 'Sign out',
  },
}

const link =
  'rounded underline decoration-white/40 underline-offset-4 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-glow'

const inputStyle =
  'h-14 w-full rounded-xl border-2 border-white/20 bg-navy-950 px-4 text-xl text-white outline-none placeholder:text-white/30 focus:border-white disabled:opacity-60'

export default function LoginScreen({
  greet,
  returning,
  onSignIn,
  onConfirm,
  onGoogle,
  fromGoogle,
  onName,
  onLeave,
  resume,
  onEnter,
  sound,
  onToggleSound,
}: Props) {
  const reduced = useReducedMotion()
  const [isNew, setIsNew] = useState(!returning)
  /** The player has switched forms, so what changes comes in without the page's opening delays. */
  const [swapped, setSwapped] = useState(false)
  const [stage, setStage] = useState<Stage>('form')
  const [arrival, setArrival] = useState<Arrival>()
  const [google, setGoogle] = useState(true)
  const [forgot, setForgot] = useState(false)
  /** Waiting for the code from the email. */
  const [confirming, setConfirming] = useState(false)
  /** Signed in, but without a name yet. */
  const [naming, setNaming] = useState(false)
  /** Back from Google: Echo waits alone in the middle, and the form only comes in if it is needed. */
  const [alone, setAlone] = useState(fromGoogle)
  /** Google is done, and Echo says so before the form asks for a name. */
  const [signedIn, setSignedIn] = useState(false)
  const [called, setCalled] = useState('')
  const [name, setName] = useState('')
  const [code, setCode] = useState('')
  const [focus, setFocus] = useState<Field | null>(null)
  const [shown, setShown] = useState(false)
  const clock = usePageClock()
  const [error, setError] = useState<{ field: Field; text: string } | null>(null)
  const [upset, setUpset] = useState(false)
  const [greeting, setGreeting] = useState(greet && !reduced)
  const [asleep, setAsleep] = useState(greeting)
  const centered = greeting || alone
  /** Puts Echo in the middle of the screen while there is no form. */
  const [middle, setMiddle] = useState('none')
  const echo = useRef<HTMLDivElement>(null)
  const calledBox = useRef<HTMLInputElement>(null)
  const nameBox = useRef<HTMLInputElement>(null)
  const codeBox = useRef<HTMLInputElement>(null)
  const googleBox = useRef<HTMLButtonElement>(null)
  /** The lights or letters drawn over the password field. */
  const dots = useRef<HTMLSpanElement>(null)
  /** How many letters of the password are before the cursor. */
  const [cursor, setCursor] = useState(0)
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
    if (!centered || !el) return
    const box = el.getBoundingClientRect()
    const dx = window.innerWidth / 2 - (box.left + box.width / 2)
    const dy = window.innerHeight * 0.4 - (box.top + box.height / 2)
    setMiddle(`translate(${dx}px, ${dy}px)`)
  }, [centered])

  useEffect(() => {
    const el = echo.current
    if (!greeting || !el) return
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

  /** Echo reads along: she looks at about the last letter of what is typed. */
  const readName = (input: HTMLInputElement, letters: number) => {
    const box = input.getBoundingClientRect()
    look(box.left + Math.min(box.width - 24, 24 + letters * 12), box.top + box.height / 2)
  }

  /** A long password scrolls inside its field, so what is drawn over it has to move along. */
  const follow = () => {
    const box = codeBox.current
    if (!box || !dots.current) return
    setCursor(box.selectionEnd ?? box.value.length)
    dots.current.style.transform = `translateX(${-box.scrollLeft}px)`
    // A password manager can widen the padding to fit its own button.
    dots.current.parentElement!.style.right = getComputedStyle(box).paddingRight
  }
  useLayoutEffect(follow, [code, shown])

  const type = (field: Field, value: string) => {
    setError(null)
    if (field !== 'code') {
      if (field === 'called') setCalled(value)
      else setName(value)
      readName((field === 'called' ? calledBox : nameBox).current!, value.length)
      sfx.consoleKey()
    } else {
      setCode(value)
      sfx.tap(value.length > code.length)
    }
  }

  const refuse = (field: Field, text: string) => {
    sfx.nudge()
    setError({ field, text })
    setUpset(true)
    later(1.1, () => setUpset(false))
    const box = { called: calledBox, name: nameBox, code: codeBox, google: googleBox }[field]
    // A moment later, because a box can't take the cursor while it is still disabled.
    later(0, () => box.current?.focus())
    if (reduced) return
    box.current?.parentElement?.animate(
      [0, -8, 7, -4, 0].map((x) => ({ transform: `translateX(${x}px)` })),
      { duration: 380, easing: 'ease-in-out' },
    )
  }

  const toTitle = arrival?.start ?? isNew

  /** Echo's hello, `wait` seconds from now, and then the next screen. */
  const leave = (who: string, start: boolean, wait: number) => {
    setUpset(false)
    setError(null)
    setShown(false)
    ;(document.activeElement as HTMLElement | null)?.blur()
    echo.current?.style.setProperty('--gaze-x', '0')
    echo.current?.style.setProperty('--gaze-y', '0')
    // The stations need their pictures soon. New players have the title to load them.
    if (!start) warmUpCity()
    later(wait + HELLO, () => setStage('out'))
    later(wait + HELLO + OUT, () =>
      onEnter(who, start, echo.current!.firstElementChild!.getBoundingClientRect()),
    )
  }

  /** False once the page is gone, so a slow answer is dropped. */
  const alive = useRef(true)
  useEffect(() => {
    alive.current = true
    void googleEnabled().then((on) => alive.current && setGoogle(on))
    return () => {
      alive.current = false
    }
  }, [])

  // Going back from Google's page can bring this one back exactly as it was left.
  useEffect(() => {
    const back = (e: PageTransitionEvent) => e.persisted && setStage('form')
    window.addEventListener('pageshow', back)
    return () => window.removeEventListener('pageshow', back)
  }, [])

  /** `at` is the box to point at, if it isn't the one the problem names. */
  const fail = (problem: unknown, at?: Field) => {
    if (!alive.current) return
    const known =
      problem instanceof AccountError
        ? problem
        : new AccountError('code', 'Something went wrong. Try again.')
    setStage('form')
    setAlone(false)
    refuse(at ?? known.field, known.message)
  }

  const welcome = (next: Arrival) => {
    if (!alive.current) return
    if (!next.name) {
      setArrival(next)
      const wait = alone ? SIGNED_IN : 0
      if (alone) {
        sfx.chime()
        setSignedIn(true)
      }
      later(wait, () => {
        setNaming(true)
        setAlone(false)
        setError(null)
        setStage('form')
      })
      // Once Echo has moved over and the form is in.
      later(wait + 0.8, () => calledBox.current?.focus())
      return
    }
    sfx.success()
    setArrival(next)
    setStage('hello')
    leave(next.name, next.start, 0)
  }

  // Once the hello is over, somebody still signed in goes straight through.
  const resumed = useRef(false)
  useEffect(() => {
    if (greeting || resumed.current || !resume) return
    resumed.current = true
    // Long enough to read, so that a fast answer doesn't flash by.
    const pause = new Promise((done) => window.setTimeout(done, fromGoogle ? CHECK * 1000 : 0))
    void Promise.all([resume(), pause]).then(([next]) => {
      if (next) welcome(next)
      else setAlone(false)
    }, fail)
    // Only when the hello ends.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [greeting])

  const newName = isNew ? called.trim() : undefined

  const saveName = () => {
    const chosen = called.trim()
    if (!chosen) return refuse('called', 'Enter your name.')
    sfx.click()
    setError(null)
    setStage('checking')
    const pause = new Promise<void>((done) => later(CHECK, done))
    void Promise.all([onName(chosen), pause]).then(
      () => welcome({ ...arrival!, name: chosen, created: true }),
      (problem) => fail(problem, 'called'),
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (stage !== 'form') return
    if (naming) return saveName()
    if (isNew && !called.trim()) return refuse('called', 'Enter your name.')
    if (!EMAIL.test(name.trim())) return refuse('name', 'Enter your email address.')
    if (!code) return refuse('code', 'Enter your password.')
    const weak = isNew && weakness(code, called, name)
    if (weak) return refuse('code', weak)
    sfx.click()
    setError(null)
    setStage('checking')
    const pause = new Promise<void>((done) => later(CHECK, done))
    void Promise.all([onSignIn(name.trim(), code, newName), pause]).then(([next]) => {
      if (next) return welcome(next)
      if (!alive.current) return
      setStage('form')
      setConfirming(true)
    }, fail)
  }

  const confirm = async (emailed: string) => {
    const next = await onConfirm(name.trim(), emailed, code, newName)
    setConfirming(false)
    welcome(next)
  }

  const useGoogle = () => {
    sfx.click()
    setError(null)
    setStage('google')
    onGoogle().catch((problem) => fail(problem, 'google'))
  }

  const reveal = () => {
    const box = codeBox.current!
    setShown((s) => !s)
    box.focus()
    // Browsers move the cursor to the front when the field changes its type.
    requestAnimationFrame(() => {
      box.setSelectionRange(box.value.length, box.value.length)
      box.scrollLeft = box.scrollWidth
      follow()
    })
  }

  const swap = () => {
    sfx.click()
    if (naming) {
      onLeave()
      setNaming(false)
      setArrival(undefined)
      setCalled('')
    } else setIsNew((n) => !n)
    setSwapped(true)
    setCode('')
    setError(null)
    setShown(false)
  }

  const copy = naming ? COPY.pickName : isNew ? COPY.signUp : COPY.signIn
  const leaving = stage === 'hello' || stage === 'out'
  const secret = focus === 'code' && !upset
  const mood = upset ? 'glitch' : leaving || (alone && signedIn) ? 'happy' : 'calm'
  const short = isNew || naming ? called.trim() : ''
  const line = leaving
    ? COPY[arrival?.created ? 'signUp' : 'signIn'].hello(arrival?.name ?? short)
    : alone
      ? signedIn
        ? 'You’re signed in with Google!'
        : 'Signing you in'
      : stage === 'checking' || stage === 'google'
        ? 'Just a second.'
        : upset
          ? 'Something’s not right.'
          : secret
            ? 'I won’t look.'
            : short
              ? `Hi, ${short}!`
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
    animation: centered ? undefined : `rise-in 0.5s ease-out ${0.35 + i * 0.09}s backwards`,
  })

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      onPointerMove={(e) => stage === 'form' && !centered && look(e.clientX, e.clientY)}
    >
      <div
        className="absolute inset-0 bg-gradient-to-r from-navy-950/80 via-navy-950/40 to-transparent transition-opacity duration-500"
        style={{ opacity: leaving || centered ? 0 : 1, animation: 'appear 0.8s ease-out' }}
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
            <p
              className="mt-4 text-xl text-white sm:text-3xl"
              style={{ animation: 'fade-in 0.5s ease-out 2.8s backwards' }}
            >
              AI literacy for the minds of tomorrow
            </p>
            <p
              className="mt-3 text-lg font-semibold text-danger-500 sm:text-2xl"
              style={{ animation: 'fade-in 0.5s ease-out 3.1s backwards' }}
            >
              Created by Tech of Tomorrow
            </p>
          </div>
        </>
      )}
      {fromGoogle && (
        <>
          <div
            className="pointer-events-none absolute inset-0 bg-navy-950 transition-opacity duration-700"
            style={{
              opacity: alone && stage !== 'out' ? GREET_SHADE : 0,
              animation: 'dawn 0.9s ease-in-out',
            }}
          />
          {alone && (
            <p
              key={line}
              role="status"
              className={`pointer-events-none absolute inset-x-0 top-[56%] z-20 px-6 text-center text-2xl text-white transition-opacity duration-300 lg:top-[68%] lg:text-3xl ${stage === 'out' ? 'opacity-0' : ''}`}
              style={{ animation: 'appear 0.4s ease-out backwards' }}
            >
              {line}
            </p>
          )}
        </>
      )}
      <StoryTopBar sound={sound} onToggleSound={onToggleSound} />
      {forgot && <ResetPassword email={name.trim()} onClose={() => setForgot(false)} />}
      {confirming && (
        <ConfirmEmail email={name.trim()} onCode={confirm} onClose={() => setConfirming(false)} />
      )}

      {/* The gutters keep everything in place when a scrollbar comes or goes. */}
      <div className="relative z-20 h-full overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable_both-edges]">
        <div className="relative flex min-h-full flex-col">
          <div className="mx-auto flex w-full max-w-[76rem] grow flex-col-reverse items-center justify-center gap-6 px-5 py-16 lg:flex-row lg:justify-between lg:gap-16 lg:px-10">
            <form
              // The name form comes in as a new one.
              key={String(naming)}
              onSubmit={submit}
              noValidate
              autoComplete="off"
              aria-hidden={leaving || centered}
              className="w-full max-w-[27rem] rounded-3xl border-2 border-white/20 bg-navy-900 p-6 sm:p-8"
              style={{
                visibility: centered ? 'hidden' : undefined,
                animation: centered
                  ? undefined
                  : leaving
                    ? 'login-leave 0.45s ease-in forwards'
                    : 'rise-in 0.6s ease-out 0.15s backwards',
              }}
            >
              <h1
                className="font-display text-4xl font-extrabold text-white"
                aria-label={copy.title}
              >
                <NeonText
                  key={`${copy.title}${centered}`}
                  text={copy.title}
                  delay={swapped ? 0 : 0.4}
                  step={0.07}
                />
              </h1>
              <p className="mt-2 text-lg text-white/75" style={enter(1)}>
                {copy.intro}
              </p>

              {(isNew || naming) && (
                <div
                  className="relative mt-5"
                  style={swapped ? { animation: 'rise-in 0.3s ease-out backwards' } : enter(2)}
                >
                  <label htmlFor="login-called" className="mb-1.5 block text-lg text-white/85">
                    Name
                  </label>
                  <input
                    ref={calledBox}
                    id="login-called"
                    className={`${inputStyle} transition-colors`}
                    value={called}
                    maxLength={NAME_MAX}
                    placeholder="First name or nickname"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={stage !== 'form'}
                    aria-invalid={error?.field === 'called'}
                    aria-describedby={error?.field === 'called' ? 'called-error' : undefined}
                    onChange={(e) => type('called', e.target.value)}
                    onFocus={(e) => {
                      setFocus('called')
                      readName(e.target, called.length)
                    }}
                    onBlur={() => setFocus(null)}
                  />
                  {problem('called')}
                </div>
              )}

              {!naming && (
                <>
                  <div className={`relative ${isNew ? 'mt-7' : 'mt-6'}`} style={enter(2)}>
                    <label htmlFor="login-name" className="mb-1.5 block text-lg text-white/85">
                      Email
                    </label>
                    <div>
                      <input
                        ref={nameBox}
                        id="login-name"
                        className={`${inputStyle} transition-colors`}
                        type="email"
                        value={name}
                        maxLength={254}
                        autoComplete="off"
                        spellCheck={false}
                        disabled={stage !== 'form'}
                        aria-invalid={error?.field === 'name'}
                        aria-describedby={error?.field === 'name' ? 'name-error' : undefined}
                        onChange={(e) => type('name', e.target.value)}
                        onFocus={(e) => {
                          setFocus('name')
                          readName(e.target, name.length)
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
                        className={`${inputStyle} pr-14 font-mono !text-transparent transition-[border-color] ${shown ? 'caret-white' : 'caret-transparent selection:bg-transparent'} selection:text-transparent`}
                        value={code}
                        maxLength={PASSWORD_MAX}
                        autoComplete="off"
                        spellCheck={false}
                        disabled={stage !== 'form'}
                        aria-invalid={error?.field === 'code'}
                        aria-describedby={error?.field === 'code' ? 'code-error' : undefined}
                        onChange={(e) => type('code', e.target.value)}
                        onScroll={follow}
                        onSelect={follow}
                        onFocus={() => setFocus('code')}
                        onBlur={() => setFocus(null)}
                      />
                      {/* What the field shows, over its own invisible text. A letter and its light are
                    in the same spot, so showing the password only fades one into the other. */}
                      <span
                        aria-hidden
                        className="pointer-events-none absolute inset-y-0 left-4 right-14 overflow-hidden pl-0.5 font-mono text-xl text-white"
                      >
                        <span ref={dots} className="relative flex h-full w-max items-center">
                          {Array.from(code, (letter, i) => (
                            <span key={i} className="relative grid w-3 place-items-center">
                              <span
                                className={`transition-opacity duration-300 ease-in-out ${shown ? '' : 'opacity-0'}`}
                              >
                                {letter}
                              </span>
                              <span
                                className={`absolute h-2 w-2 rounded-full transition duration-300 ease-in-out ${shown ? 'scale-50 opacity-0' : ''}`}
                                style={{
                                  background: LAMP_ON,
                                  animation: shown ? undefined : 'dot-in 0.18s ease-out backwards',
                                }}
                              />
                            </span>
                          ))}
                          {!shown && focus === 'code' && (
                            // The key starts the blink over, so the cursor shows while it moves.
                            <span
                              key={cursor}
                              className="password-caret absolute"
                              style={{ left: `${cursor * 0.75}rem` }}
                            />
                          )}
                        </span>
                      </span>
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
                </>
              )}

              <button
                type="submit"
                disabled={stage !== 'form'}
                className="btn btn-primary relative mt-9 w-full overflow-hidden py-4 text-xl disabled:opacity-100"
                style={enter(4)}
              >
                {stage !== 'form' && stage !== 'google' && (
                  <span
                    className="absolute inset-0 origin-left bg-glow"
                    style={{ animation: `login-check ${CHECK}s ease-in-out both` }}
                  />
                )}
                <span className="relative inline-flex items-center gap-2">
                  {stage === 'form' || stage === 'google' ? copy.button : copy.busy}
                  {(stage === 'form' || stage === 'google') && <IconArrow className="h-6 w-6" />}
                </span>
              </button>
              {google && !naming && (
                <div className="relative mt-3" style={enter(5)}>
                  <button
                    ref={googleBox}
                    type="button"
                    onClick={useGoogle}
                    disabled={stage !== 'form'}
                    aria-describedby={error?.field === 'google' ? 'google-error' : undefined}
                    className="btn btn-ghost w-full gap-3 py-3 text-lg !text-white disabled:opacity-100"
                  >
                    <IconGoogle className="h-5 w-5" />
                    {stage === 'google' ? 'Opening Google' : 'Continue with Google'}
                  </button>
                  {problem('google')}
                </div>
              )}
              <p
                className={`${error?.field === 'google' ? 'mt-9' : 'mt-5'} text-center text-lg text-white/75`}
                style={enter(6)}
              >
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
              <p className="mt-4 text-center text-sm text-white/60" style={enter(7)}>
                {isNew || naming ? (
                  'Ask a grown-up first. We save your name, email and progress.'
                ) : EMAIL_ON ? (
                  <button
                    type="button"
                    onClick={() => setForgot(true)}
                    className={`${link} text-base text-white/75`}
                  >
                    Forgot your password?
                  </button>
                ) : (
                  <>
                    Forgot your password? Ask a grown-up to email{' '}
                    <a href="mailto:techoftomorrowsocials@gmail.com" className={link}>
                      techoftomorrowsocials@gmail.com
                    </a>
                    .
                  </>
                )}
              </p>
            </form>

            <div
              className="flex shrink-0 flex-col items-center lg:flex-1"
              style={{
                // On the way to the title only her words go. She flies there herself.
                animation:
                  stage === 'out' && !toTitle
                    ? `title-leave ${OUT}s ease-in forwards`
                    : greet && !reduced
                      ? undefined
                      : fromGoogle
                        ? 'appear 0.5s ease-out backwards'
                        : 'rise-in 0.7s ease-out 0.05s backwards',
              }}
            >
              <div
                ref={echo}
                style={{
                  transform: centered ? middle : 'none',
                  transition: centered ? undefined : 'transform 0.9s cubic-bezier(0.65, 0, 0.2, 1)',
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
                  visibility: centered ? 'hidden' : undefined,
                  animation: centered
                    ? undefined
                    : `fade-in 0.4s ease-out ${greet && !swapped && line === copy.ask ? 0.5 : 0}s backwards`,
                }}
              >
                {line}
              </p>
            </div>
          </div>
          {/* In the free space under the form, so on a phone it scrolls along and covers nothing. */}
          <a
            href="./privacy"
            target="_blank"
            rel="noreferrer"
            className={`${link} absolute bottom-4 right-5 text-[max(0.8rem,11px)] text-white/60`}
            style={{
              visibility: centered || leaving ? 'hidden' : undefined,
              // Only fades. Rising from below the page would bring in a scrollbar.
              animation: centered ? undefined : 'appear 0.5s ease-out 1s backwards',
            }}
          >
            Privacy policy
          </a>
        </div>
      </div>
    </div>
  )
}
