import { useEffect, useState } from 'react'
import type { Mood } from '../story/types'
import { STATIONS } from '../story/districts'
import { maxStars, sectionCount, sectionsOf } from '../game/stations'
import { STARS_PER_PART, hasTaskArt, promptFor, roundFor, starsForPart } from '../game/tasks'
import type { CleanSetTask, Difficulty, OrderStepsTask, Section, Task } from '../game/tasks'
import { districtLights, sectionStars } from '../game/progress'
import type { Progress } from '../game/progress'
import { sfx } from '../game/audio'
import { shuffle } from '../game/shuffle'
import EchoOrb from './visuals/EchoOrb'
import Bolt from './visuals/Bolt'
import PowerGrid from './visuals/PowerGrid'
import RelightCeremony from './RelightCeremony'
import TaskArt from './TaskArt'
import EmojiGlyph from './EmojiGlyph'
import {
  IconArrow,
  IconCheck,
  IconChevron,
  IconCross,
  IconLock,
  IconReplay,
  IconSparkle,
  IconStar,
  IconStations,
} from './ui/icons'

type Phase = 'brief' | 'play' | 'relight' | 'done'

interface Props {
  stationId: number
  progress: Progress
  onBack: () => void
  onSectionComplete: (stationId: number, sectionIndex: number, stars: number) => void
}

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  'Warm-up': 'text-glow',
  Tricky: 'text-white',
  Expert: 'text-danger-400',
}

function rank(total: number, max: number): { title: string; blurb: string } {
  const pct = max > 0 ? total / max : 0
  if (pct >= 0.92) {
    return { title: 'Flawless run', blurb: 'No mistakes the whole way through.' }
  }
  if (pct >= 0.72) {
    return { title: 'Solid run', blurb: 'Bolt learned a lot from you.' }
  }
  if (pct >= 0.5) {
    return { title: 'Passed', blurb: 'You got there. A few more careful picks.' }
  }
  return { title: 'Not quite', blurb: 'Every wrong answer taught you something. Run it again.' }
}

/* -------------------------------- Briefing --------------------------------- */

