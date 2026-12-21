import { useEffect, useMemo, useState } from 'react'
import type { Mood } from '../story/types'
import { STATIONS } from '../story/districts'
import { maxStars, sectionCount, sectionsOf } from '../game/stations'
import { STARS_PER_PART, hasTaskArt, promptFor, roundFor } from '../game/tasks'
import type { Difficulty, Section } from '../game/tasks'
import { starsFor, trimOptions, type LevelRules } from '../game/difficulty'
import { cityLevels, districtLights, sectionStars } from '../game/progress'
import type { Progress } from '../game/progress'
import { sfx } from '../game/audio'
import type { DevStart } from '../game/dev'
import EchoOrb from './visuals/EchoOrb'
import Bolt from './visuals/Bolt'
import PowerGrid from './visuals/PowerGrid'
import RelightCeremony from './RelightCeremony'
import SkyCity, { type PowerBand } from './visuals/SkyCity'
import {
  ConveyorBelt,
  CrateChoices,
  ItemCard,
  OptionChoices,
  PromptChoices,
  SetTiles,
  StepOrder,
} from './tasks/Classic'
import Hotspot from './tasks/Hotspot'
import QuickSort from './tasks/QuickSort'
import GemTrainer from './tasks/GemTrainer'
import PromptLab from './tasks/PromptLab'
import DebugPrompt from './tasks/DebugPrompt'
import ChatSim from './tasks/ChatSim'
import PasswordForge from './tasks/PasswordForge'
import {
  IconArrow,
  IconCheck,
  IconChevron,
  IconLock,
  IconReplay,
  IconSparkle,
  IconStar,
  IconStations,
} from './ui/icons'

type Phase = 'brief' | 'play' | 'relight' | 'fail' | 'done'

interface Props {
  stationId: number
  progress: Progress
  level: LevelRules
  onBack: () => void
  onSectionComplete: (stationId: number, sectionIndex: number, stars: number) => void
  /** Test tools: open straight into a part, round or reward screen. */
  start?: DevStart
  /** Test tools: show the skip buttons while playing. */
  dev?: boolean
}

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  'Warm-up': 'text-glow',
  Tricky: 'text-white',
  Expert: 'text-danger-400',
  'Check-In': 'text-danger-400',
}

function rank(total: number, max: number): { title: string; blurb: string } {
  const pct = max > 0 ? total / max : 0
  if (pct >= 0.92)
    return { title: 'Flawless', blurb: 'No slips at all. Bolt wants to know how you did that.' }
  if (pct >= 0.72)
    return { title: 'Strong run', blurb: 'A couple of slips, and you fixed every one.' }
  if (pct >= 0.5)
    return { title: 'Got there', blurb: 'You finished it. Replay a part to win back stars.' }
  return { title: 'Rough one', blurb: 'The lights are on anyway. Run it again for a better score.' }
}

function Hearts({ left, total }: { left: number; total: number }) {
  return (
    <span className="flex items-center gap-1" aria-label={`${left} of ${total} lives left`}>
      {Array.from({ length: total }, (_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          className={`h-5 w-5 ${i < left ? 'text-danger-500' : 'text-white/15'}`}
          style={i === left ? { animation: 'nope 0.45s ease-in-out' } : undefined}
        >
          <path
            fill="currentColor"
            d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2 0 3.6 1.1 4.3 2.6.7-1.5 2.3-2.6 4.3-2.6 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
          />
        </svg>
      ))}
    </span>
  )
}

/* The short reactions that show up every round. Picking one per task (and
   keeping it for that task) keeps a 139-round game from saying the exact same
   thing every time. */
const PRAISE = [
  'That’s it.',
  'Yep, got it.',
  'Bolt saved that one.',
  'Nice catch.',
  'Right.',
  'Good. Bolt’s writing that down.',
  'Exactly.',
]
const BOSS_HIT = [
  'Ow. Lucky guess.',
  'Hey! I liked that one.',
  'The glitch flickers.',
  'Fine. Have that one.',
  'That one stung.',
  'Ugh. Again?',
]
const MISS = ['Not quite.', 'Nope, look again.', 'Close, but no.', 'Not that one.']
const BOLT_IDLE = ['Your call.', 'What do you think?', 'I’m watching.', 'Show me.']
const BOLT_SOLVED = ['Saving that.', 'Got it.', 'Filed away.', 'Ooh, okay.']

function lineFor(lines: string[], seed: string): string {
  let h = 0
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0
  return lines[Math.abs(h) % lines.length]
}

function starRule(level: LevelRules): string {
  const [three, two] = level.starSlips
  const free =
    three === 0 ? 'A part with no slips earns 3 stars.' : 'Your first slip in each part is free.'
  const second = two === 1 ? 'One slip still earns 2.' : `Up to ${two} slips still earns 2.`
  return `Each part is worth 3 stars. ${free} ${second}`
}