function Briefing({
  stationName,
  lesson,
  parts,
  doneParts,
  earnedByPart,
  allDone,
  bestStars,
  starsPossible,
  onStart,
  onBack,
}: {
  stationName: string
  lesson: string
  parts: Section[]
  doneParts: number
  /** Best stars earned per part, in order. */
  earnedByPart: number[]
  allDone: boolean
  bestStars: number
  starsPossible: number
  onStart: () => void
  onBack: () => void
}) {
  const nextPart = parts[Math.min(doneParts, parts.length - 1)]
  return (
    <div className="animate-fade-in">
      <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-danger-400">
        Station · {lesson}
      </p>
      <h2 className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
        {stationName}
      </h2>

      <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 bg-navy-900/70 p-5 sm:flex-row sm:p-6">
        <EchoOrb mood="worried" size="5.75rem" />
        <p className="text-center text-lg text-white/85 sm:text-left">
          “Everything I learned today is a mess. Teach Bolt with examples you&apos;ve checked, and
          he can teach me back.”
        </p>
      </div>

      {/* the parts, hardest last */}
      <div className="mt-6 space-y-3 sm:space-y-5">
        {parts.map((part, i) => {
          const done = i < doneParts
          const earned = earnedByPart[i] ?? 0
          return (
            <div
              key={part.id}
              className={`flex items-start gap-3 rounded-3xl border-2 p-4 sm:p-5 ${
                done ? 'border-glow/40 bg-glow/10' : 'border-white/10 bg-navy-900/60'
              }`}
            >
              <span
                className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl font-display font-bold ${
                  done ? 'bg-glow text-navy-950' : 'bg-navy-800 text-white/70'
                }`}
              >
                {done ? <IconCheck className="h-5 w-5" /> : i + 1}
              </span>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/50">
                    Part {i + 1}
                  </span>
                  <span
                    className={`font-display text-xs font-bold uppercase tracking-widest ${DIFFICULTY_STYLE[part.difficulty]}`}
                  >
                    {part.difficulty}
                  </span>
                  <span className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/40">
                    {part.tasks.length} tasks
                  </span>
                  {part.surge && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-danger-500/70 bg-danger-600/20 px-2 py-0.5 font-mono text-[0.625rem] font-medium uppercase tracking-[0.18em] text-danger-400">
                      surge · {part.surge}s
                    </span>
                  )}
                </div>
                <p className="font-display text-xl font-bold text-white">{part.title}</p>
                <p className="text-white/75">{part.blurb}</p>
              </div>
              <span
                className="ml-auto flex shrink-0 items-center gap-0.5 self-center"
                title={`${earned} of ${STARS_PER_PART} stars`}
              >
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

      <div className="panel mt-6 p-4 sm:p-5">
        <p className="text-white/85">
          <span className="font-display font-bold text-white">Scoring:</span> each part is worth{' '}
          {STARS_PER_PART} stars. Finish it without a mistake for all three; one mistake costs a
          star, two or more costs two. Finishing a part always lights one more light.
        </p>
        {parts.some((p) => p.surge) && (
          <p className="mt-2 text-white/85">
            <span className="font-display font-bold text-danger-400">Surge:</span> the belt is
            running on a timer. Every correct answer feeds time back; if the clock hits zero you
            still keep the light, but only one star.
          </p>
        )}
      </div>

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <button type="button" onClick={onStart} className="btn btn-primary gap-2 px-8 py-4 text-xl">
          {allDone ? <IconReplay className="h-6 w-6" /> : <IconSparkle className="h-6 w-6" />}
          {allDone
            ? 'Play it again'
            : `Start part ${Math.min(doneParts, parts.length - 1) + 1} · ${nextPart.title}`}
        </button>
        <button type="button" onClick={onBack} className="btn btn-ghost gap-2">
          <IconStations className="h-5 w-5" /> All stations
        </button>
      </div>
      {bestStars > 0 && (
        <p className="mt-3 text-center font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/50">
          Best record · {bestStars} / {starsPossible} stars
        </p>
      )}
    </div>
  )
}

/* ------------------------------- Task pieces ------------------------------- */

function LabelChip({ text, wrong }: { text: string; wrong?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border-2 px-4 py-1 ${
        wrong ? 'border-danger-500/70 bg-danger-600/20' : 'border-white/30 bg-white/10'
      }`}
    >
      <span className={wrong ? 'text-danger-400' : 'text-white/60'}>
        {wrong ? (
          <IconCross className="h-4 w-4" />
        ) : (
          <span className="block h-2 w-2 rounded-[1px] border border-white/50" aria-hidden />
        )}
      </span>
      <span
        className={`font-display text-sm font-bold uppercase tracking-widest ${
          wrong ? 'text-danger-400' : 'text-white'
        }`}
      >
        Label: “{text}”
      </span>
    </span>
  )
}

function ItemCard({ task }: { task: Task }) {
  return (
    <div
      className="rounded-3xl border-2 border-white/15 bg-navy-900/80 p-5 text-center sm:p-6"
      style={{ animation: 'belt-drop 0.45s cubic-bezier(0.16, 1, 0.3, 1) both' }}
    >
      <TaskArt task={task} />
      <div className="mt-3.5 flex flex-col items-center gap-2.5">
        {task.kind === 'fixLabel' && <LabelChip text={task.badLabel} wrong />}
        {task.kind === 'sortCrate' && <LabelChip text={task.label} />}
        {task.kind === 'cleanSet' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              Set: “{task.label}”
            </span>
          </span>
        )}
        {task.kind === 'judgeClaim' && (
          <>
            <p className="max-w-md font-display text-lg font-bold text-white">“{task.claim}”</p>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/5 px-3 py-1 text-sm text-white/70">
              <span className="font-mono text-[0.625rem] uppercase tracking-[0.18em] text-glow/60">
                source
              </span>
              {task.source}
            </span>
          </>
        )}
        {task.kind === 'pickBetter' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              Same job · two prompts
            </span>
          </span>
        )}
        {task.kind === 'orderSteps' && (
          <span className="inline-flex items-center gap-2 rounded-full border-2 border-white/30 bg-white/10 px-4 py-1">
            <span className="font-display text-sm font-bold uppercase tracking-widest text-white">
              {task.steps.length} steps · unsorted
            </span>
          </span>
        )}
      </div>
    </div>
  )
}

function ConveyorBelt() {
  return (
    <div className="relative mt-4 h-6 overflow-hidden rounded-full border-2 border-white/10 bg-navy-800">
      <div
        className="absolute inset-y-0 left-0 w-[140%]"
        style={{ animation: 'belt-scroll 1.2s linear infinite' }}
      >
        <div
          className="h-full w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(90deg, rgba(255,255,255,0.14) 0 14px, transparent 14px 40px)',
            transform: 'skewX(-24deg)',
          }}
        />
      </div>
    </div>
  )
}

function SetTiles({
  task,
  selected,
  solved,
  attempt,
  onToggle,
}: {
  task: CleanSetTask
  selected: number[]
  solved: boolean
  attempt: number
  onToggle: (i: number) => void
}) {
  return (
    <div key={attempt} className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      {task.options.map((o, i) => {
        const picked = selected.includes(i)
        const revealed = solved && task.oddOnes.includes(i)
        return (
          <button
            key={o.name}
            type="button"
            disabled={solved}
            onClick={() => onToggle(i)}
            aria-pressed={picked}
            aria-label={o.name}
            className={`flex min-h-[7rem] flex-col items-center justify-center gap-1 rounded-3xl border-2 px-2 py-3 transition-all ${
              revealed
                ? 'border-danger-500 bg-danger-600/25 opacity-70'
                : picked
                  ? 'border-white bg-white/20 shadow-glow-white'
                  : 'border-white/20 bg-white/5 hover:border-white/50 hover:bg-white/10'
            }`}
          >
            <EmojiGlyph emoji={o.emoji} className={`h-11 w-11 ${revealed ? 'grayscale' : ''}`} />
            <span className="px-1 text-center text-xs font-bold leading-tight text-white/85">
              {o.name}
            </span>
            {picked && !solved && <IconCheck className="h-4 w-4 text-white" />}
            {revealed && <IconCross className="h-4 w-4 text-danger-400" />}
          </button>
        )
      })}
    </div>
  )
}