/* The finale: every district powers up in turn, left to right, each with its
   own beam and fireworks, and the results come in once the last one is lit. */
const FINALE_BANDS: PowerBand[] = STATIONS.map((_, i) => ({
  district: i,
  lo: 0,
  hi: 1,
  delay: 0.9 + i * 0.55,
  beam: true,
  fireworks: true,
}))
const FINALE_CONTENT_AT = 0.9 + STATIONS.length * 0.55 + 2.2

/* -------------------------------- Briefing --------------------------------- */

function Briefing({
  stationName,
  lesson,
  arrive,
  parts,
  doneParts,
  earnedByPart,
  allDone,
  bestStars,
  starsPossible,
  level,
  onStart,
  onBack,
}: {
  stationName: string
  lesson: string
  arrive: string
  parts: Section[]
  doneParts: number
  earnedByPart: number[]
  allDone: boolean
  bestStars: number
  starsPossible: number
  level: LevelRules
  onStart: () => void
  onBack: () => void
}) {
  const nextPart = parts[Math.min(doneParts, parts.length - 1)]
  return (
    <div className="animate-fade-in">
      <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-danger-400">
        {lesson}
      </p>
      <h2 className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
        {stationName}
      </h2>

      <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 bg-navy-900/70 p-5 sm:flex-row sm:p-6">
        <EchoOrb mood="worried" size="5.75rem" />
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow/70">Echo</p>
          <p className="mt-1 text-lg text-white/85">{arrive}</p>
        </div>
      </div>

      <div className="mt-6 space-y-3">
        {parts.map((part, i) => {
          const done = i < doneParts
          const earned = earnedByPart[i] ?? 0
          return (
            <div
              key={part.id}
              className={`flex items-start gap-3 rounded-3xl border-2 p-4 sm:p-5 ${
                done
                  ? 'border-glow/40 bg-glow/10'
                  : part.boss
                    ? 'border-danger-500/50 bg-danger-600/10'
                    : 'border-white/10 bg-navy-900/60'
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display font-bold ${
                  done
                    ? 'bg-glow text-navy-950'
                    : part.boss
                      ? 'bg-danger-600 text-white'
                      : 'bg-navy-800 text-white/70'
                }`}
              >
                {done ? <IconCheck className="h-5 w-5" /> : part.boss ? '!' : i + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-display text-xs font-bold uppercase tracking-widest ${DIFFICULTY_STYLE[part.difficulty]}`}
                  >
                    {part.difficulty}
                  </span>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-white/40">
                    {part.tasks.length} rounds
                  </span>
                  {part.surge && (
                    <span className="rounded-full border border-danger-500/70 bg-danger-600/20 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-danger-400">
                      timed · {Math.round(part.surge * level.clock)}s
                    </span>
                  )}
                  {part.boss && (
                    <span className="rounded-full border border-danger-500/70 bg-danger-600/20 px-2 py-0.5 font-mono text-[0.625rem] uppercase tracking-[0.18em] text-danger-400">
                      {level.lives} lives
                    </span>
                  )}
                </div>
                <p className="font-display text-xl font-bold text-white">{part.title}</p>
                <p className="text-white/75">{part.blurb}</p>
              </div>
              <span className="ml-auto flex shrink-0 items-center gap-0.5 self-center">
                {Array.from({ length: STARS_PER_PART }, (_, s) => (
                  <IconStar
                    key={s}
                    filled={s < earned}
                    className={`h-4 w-4 ${s < earned ? 'text-glow' : 'text-white/20'}`}
                  />
                ))}
              </span>
            </div>
          )
        })}
      </div>

      <p className="mt-5 text-center text-white/70">
        {starRule(level)} The Check-In at the end is a fight with the glitch. Run out of lives and
        you start that part over.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onStart} className="btn btn-primary gap-2 px-8 py-4 text-xl">
          {allDone ? <IconReplay className="h-6 w-6" /> : <IconSparkle className="h-6 w-6" />}
          {allDone ? 'Play it again' : `Start: ${nextPart.title}`}
        </button>
        <button type="button" onClick={onBack} className="btn btn-ghost gap-2">
          <IconStations className="h-5 w-5" /> Map
        </button>
      </div>
      {bestStars > 0 && (
        <p className="mt-3 text-center font-mono text-xs uppercase tracking-[0.22em] text-white/50">
          Best · {bestStars} / {starsPossible} stars
        </p>
      )}
    </div>
  )
}

/* -------------------------------- Surge clock ------------------------------ */

function SurgeClock({
  remaining,
  total,
  bonusKey,
  bonus,
}: {
  remaining: number
  total: number
  bonusKey: number
  bonus: number
}) {
  const seconds = Math.ceil(Math.max(0, remaining) / 1000)
  const ratio = total > 0 ? Math.max(0, Math.min(1, remaining / total)) : 0
  const urgent = remaining <= 8000

  return (
    <div
      className={`mt-3 rounded-2xl border-2 px-3 py-2 ${
        urgent ? 'border-danger-500/70 bg-danger-600/15' : 'border-white/15 bg-navy-900/70'
      }`}
    >
      <div className="flex items-center justify-between gap-3">
        <span
          className={`font-mono text-[0.6875rem] uppercase tracking-[0.22em] ${
            urgent ? 'text-danger-400' : 'text-glow/70'
          }`}
        >
          Clock running
        </span>
        <span className="flex items-center gap-2">
          {bonusKey > 0 && (
            <span
              key={bonusKey}
              className="animate-pop-in font-mono text-xs font-bold uppercase tracking-widest text-glow"
            >
              +{bonus}s
            </span>
          )}
          <span
            className={`font-mono text-lg font-bold tabular-nums ${
              urgent ? 'text-danger-400' : 'text-white'
            }`}
          >
            {seconds}s
          </span>
        </span>
      </div>
      <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-navy-800">
        <div
          className={`h-full rounded-full transition-[width] duration-100 ease-linear ${
            urgent ? 'bg-danger-500' : 'bg-gradient-to-r from-glow to-white'
          }`}
          style={{ width: `${ratio * 100}%` }}
        />
      </div>
    </div>
  )
}

/* ------------------------------ Boss header -------------------------------- */

function GlitchBar({
  line,
  cleared,
  total,
  lives,
  maxLives,
  hit,
}: {
  line: string
  cleared: number
  total: number
  lives: number
  maxLives: number
  hit: number
}) {
  const left = Math.max(0, 1 - cleared / Math.max(1, total))
  return (
    <div
      key={hit}
      className="mt-3 flex items-center gap-4 rounded-3xl border-2 border-danger-500/60 bg-danger-600/10 p-3 sm:p-4"
      style={hit > 0 ? { animation: 'shake 0.4s ease-in-out both' } : undefined}
    >
      <EchoOrb mood="glitch" size="3.5rem" />
      <div className="min-w-0 flex-1">
        <p className="text-sm italic text-white/80 sm:text-base">“{line}”</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="font-mono text-[0.625rem] uppercase tracking-[0.2em] text-danger-400">
            Glitch
          </span>
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-navy-800">
            <div
              className="h-full rounded-full bg-danger-500 transition-all duration-700"
              style={{ width: `${left * 100}%` }}
            />
          </div>
          <Hearts left={lives} total={maxLives} />
        </div>
      </div>
    </div>
  )
}

/* -------------------------------- Gameplay -------------------------------- */

export default function StationPlayer({
  stationId,
  progress,
  level,
  onBack,
  onSectionComplete,
  start: devStart,
  dev = false,
}: Props) {
  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0]
  const sections = sectionsOf(stationId)
  const starsPossible = maxStars(stationId)

  // A run that started from a test-panel jump never touches the save.
  const recordPart = devStart ? undefined : onSectionComplete
  const [phase, setPhase] = useState<Phase>(devStart?.phase ?? 'brief')
  const [sectionIndex, setSectionIndex] = useState(devStart?.section ?? 0)
  const [taskIndex, setTaskIndex] = useState(devStart?.task ?? 0)
  const [partSlips, setPartSlips] = useState(0)
  const [sectionStarsEarned, setSectionStarsEarned] = useState(
    devStart && devStart.phase !== 'play' ? 3 : 0,
  )
  const [results, setResults] = useState<Record<number, number>>({})
  const [solved, setSolved] = useState(false)
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [attempt, setAttempt] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  const [boltMood, setBoltMood] = useState<Mood>('blank')
  // A dev jump into a timed part starts with its clock already running.
  const startClock =
    devStart?.phase === 'play'
      ? Math.round((sections[devStart.section]?.surge ?? 0) * level.clock) * 1000
      : 0
  const [clockEnd, setClockEnd] = useState<number | null>(() =>
    startClock ? Date.now() + startClock : null,
  )
  const [clockTotal, setClockTotal] = useState(startClock)
  const [now, setNow] = useState(() => Date.now())
  const [bonusKey, setBonusKey] = useState(0)
  const [surgeLost, setSurgeLost] = useState(false)
  const [pausedLeft, setPausedLeft] = useState<number | null>(null)
  const [runKey, setRunKey] = useState(0)
  const [lives, setLives] = useState(level.lives)
  const [hitKey, setHitKey] = useState(0)
  const [finaleSeen, setFinaleSeen] = useState(false)
  const isLastStation = !STATIONS.some((s) => s.id === stationId + 1)
  const finaleRunning = phase === 'done' && isLastStation && !finaleSeen

  // The finale's sounds, in step with FINALE_BANDS, then settle on the still screen.
  useEffect(() => {
    if (!finaleRunning) return
    const timers = FINALE_BANDS.map((b, i) =>
      window.setTimeout(() => sfx.lightOn(i), (b.delay + 0.5) * 1000),
    )
    timers.push(window.setTimeout(() => sfx.fanfare(), (FINALE_CONTENT_AT - 1.2) * 1000))
    timers.push(window.setTimeout(() => setFinaleSeen(true), (FINALE_CONTENT_AT + 2) * 1000))
    return () => timers.forEach((t) => window.clearTimeout(t))
  }, [finaleRunning])

  const remaining = clockEnd === null ? null : (pausedLeft ?? Math.max(0, clockEnd - now))
  const secondsLeft = remaining === null ? null : Math.ceil(remaining / 1000)

  const doneParts = Math.min(districtLights(progress, stationId), sections.length)
  const allDone = doneParts >= sections.length
  const bestStars = sections.reduce((sum, _, i) => sum + sectionStars(progress, stationId, i), 0)

  const totalStars = sections.reduce((sum, _, i) => {
    const banked = Math.max(sectionStars(progress, stationId, i), results[i] ?? 0)
    return sum + (i === sectionIndex ? Math.max(banked, sectionStarsEarned) : banked)
  }, 0)

  useEffect(() => {
    if (phase !== 'play' || clockEnd === null || pausedLeft !== null) return
    const id = window.setInterval(() => {
      const t = Date.now()
      if (t < clockEnd) {
        setNow(t)
        return
      }
      window.clearInterval(id)
      sfx.timeUp()
      setSurgeLost(true)
      setSectionStarsEarned(1)
      setResults((r) => ({ ...r, [sectionIndex]: 1 }))
      recordPart?.(stationId, sectionIndex, 1)
      setPhase('relight')
    }, 100)
    return () => window.clearInterval(id)
  }, [phase, clockEnd, pausedLeft, sectionIndex, stationId, recordPart])

  useEffect(() => {
    if (phase !== 'play' || secondsLeft === null) return
    if (secondsLeft <= 0 || secondsLeft > 5) return
    sfx.tick(secondsLeft <= 3)
  }, [secondsLeft, phase])

  const section = sections[Math.min(sectionIndex, Math.max(0, sections.length - 1))]
  const task = section?.tasks[Math.min(taskIndex, section.tasks.length - 1)]

  // Options are trimmed to the level once per task and run, so the right
  // answer is always among them.
  const trimmed = useMemo(() => {
    if (!task) return []
    if (task.kind === 'fixLabel' || task.kind === 'judgeClaim' || task.kind === 'predictNext') {
      return trimOptions(task.options, task.answer, level.maxOptions)
    }
    return []
    // runKey makes a fresh run re-trim.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [task, level.maxOptions, runKey])

  if (sections.length === 0 || !section || !task) {
    return (
      <div className="scanlines flex min-h-full flex-col items-center justify-center gap-4 px-6 text-center">
        <IconLock className="h-10 w-10 text-white/50" />
        <p className="font-display text-2xl font-bold text-white">
          {station.name} isn&apos;t ready yet.
        </p>
        <button type="button" onClick={onBack} className="btn btn-primary gap-2">
          <IconArrow dir="left" className="h-5 w-5" /> Back to the map
        </button>
      </div>
    )
  }

  const taskCount = section.tasks.length

  const clearTaskState = () => {
    setSolved(false)
    setWrongIds([])
    setSelected([])
    setHint(null)
    setBoltMood('blank')
  }

  const clearPartState = () => {
    setPartSlips(0)
    setSectionStarsEarned(0)
    setSurgeLost(false)
    setBonusKey(0)
    setPausedLeft(null)
    setLives(level.lives)
    setHitKey(0)
  }

  const armClock = (index: number) => {
    const limit = sections[index]?.surge
    if (!limit) {
      setClockEnd(null)
      setClockTotal(0)
      return
    }
    const ms = Math.round(limit * level.clock) * 1000
    setClockTotal(ms)
    setClockEnd(Date.now() + ms)
    setNow(Date.now())
    setPausedLeft(null)
    setBonusKey(0)
  }

  const beginPart = (index: number) => {
    setSectionIndex(index)
    setTaskIndex(0)
    setRunKey((k) => k + 1)
    clearPartState()
    clearTaskState()
    armClock(index)
    if (sections[index]?.boss) sfx.alarm()
    setPhase('play')
  }

  const start = () => {
    sfx.chime()
    setResults({})
    beginPart(allDone ? 0 : Math.min(doneParts, sections.length - 1))
  }

  const registerMistake = (id: string, message: string) => {
    sfx.nudge()
    setPartSlips((s) => s + 1)
    if (id) setWrongIds((ids) => [...ids, id])
    setAttempt((a) => a + 1)
    setBoltMood('worried')
    if (section.boss) {
      setHitKey((k) => k + 1)
      const left = lives - 1
      setLives(left)
      if (left <= 0) {
        sfx.timeUp()
        setClockEnd(null)
        setPhase('fail')
        return
      }
    }
    setHint(message)
  }

  /** Expert players get no nudge on the pick-one tasks, just the miss. */
  const nudge = (message: string) => (level.nudges ? message : 'Not that one.')

  const succeed = () => {
    sfx.sort()
    sfx.stamp()
    setSolved(true)
    setWrongIds([])
    setHint(null)
    setBoltMood('happy')
    if (clockEnd !== null) {
      setPausedLeft(Math.max(0, clockEnd - now) + level.bonus * 1000)
      setClockEnd((end) => (end === null ? end : end + level.bonus * 1000))
      setBonusKey((k) => k + 1)
      sfx.timeBonus()
    }
  }

  const nextTask = () => {
    if (taskIndex < taskCount - 1) {
      sfx.click()
      if (pausedLeft !== null) {
        setClockEnd(Date.now() + pausedLeft)
        setNow(Date.now())
        setPausedLeft(null)
      }
      setTaskIndex((t) => t + 1)
      clearTaskState()
      return
    }
    const earned = starsFor(partSlips, level)
    setSectionStarsEarned(earned)
    setResults((r) => ({ ...r, [sectionIndex]: earned }))
    recordPart?.(stationId, sectionIndex, earned)
    sfx.success()
    setClockEnd(null)
    setPhase('relight')
  }

  const afterRelight = () => {
    sfx.click()
    const districtComplete =
      Math.max(districtLights(progress, stationId), sectionIndex + 1) >= sections.length
    if (sectionIndex + 1 < sections.length) {
      beginPart(sectionIndex + 1)
      return
    }
    if (districtComplete) {
      if (STATIONS.some((s) => s.id === stationId + 1)) sfx.unlock()
      setPhase('done')
    } else onBack()
  }

  const pickOption = (option: string) => {
    if (solved) return
    if (
      (task.kind === 'fixLabel' || task.kind === 'judgeClaim' || task.kind === 'predictNext') &&
      option === task.answer
    )
      succeed()
    else registerMistake(option, nudge(`"${option}" isn't it. Read it once more.`))
  }

  const pickPrompt = (key: 'A' | 'B') => {
    if (solved || task.kind !== 'pickBetter') return
    if (key === task.answer) succeed()
    else
      registerMistake(
        key,
        nudge('That one leaves the AI guessing. Which prompt says exactly what you want?'),
      )
  }

  const pickCrate = (i: number) => {
    if (solved || task.kind !== 'sortCrate') return
    if (i === task.correctCrate) succeed()
    else registerMistake(`crate-${i}`, nudge('Wrong crate. Go by the picture and ignore the tag.'))
  }

  const toggleTile = (i: number) => {
    if (solved) return
    sfx.tap(!selected.includes(i))
    setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
  }

  const checkSet = () => {
    if (solved || task.kind !== 'cleanSet') return
    if (selected.length === 0) {
      setHint('Tap the ones that don’t belong, then press Check.')
      return
    }
    const wrong = selected.filter((i) => !task.oddOnes.includes(i))
    if (wrong.length > 0) {
      registerMistake(`set-${wrong.join('-')}`, nudge('One of those does belong. Look again.'))
      return
    }
    if (selected.length < task.oddOnes.length) {
      sfx.click()
      setHint(level.nudges ? 'Good so far. There’s at least one more.' : 'Not done yet.')
      setBoltMood('happy')
      return
    }
    succeed()
  }

  const mistake = (message: string) => registerMistake('', message)

  /** Test tools: end the part as a clean win without saving it. */
  const devFinishPart = () => {
    setSectionStarsEarned(STARS_PER_PART)
    setClockEnd(null)
    setPhase('relight')
  }

  const boltLine = solved
    ? lineFor(BOLT_SOLVED, task.id)
    : partSlips > 0
      ? 'Hmm. Let’s look again.'
      : lineFor(BOLT_IDLE, `${stationId}${task.id}`)

  const partStars = starsFor(partSlips, level)
  const lightsNow = Math.max(districtLights(progress, stationId), sectionIndex + 1)
  const districtCompleteNow = lightsNow >= sections.length
  const mech = { task, solved, level, onMistake: mistake, onSolved: succeed }
  const mechKey = `${task.id}-${runKey}-${sectionIndex}`

  /* ------------------------------- Renders -------------------------------- */

  if (phase === 'brief') {
    return (
      <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        <div className="m-auto w-full max-w-5xl">
          <Briefing
            stationName={station.name}
            lesson={station.lesson}
            arrive={station.arrive}
            parts={sections}
            doneParts={doneParts}
            earnedByPart={sections.map((_, i) => sectionStars(progress, stationId, i))}
            allDone={allDone}
            bestStars={bestStars}
            starsPossible={starsPossible}
            level={level}
            onStart={start}
            onBack={onBack}
          />
        </div>
      </div>
    )
  }

  if (phase === 'fail') {
    return (
      <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        <div className="m-auto w-full max-w-2xl animate-fade-in text-center">
          <div className="flex justify-center">
            <EchoOrb mood="glitch" size="7rem" />
          </div>
          <p className="mt-4 font-mono text-xs uppercase tracking-[0.28em] text-danger-400">
            Out of lives
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            The glitch won this round
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/80">
            {taskIndex === 0
              ? 'It got you early. Read each round slowly this time and look for the trick.'
              : `You beat ${taskIndex} of ${taskCount} rounds before it got you. Take another run at it.`}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => beginPart(sectionIndex)}
              className="btn btn-primary gap-2 px-8 py-4 text-xl"
            >
              <IconReplay className="h-6 w-6" /> Try the Check-In again
            </button>
            <button type="button" onClick={onBack} className="btn btn-ghost gap-2">
              <IconStations className="h-5 w-5" /> Map
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (phase === 'relight') {
    const next = sections[sectionIndex + 1]
    return (
      <RelightCeremony
        district={station.name}
        districtIndex={STATIONS.indexOf(station)}
        levels={cityLevels(progress, stationId, lightsNow)}
        lit={lightsNow}
        lightCount={sections.length}
        part={sectionIndex + 1}
        starsEarned={sectionStarsEarned}
        starsPossible={STARS_PER_PART}
        surgeLost={surgeLost}
        districtComplete={districtCompleteNow}
        nextPartTitle={next?.title}
        nextDifficulty={next?.difficulty}
        nextSurge={Boolean(next?.surge)}
        nextBoss={Boolean(next?.boss)}
        nextStationName={STATIONS.find((s) => s.id === stationId + 1)?.name}
        onContinue={afterRelight}
        onBack={onBack}
      />
    )
  }

  if (phase === 'done') {
    const summary = rank(totalStars, starsPossible)
    const nextStation = STATIONS.find((s) => s.id === stationId + 1)
    // The last district coming back is the end of the story: the whole city
    // lights up left to right before the results appear.
    const finale = finaleRunning
    return (
      <div
        className="relative flex min-h-full w-full flex-col overflow-hidden"
        onClick={finale ? () => setFinaleSeen(true) : undefined}
      >
        <SkyCity
          levels={finale ? STATIONS.map(() => 1) : cityLevels(progress, stationId, lightsNow)}
          bands={finale ? FINALE_BANDS : []}
          clearTop={0.5}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'linear-gradient(to bottom, rgba(5,11,26,0.9), rgba(5,11,26,0.7) 55%, rgba(5,11,26,0.35))',
            ...(finale ? { animation: `rise-in 0.8s ease-out ${FINALE_CONTENT_AT}s both` } : null),
          }}
        />
        {finale && (
          <p
            className="pointer-events-none absolute inset-x-0 top-[12vh] z-10 text-center font-display text-5xl font-extrabold uppercase tracking-[0.2em] text-white sm:text-6xl"
            style={{
              textShadow: '0 0 40px rgba(156,200,255,0.8)',
              animation: `finale-title ${FINALE_CONTENT_AT}s ease-out both`,
            }}
          >
            Lumen is back
          </p>
        )}
        <div
          className="relative z-10 m-auto w-full max-w-4xl px-4 py-6 text-center sm:px-8"
          style={
            finale ? { animation: `rise-in 0.7s ease-out ${FINALE_CONTENT_AT}s both` } : undefined
          }
        >
          <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-glow">
            District online
          </p>
          <h2 className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
            {station.name}
          </h2>

          <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 bg-navy-900/70 p-5 sm:flex-row sm:text-left">
            <EchoOrb mood="proud" size="5rem" />
            <p className="text-lg text-white/85">“{station.relit}”</p>
          </div>

          <div className="mt-5 rounded-3xl border-2 border-white bg-white/10 p-5 shadow-glow-white sm:p-6">
            <div className="flex flex-wrap items-center justify-center gap-1.5">
              <IconStar filled className="h-8 w-8 text-glow" />
              <span className="font-display text-4xl font-extrabold text-white">
                {totalStars}
                <span className="text-2xl text-white/60"> / {starsPossible}</span>
              </span>
            </div>
            <p className="mt-2 font-display text-2xl font-bold text-white">{summary.title}</p>
            <p className="mx-auto mt-1 max-w-lg text-white/80">{summary.blurb}</p>
          </div>

          <div className="mt-5">
            <PowerGrid
              lights={STATIONS.map((s) =>
                s.id === stationId ? lightsNow : districtLights(progress, s.id),
              )}
              variant="inline"
            />
          </div>

          {nextStation && sectionCount(nextStation.id) > 0 && (
            <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow/80">Unlocked</p>
              <p className="font-display text-xl font-bold text-white">{nextStation.name}</p>
              <p className="mt-1 text-white/80">{nextStation.blurb}</p>
            </div>
          )}

          {!nextStation && (
            <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
              <p className="font-mono text-xs uppercase tracking-[0.22em] text-glow/80">
                Every district online
              </p>
              <p className="font-display text-2xl font-bold text-white">Lumen is back.</p>
              <p className="mx-auto mt-1 max-w-lg text-white/80">
                Head back to the map. The final Brain Scan is open, so you can see how much you
                picked up since the start.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={start} className="btn btn-ghost gap-2">
              <IconReplay className="h-5 w-5" /> Replay for more stars
            </button>
            <button
              type="button"
              onClick={onBack}
              className="btn btn-primary gap-2 px-7 py-4 text-xl"
            >
              Map <IconChevron className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
      <div className="m-auto w-full max-w-5xl">
        <div className="mb-5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn btn-ghost gap-1.5 px-4 py-2 text-base"
          >
            <IconStations className="h-5 w-5" /> Map
          </button>
          <span className="hidden font-mono text-xs uppercase tracking-[0.2em] text-white/60 sm:inline sm:text-sm">
            {station.name} · {section.title}
          </span>
          <span className="rounded-full border-2 border-white/15 bg-navy-900/70 px-3 py-1.5 font-display text-sm font-bold text-white">
            <IconStar filled className="mr-1 inline h-4 w-4 text-glow" />
            {totalStars} / {starsPossible}
          </span>
        </div>

        {dev && (
          <div className="mb-3 flex flex-wrap items-center justify-center gap-2 rounded-2xl border border-dashed border-glow/40 p-2 font-mono text-[0.6875rem] uppercase tracking-wider">
            <span className="text-glow/70">Test</span>
            <button
              type="button"
              onClick={() => (solved ? nextTask() : succeed())}
              className="rounded-lg border border-white/20 px-2.5 py-1 text-white hover:border-glow"
            >
              {solved ? 'Next round' : 'Solve round'}
            </button>
            <button
              type="button"
              onClick={devFinishPart}
              className="rounded-lg border border-white/20 px-2.5 py-1 text-white hover:border-glow"
            >
              Win part
            </button>
            <span className="text-white/40">{task.id}</span>
          </div>
        )}

        <div className="animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm font-semibold text-white/70">
              Round {taskIndex + 1} of {taskCount}
            </span>
            <span className="font-mono text-xs uppercase tracking-[0.22em] text-white/60">
              {roundFor(task)}
            </span>
            <span className="flex items-center gap-1">
              {Array.from({ length: STARS_PER_PART }, (_, i) => (
                <IconStar
                  key={i}
                  filled={i < partStars}
                  className={`h-5 w-5 ${i < partStars ? 'text-glow' : 'text-white/20'}`}
                />
              ))}
            </span>
          </div>
          <div className="mt-3 h-3 overflow-hidden rounded-full border-2 border-white/10 bg-navy-900">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                section.boss ? 'bg-danger-500' : 'bg-gradient-to-r from-glow to-white'
              }`}
              style={{ width: `${((taskIndex + (solved ? 1 : 0)) / taskCount) * 100}%` }}
            />
          </div>

          {section.boss && (
            <GlitchBar
              line={station.glitch}
              cleared={taskIndex + (solved ? 1 : 0)}
              total={taskCount}
              lives={lives}
              maxLives={level.lives}
              hit={hitKey}
            />
          )}

          {remaining !== null && (
            <SurgeClock
              remaining={remaining}
              total={clockTotal}
              bonusKey={bonusKey}
              bonus={level.bonus}
            />
          )}

          {hasTaskArt(task) && (
            <div className="mt-7 flex items-end gap-3 sm:gap-6">
              <div className="hidden shrink-0 flex-col items-center sm:flex">
                <span className="mb-2 max-w-[9rem] rounded-2xl border-2 border-white/15 bg-navy-900/80 px-3 py-2 text-center text-sm font-semibold text-white/85">
                  {boltLine}
                </span>
                <Bolt mood={boltMood} size="6.5rem" waving={solved} />
              </div>
              <div className="min-w-0 flex-1">
                <ItemCard key={task.id} task={task} />
                <ConveyorBelt />
              </div>
            </div>
          )}

          <p className="mt-7 text-center font-display text-xl font-bold text-white sm:text-2xl">
            {promptFor(task)}
          </p>

          {(task.kind === 'fixLabel' ||
            task.kind === 'judgeClaim' ||
            task.kind === 'predictNext') && (
            <OptionChoices
              key={mechKey}
              options={trimmed}
              answer={task.answer}
              solved={solved}
              wrongIds={wrongIds}
              attempt={attempt}
              onPick={pickOption}
            />
          )}

          {task.kind === 'sortCrate' && (
            <CrateChoices
              key={mechKey}
              crates={task.crates}
              correctCrate={task.correctCrate}
              solved={solved}
              wrongIds={wrongIds}
              attempt={attempt}
              onPick={pickCrate}
            />
          )}

          {task.kind === 'cleanSet' && (
            <>
              <div className="mt-6">
                <SetTiles
                  task={task}
                  selected={selected}
                  solved={solved}
                  attempt={attempt}
                  onToggle={toggleTile}
                />
              </div>
              {!solved && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={checkSet}
                    className="btn btn-primary gap-2 px-7 py-3 text-lg"
                  >
                    <IconCheck className="h-5 w-5" /> Check
                  </button>
                </div>
              )}
            </>
          )}

          {task.kind === 'pickBetter' && (
            <PromptChoices
              key={mechKey}
              a={task.a}
              b={task.b}
              answer={task.answer}
              solved={solved}
              wrongIds={wrongIds}
              attempt={attempt}
              onPick={pickPrompt}
            />
          )}

          {task.kind === 'orderSteps' && (
            <StepOrder
              key={`${mechKey}-${attempt}`}
              task={task}
              solved={solved}
              onMistake={() =>
                registerMistake(
                  task.id,
                  nudge('Not quite the right order. What has to happen first?'),
                )
              }
              onSolved={succeed}
            />
          )}

          {task.kind === 'hotspot' && <Hotspot key={mechKey} {...mech} task={task} />}
          {task.kind === 'quickSort' && <QuickSort key={mechKey} {...mech} task={task} />}
          {task.kind === 'trainSorter' && <GemTrainer key={mechKey} {...mech} task={task} />}
          {task.kind === 'promptLab' && <PromptLab key={mechKey} {...mech} task={task} />}
          {task.kind === 'debugPrompt' && <DebugPrompt key={mechKey} {...mech} task={task} />}
          {task.kind === 'chat' && <ChatSim key={mechKey} {...mech} task={task} />}
          {task.kind === 'password' && <PasswordForge key={mechKey} {...mech} task={task} />}

          {/* feedback */}
          <div className="mt-6 min-h-[7.5rem]" aria-live="polite">
            {solved ? (
              <div className="animate-pop-in rounded-3xl border-2 border-white bg-white/10 p-4 shadow-glow-white sm:p-5">
                <div className="flex items-center gap-2">
                  <IconCheck className="h-6 w-6 text-glow" />
                  <span className="font-display text-xl font-bold text-white">
                    {lineFor(section.boss ? BOSS_HIT : PRAISE, `${stationId}-${task.id}`)}
                  </span>
                  {remaining !== null && (
                    <span className="ml-auto font-mono text-xs font-bold uppercase tracking-widest text-glow">
                      +{level.bonus}s
                    </span>
                  )}
                </div>
                <p className="mt-1 text-white/85">{task.why}</p>
                <button
                  type="button"
                  onClick={nextTask}
                  className="btn btn-primary mt-3 gap-2 px-6 py-3 text-lg"
                >
                  {taskIndex < taskCount - 1 ? 'Next round' : 'Finish this part'}
                  <IconChevron className="h-5 w-5" />
                </button>
              </div>
            ) : hint ? (
              <div
                className="rounded-3xl border-2 border-danger-500/70 bg-danger-600/15 p-4 sm:p-5"
                style={{ animation: 'fade-in 0.25s ease-out both' }}
              >
                <p className="font-display text-lg font-bold text-danger-400">
                  {section.boss
                    ? `Ouch. ${lives} ${lives === 1 ? 'life' : 'lives'} left.`
                    : lineFor(MISS, `${task.id}-${attempt}`)}
                </p>
                <p className="mt-1 text-white/85">{hint}</p>
              </div>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-navy-900/50 p-4 text-center font-mono text-xs uppercase tracking-[0.18em] text-white/50 sm:p-5">
                {section.boss
                  ? 'Every mistake costs a life'
                  : remaining !== null
                    ? 'Right answers add time to the clock'
                    : 'Mistakes cost stars, but you can keep going'}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