function OptionChoices({
  options,
  answer,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  options: string[]
  answer: string
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (option: string) => void
}) {
  // The parent gives this component a new key for every task and run, so this
  // initial shuffle is stable while answering but fresh next time.
  const [order] = useState(() => shuffle(options))

  return (
    <div
      key={attempt}
      className={`mt-6 grid gap-3 sm:mt-7 sm:gap-4 ${
        order.length > 4
          ? 'grid-cols-2 lg:grid-cols-5'
          : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
      }`}
    >
      {order.map((option) => {
        const isWrong = wrongIds.includes(option)
        const isRight = solved && option === answer
        return (
          <button
            key={option}
            type="button"
            disabled={solved}
            onClick={() => onPick(option)}
            aria-label={option}
            className={`btn font-body min-h-[5rem] px-5 py-4 text-base sm:text-lg ${
              isRight
                ? 'border-2 border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-2 border-danger-500 bg-danger-600/30 text-white'
                  : 'btn-ghost'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            {option} {isRight && <IconCheck className="h-5 w-5" />}
          </button>
        )
      })}
    </div>
  )
}

function CrateChoices({
  crates,
  correctCrate,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  crates: string[]
  correctCrate: number
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (index: number) => void
}) {
  // Crate order is shuffled too, while each crate keeps its own identity.
  const [order] = useState(() => shuffle(crates.map((_, i) => i)))

  return (
    <div
      key={attempt}
      className={`mt-6 grid gap-3 sm:mt-7 sm:gap-4 ${
        crates.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'
      }`}
    >
      {order.map((crateIndex, position) => {
        const crate = crates[crateIndex]
        const isWrong = wrongIds.includes(`crate-${crateIndex}`)
        const isRight = solved && crateIndex === correctCrate
        return (
          <button
            key={crate}
            type="button"
            disabled={solved}
            onClick={() => onPick(crateIndex)}
            aria-label={`Sort into ${crate}`}
            className={`btn min-h-[6rem] flex-col gap-1 px-4 py-4 text-xl ${
              isRight
                ? 'border-2 border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-2 border-danger-500 bg-danger-600/30 text-white'
                  : 'btn-ghost'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            <span className="font-mono text-[0.6875rem] font-medium uppercase tracking-[0.22em] text-glow/70">
              Crate {String.fromCharCode(65 + position)}
            </span>
            {crate}
            {isRight && <IconCheck className="h-5 w-5" />}
          </button>
        )
      })}
    </div>
  )
}

function PromptChoices({
  a,
  b,
  answer,
  solved,
  wrongIds,
  attempt,
  onPick,
}: {
  a: string
  b: string
  answer: 'A' | 'B'
  solved: boolean
  wrongIds: string[]
  attempt: number
  onPick: (key: 'A' | 'B') => void
}) {
  // A random left/right order each run; the A/B labels stay with their prompt,
  // so the explanation can still say “Prompt B”.
  const [order] = useState<('A' | 'B')[]>(() => (Math.random() < 0.5 ? ['A', 'B'] : ['B', 'A']))

  return (
    <div key={attempt} className="mt-6 grid gap-3 sm:mt-7 sm:gap-4 lg:grid-cols-2">
      {order.map((key) => {
        const isWrong = wrongIds.includes(key)
        const isRight = solved && answer === key
        const text = key === 'A' ? a : b
        return (
          <button
            key={key}
            type="button"
            disabled={solved}
            onClick={() => onPick(key)}
            aria-label={`Prompt ${key}: ${text}`}
            className={`flex flex-col items-start gap-2 rounded-3xl border-2 p-4 text-left transition-all sm:p-5 ${
              isRight
                ? 'border-white bg-white text-navy-950'
                : isWrong
                  ? 'border-danger-500 bg-danger-600/30 text-white'
                  : 'border-white/20 bg-white/5 text-white hover:border-white/50 hover:bg-white/10'
            }`}
            style={isWrong ? { animation: 'nope 0.45s ease-in-out' } : undefined}
          >
            <span
              className={`font-mono text-[0.6875rem] font-medium uppercase tracking-[0.22em] ${
                isRight ? 'text-navy-950/70' : 'text-glow/70'
              }`}
            >
              Prompt {key}
            </span>
            <span className="font-body text-base font-semibold leading-snug sm:text-lg">
              “{text}”
            </span>
            {isRight && <IconCheck className="h-5 w-5 self-end" />}
          </button>
        )
      })}
    </div>
  )
}

/** One random shuffle per attempt. The order is held while the player places
    steps, so the puzzle does not move under their finger. */
function shuffledSteps(task: OrderStepsTask): number[] {
  const order = shuffle(task.steps.map((_, i) => i))
  // A recipe that arrives already solved is not a puzzle.
  if (order.every((step, i) => step === i)) order.push(order.shift() as number)
  return order
}

function StepOrder({
  task,
  solved,
  onMistake,
  onSolved,
}: {
  task: OrderStepsTask
  solved: boolean
  onMistake: () => void
  onSolved: () => void
}) {
  const [placed, setPlaced] = useState<number[]>([])
  const [display] = useState(() => shuffledSteps(task))

  const toggle = (step: number) => {
    if (solved) return
    sfx.tap(!placed.includes(step))
    setPlaced((p) => (p.includes(step) ? p.filter((x) => x !== step) : [...p, step]))
  }

  const check = () => {
    if (solved || placed.length < task.steps.length) return
    if (placed.every((step, i) => step === i)) {
      onSolved()
      return
    }
    setPlaced([])
    onMistake()
  }

  return (
    <div className="mt-6">
      <div className="grid gap-2">
        {display.map((step) => {
          const position = placed.indexOf(step)
          return (
            <button
              key={step}
              type="button"
              disabled={solved}
              onClick={() => toggle(step)}
              aria-pressed={position >= 0}
              aria-label={task.steps[step]}
              className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left transition-all ${
                position >= 0
                  ? 'border-white bg-white/15'
                  : 'border-white/20 bg-white/5 hover:border-white/50 hover:bg-white/10'
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl font-display text-sm font-bold ${
                  position >= 0 ? 'bg-glow text-navy-950' : 'bg-navy-800 text-white/60'
                }`}
              >
                {position >= 0 ? position + 1 : '·'}
              </span>
              <span className="text-white/90">{task.steps[step]}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-4 flex flex-col items-center gap-2">
        <button
          type="button"
          onClick={check}
          disabled={solved || placed.length < task.steps.length}
          className="btn btn-primary gap-2 px-7 py-3 text-lg disabled:cursor-not-allowed disabled:opacity-40"
        >
          <IconCheck className="h-5 w-5" /> Check the order
        </button>
        <p className="text-sm text-white/55">
          {placed.length === 0
            ? 'Tap the steps in the order they should happen.'
            : `${placed.length} of ${task.steps.length} placed. Tap a step again to take it out.`}
        </p>
      </div>
    </div>
  )
}

/* -------------------------------- Surge clock ------------------------------ */

/** Seconds a correct answer feeds back into a running surge clock. */
const SURGE_BONUS_MS = 3000

/** The belt's clock: a draining bar, the seconds left, and a small `+3s` flash
    every time a correct answer buys the surge more time. */
function SurgeClock({
  remaining,
  total,
  bonusKey,
}: {
  remaining: number
  total: number
  bonusKey: number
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
          className={`font-mono text-[0.6875rem] font-medium uppercase tracking-[0.22em] ${
            urgent ? 'text-danger-400' : 'text-glow/70'
          }`}
        >
          Belt running
        </span>
        <span className="flex items-center gap-2">
          {bonusKey > 0 && (
            <span
              key={bonusKey}
              className="animate-pop-in font-mono text-xs font-bold uppercase tracking-widest text-glow"
            >
              +{SURGE_BONUS_MS / 1000}s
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

/* -------------------------------- Gameplay -------------------------------- */

export default function StationPlayer({ stationId, progress, onBack, onSectionComplete }: Props) {
  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0]
  const sections = sectionsOf(stationId)
  const starsPossible = maxStars(stationId)

  const [phase, setPhase] = useState<Phase>('brief')
  const [sectionIndex, setSectionIndex] = useState(0)
  const [taskIndex, setTaskIndex] = useState(0)
  /** Mistakes in this part so far — a slip costs the whole part a star. */
  const [partSlips, setPartSlips] = useState(0)
  const [sectionStarsEarned, setSectionStarsEarned] = useState(0)
  const [results, setResults] = useState<Record<number, number>>({})
  const [solved, setSolved] = useState(false)
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [attempt, setAttempt] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  const [boltMood, setBoltMood] = useState<Mood>('blank')
  /** Wall-clock end of the surge timer, or null when this part is untimed. */
  const [clockEnd, setClockEnd] = useState<number | null>(null)
  const [clockTotal, setClockTotal] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  /** Bumped on every time bonus so the `+3s` flash replays. */
  const [bonusKey, setBonusKey] = useState(0)
  const [surgeLost, setSurgeLost] = useState(false)
  /** Milliseconds held while a solved task's explanation is open. */
  const [pausedLeft, setPausedLeft] = useState<number | null>(null)
  /** Bumped on every fresh run so choices get a brand-new shuffle. */
  const [runKey, setRunKey] = useState(0)

  const remaining = clockEnd === null ? null : (pausedLeft ?? Math.max(0, clockEnd - now))
  const secondsLeft = remaining === null ? null : Math.ceil(remaining / 1000)

  const doneParts = Math.min(districtLights(progress, stationId), sections.length)
  const allDone = doneParts >= sections.length
  const bestStars = sections.reduce((sum, _, i) => sum + sectionStars(progress, stationId, i), 0)

  // Total stars across the station, counting anything earned in this run —
  // including the part still being played, held at three until it ends.
  const totalStars = sections.reduce((sum, _, i) => {
    const banked = Math.max(sectionStars(progress, stationId, i), results[i] ?? 0)
    return sum + (i === sectionIndex ? Math.max(banked, sectionStarsEarned) : banked)
  }, 0)

  // Tick the readout while a clock is running (100ms keeps the bar smooth
  // without a render storm), and end the part the moment it reaches zero. The
  // zero-crossing is handled inside the timer callback rather than in the
  // effect body: the clock is the only thing allowed to end a surge.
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
      onSectionComplete(stationId, sectionIndex, 1)
      setPhase('relight')
    }, 100)
    return () => window.clearInterval(id)
  }, [phase, clockEnd, pausedLeft, sectionIndex, stationId, onSectionComplete])

  // The last few seconds tick audibly, sharpening as the number gets small.
  useEffect(() => {
    if (phase !== 'play' || secondsLeft === null) return
    if (secondsLeft <= 0 || secondsLeft > 5) return
    sfx.tick(secondsLeft <= 3)
  }, [secondsLeft, phase])

  if (sections.length === 0) {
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

  const section = sections[Math.min(sectionIndex, sections.length - 1)]
  const task = section.tasks[Math.min(taskIndex, section.tasks.length - 1)]
  const taskCount = section.tasks.length

  const clearTaskState = () => {
    setSolved(false)
    setWrongIds([])
    setSelected([])
    setHint(null)
    setBoltMood('blank')
  }

  /** Per-part bookkeeping: slips, the stars they cost, and a lost surge. */
  const clearPartState = () => {
    setPartSlips(0)
    setSectionStarsEarned(0)
    setSurgeLost(false)
    setBonusKey(0)
    setPausedLeft(null)
  }

  /** Arms the surge clock for a part, or disarms it for an untimed one. */
  const armClock = (index: number) => {
    const limit = sections[index]?.surge
    if (!limit) {
      setClockEnd(null)
      setClockTotal(0)
      return
    }
    const ms = limit * 1000
    setClockTotal(ms)
    setClockEnd(Date.now() + ms)
    setNow(Date.now())
    setPausedLeft(null)
    setBonusKey(0)
  }

  const start = () => {
    sfx.chime()
    // Pick up at the first part that is not finished yet; a full replay of a
    // finished district starts from the top.
    const firstUnfinished = allDone ? 0 : Math.min(doneParts, sections.length - 1)
    setSectionIndex(firstUnfinished)
    setTaskIndex(0)
    setRunKey((k) => k + 1)
    setResults({})
    clearPartState()
    clearTaskState()
    armClock(firstUnfinished)
    setPhase('play')
  }

  const registerMistake = (id: string, message: string) => {
    sfx.nudge()
    setPartSlips((s) => s + 1)
    setWrongIds((ids) => [...ids, id])
    setAttempt((a) => a + 1)
    setHint(message)
    setBoltMood('worried')
  }

  const succeed = () => {
    sfx.sort()
    sfx.stamp()
    setSolved(true)
    setWrongIds([])
    setHint(null)
    setBoltMood('happy')
    // A correct sort feeds the belt: the surge clock gets a few seconds back,
    // and pauses while the explanation is on screen so nobody has to choose
    // between reading the answer and beating the timer.
    if (clockEnd !== null) {
      // Hold whatever is left on the clock while the explanation is open.
      setPausedLeft(Math.max(0, clockEnd - now) + SURGE_BONUS_MS)
      setClockEnd((end) => (end === null ? end : end + SURGE_BONUS_MS))
      setBonusKey((k) => k + 1)
      sfx.timeBonus()
    }
  }

  /** Move on to the next task, or hand the finished part over to the relight. */
  const nextTask = () => {
    if (taskIndex < taskCount - 1) {
      sfx.click()
      // Hand the held time back to the belt as it starts running again.
      if (pausedLeft !== null) {
        setClockEnd(now + pausedLeft)
        setPausedLeft(null)
      }
      setTaskIndex((t) => t + 1)
      clearTaskState()
      return
    }
    // Stars belong to the part: no slips earns all three, a slip or two costs
    // one, more costs two. Finishing always pays at least one.
    const earned = starsForPart(partSlips)
    setSectionStarsEarned(earned)
    setResults((r) => ({ ...r, [sectionIndex]: earned }))
    onSectionComplete(stationId, sectionIndex, earned)
    sfx.success()
    setPhase('relight')
  }

  const afterRelight = () => {
    sfx.click()
    const districtComplete =
      Math.max(districtLights(progress, stationId), sectionIndex + 1) >= sections.length
    if (sectionIndex + 1 < sections.length) {
      setSectionIndex((i) => i + 1)
      setTaskIndex(0)
      clearPartState()
      clearTaskState()
      armClock(sectionIndex + 1)
      setPhase('play')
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
    else registerMistake(option, `“${option}” isn't it. Look again.`)
  }

  const pickPrompt = (key: 'A' | 'B') => {
    if (solved || task.kind !== 'pickBetter') return
    if (key === task.answer) succeed()
    else
      registerMistake(key, 'That one leaves too much to guess. The other says exactly what to do.')
  }

  const pickCrate = (i: number) => {
    if (solved || task.kind !== 'sortCrate') return
    if (i === task.correctCrate) succeed()
    else registerMistake(`crate-${i}`, 'Wrong crate. Go by the picture, not the label.')
  }

  const toggleTile = (i: number) => {
    if (solved) return
    sfx.tap(!selected.includes(i))
    setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
  }

  const checkSet = () => {
    if (solved || task.kind !== 'cleanSet') return
    if (selected.length === 0) {
      setHint('Tick the ones that do not belong, then press Check.')
      return
    }
    const wrong = selected.filter((i) => !task.oddOnes.includes(i))
    if (wrong.length > 0) {
      registerMistake(`set-${wrong.join('-')}`, 'One of those actually belongs there. Look again.')
      return
    }
    if (selected.length < task.oddOnes.length) {
      sfx.click()
      setHint('Good start. There is at least one more.')
      setBoltMood('happy')
      return
    }
    succeed()
  }

  const boltLine = solved
    ? 'Logged. Stored to memory.'
    : partSlips > 0
      ? 'Check the sample again.'
      : 'Your turn.'

  const partStars = starsForPart(partSlips)
  const lightsNow = Math.max(districtLights(progress, stationId), sectionIndex + 1)
  const districtCompleteNow = lightsNow >= sections.length

  /* ------------------------------- Renders -------------------------------- */

  if (phase === 'brief') {
    return (
      <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        <div className="m-auto w-full max-w-5xl">
          <Briefing
            stationName={station.name}
            lesson={station.lesson}
            parts={sections}
            doneParts={doneParts}
            earnedByPart={sections.map((_, i) => sectionStars(progress, stationId, i))}
            allDone={allDone}
            bestStars={bestStars}
            starsPossible={starsPossible}
            onStart={start}
            onBack={onBack}
          />
        </div>
      </div>
    )
  }

  if (phase === 'relight') {
    return (
      <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        <div className="m-auto w-full max-w-3xl">
          <RelightCeremony
            district={station.name}
            lit={lightsNow}
            lightCount={sections.length}
            part={sectionIndex + 1}
            partCount={sections.length}
            starsEarned={sectionStarsEarned}
            starsPossible={STARS_PER_PART}
            surgeLost={surgeLost}
            districtComplete={districtCompleteNow}
            nextPartTitle={sections[sectionIndex + 1]?.title}
            nextDifficulty={sections[sectionIndex + 1]?.difficulty}
            nextSurge={Boolean(sections[sectionIndex + 1]?.surge)}
            nextStationName={STATIONS.find((s) => s.id === stationId + 1)?.name}
            onContinue={afterRelight}
            onBack={onBack}
          />
        </div>
      </div>
    )
  }

  if (phase === 'done') {
    const summary = rank(totalStars, starsPossible)
    const nextStation = STATIONS.find((s) => s.id === stationId + 1)
    return (
      <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        <div className="m-auto w-full max-w-4xl text-center">
          <p className="font-display text-sm font-bold uppercase tracking-[0.3em] text-glow">
            {districtCompleteNow ? 'District online' : 'Part complete'}
          </p>
          <h2 className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl">
            {station.name} online
          </h2>

          <div className="mt-6 rounded-3xl border-2 border-white bg-white/10 p-5 shadow-glow-white sm:p-6">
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
              lights={STATIONS.map((s) => (s.id === stationId ? lightsNow : 0))}
              variant="inline"
            />
          </div>

          {nextStation &&
            (sectionCount(nextStation.id) > 0 ? (
              <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
                <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-glow/80">
                  Access granted
                </p>
                <p className="font-display text-xl font-bold text-white">
                  {nextStation.name} unlocked
                </p>
                <p className="mt-1 text-white/80">
                  {nextStation.lesson} — {nextStation.blurb}
                </p>
              </div>
            ) : (
              <div className="mt-5 rounded-3xl border-2 border-white/20 bg-navy-900/70 p-5">
                <p className="font-display text-xl font-bold text-white">
                  {nextStation.name} is next: {nextStation.lesson}
                </p>
                <p className="mt-1 text-white/80">
                  Echo is still writing those lessons. Your lights are safe until then.
                </p>
              </div>
            ))}

          {!nextStation && (
            <div className="mt-5 rounded-3xl border-2 border-glow/50 bg-glow/10 p-5">
              <p className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-glow/80">
                Every district online
              </p>
              <p className="font-display text-2xl font-bold text-white">Lumen is back.</p>
              <p className="mx-auto mt-1 max-w-lg text-white/80">
                Echo can check her own answers now. You taught every lesson, one checked example at
                a time.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={start} className="btn btn-ghost gap-2">
              <IconReplay className="h-5 w-5" /> Try again for a better score
            </button>
            <button
              type="button"
              onClick={onBack}
              className="btn btn-primary gap-2 px-7 py-4 text-xl"
            >
              All stations <IconChevron className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="scanlines flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
      <div className="m-auto w-full max-w-5xl">
        <div className="mb-5 flex items-center justify-between gap-3 sm:mb-7">
          <button
            type="button"
            onClick={onBack}
            className="btn btn-ghost gap-1.5 px-4 py-2 text-base"
          >
            <IconStations className="h-5 w-5" /> All stations
          </button>
          <span className="hidden font-mono text-xs font-medium uppercase tracking-[0.2em] text-white/60 sm:inline sm:text-sm">
            {station.name} · Part {sectionIndex + 1} of {sections.length}
          </span>
          <span className="rounded-full border-2 border-white/15 bg-navy-900/70 px-3 py-1.5 font-display text-sm font-bold text-white">
            <IconStar filled className="mr-1 inline h-4 w-4 text-glow" />
            {totalStars} / {starsPossible}
          </span>
        </div>

        <div className="animate-fade-in">
          {/* progress */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-sm font-semibold text-white/70">
              {section.title} · task {taskIndex + 1} of {taskCount}
            </span>
            <span className="font-mono text-xs font-medium uppercase tracking-[0.22em] text-white/60">
              {roundFor(task)}
            </span>
            <span
              className="flex items-center gap-1"
              title={`${partStars} of ${STARS_PER_PART} stars left in this part`}
            >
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
              className="h-full rounded-full bg-gradient-to-r from-glow to-white transition-all duration-500"
              style={{ width: `${((taskIndex + (solved ? 1 : 0)) / taskCount) * 100}%` }}
            />
          </div>

          {remaining !== null && (
            <SurgeClock remaining={remaining} total={clockTotal} bonusKey={bonusKey} />
          )}

          {/* picture + Bolt */}
          <div className="mt-7 flex items-end gap-3 sm:mt-9 sm:gap-6">
            <div className="hidden shrink-0 flex-col items-center sm:flex">
              <span className="mb-2 max-w-[9rem] rounded-2xl border-2 border-white/15 bg-navy-900/80 px-3 py-2 text-center text-sm font-semibold text-white/85">
                {boltLine}
              </span>
              <Bolt mood={boltMood} size="6.5rem" waving={solved} />
            </div>

            <div className="min-w-0 flex-1">
              {hasTaskArt(task) && (
                <>
                  <ItemCard key={task.id} task={task} />
                  <ConveyorBelt />
                </>
              )}
            </div>
          </div>

          <p className="mt-7 text-center font-display text-xl font-bold text-white sm:mt-9 sm:text-2xl">
            {promptFor(task)}
          </p>

          {/* choices — shuffled once per task and again on every fresh run */}
          {(task.kind === 'fixLabel' ||
            task.kind === 'judgeClaim' ||
            task.kind === 'predictNext') && (
            <OptionChoices
              key={`${task.id}-${runKey}`}
              options={task.options}
              answer={task.answer}
              solved={solved}
              wrongIds={wrongIds}
              attempt={attempt}
              onPick={pickOption}
            />
          )}

          {task.kind === 'sortCrate' && (
            <CrateChoices
              key={`${task.id}-${runKey}`}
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
              <div className="mt-6 sm:mt-7">
                <SetTiles
                  task={task}
                  selected={selected}
                  solved={solved}
                  attempt={attempt}
                  onToggle={toggleTile}
                />
              </div>
              <p className="mt-3 text-center text-sm text-white/60">
                {solved
                  ? `Found all ${task.oddOnes.length} of them.`
                  : `${selected.length} picked. Press Check when you're ready.`}
              </p>
              {!solved && (
                <div className="mt-4 flex justify-center">
                  <button
                    type="button"
                    onClick={checkSet}
                    className="btn btn-primary gap-2 px-7 py-3 text-lg"
                  >
                    <IconCheck className="h-5 w-5" /> Check answers
                  </button>
                </div>
              )}
            </>
          )}

          {task.kind === 'pickBetter' && (
            <PromptChoices
              key={`${task.id}-${runKey}`}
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
              key={`${task.id}-${attempt}-${runKey}`}
              task={task}
              solved={solved}
              onMistake={() =>
                registerMistake(
                  task.id,
                  'Not the right order yet. What has to happen before the next step?',
                )
              }
              onSolved={succeed}
            />
          )}

          {/* feedback */}
          <div className="mt-6 min-h-[7.5rem] sm:mt-7" aria-live="polite">
            {solved ? (
              <div className="animate-pop-in rounded-3xl border-2 border-white bg-white/10 p-4 shadow-glow-white sm:p-5">
                <div className="flex items-center gap-2">
                  <IconCheck className="h-6 w-6 text-glow" />
                  <span className="font-display text-xl font-bold text-white">
                    {task.kind === 'cleanSet'
                      ? 'All cleaned up.'
                      : task.kind === 'orderSteps'
                        ? 'Perfect order.'
                        : task.kind === 'pickBetter'
                          ? 'That is the stronger prompt.'
                          : 'Correct.'}{' '}
                    Bolt saved it.
                  </span>
                  {remaining !== null && (
                    <span className="ml-auto animate-pop-in font-mono text-xs font-bold uppercase tracking-widest text-glow">
                      belt +{SURGE_BONUS_MS / 1000}s
                    </span>
                  )}
                </div>
                <p className="mt-1 text-white/85">{task.why}</p>
                <button
                  type="button"
                  onClick={nextTask}
                  className="btn btn-primary mt-3 gap-2 px-6 py-3 text-lg"
                  aria-label={taskIndex < taskCount - 1 ? 'Next task' : 'Finish this part'}
                >
                  {taskIndex < taskCount - 1 ? 'Next task' : 'Finish this part'}
                  <IconChevron className="h-5 w-5" />
                </button>
              </div>
            ) : hint ? (
              <div
                className="rounded-3xl border-2 border-danger-500/70 bg-danger-600/15 p-4 sm:p-5"
                style={{ animation: 'fade-in 0.25s ease-out both' }}
              >
                <p className="font-display text-lg font-bold text-danger-400">
                  Not quite. Have another go.
                </p>
                <p className="mt-1 text-white/85">{hint}</p>
              </div>
            ) : (
              <div className="rounded-3xl border border-white/10 bg-navy-900/50 p-4 text-center font-mono text-xs uppercase tracking-[0.18em] text-white/50 sm:p-5">
                {remaining !== null
                  ? 'One slip costs a star · the belt is still running'
                  : 'A wrong pick costs a star, never the run'}
              </div>
            )}
          </div>

          {/* Bolt reaction on small screens */}
          <div className="mt-6 flex flex-col items-center gap-2 sm:hidden">
            <span className="max-w-xs rounded-2xl border-2 border-white/15 bg-navy-900/80 px-3 py-2 text-center text-sm font-semibold text-white/85">
              {boltLine}
            </span>
            <Bolt mood={boltMood} size="6rem" waving={solved} />
          </div>
        </div>
      </div>
    </div>
  )
}
