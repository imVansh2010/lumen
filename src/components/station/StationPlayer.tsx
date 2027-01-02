import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Mood } from '../../story/types'
import { STATIONS } from '../../story/districts'
import { sectionCount, maxStars, sectionsOf } from '../../game/stations'
import { STARS_PER_PART, hasTaskArt, promptFor } from '../../game/tasks'
import { starsFor, trimOptions, type LevelRules } from '../../game/difficulty'
import { districtLights, sectionStars } from '../../game/progress'
import type { Progress } from '../../game/progress'
import { sfx } from '../../game/audio'
import { useFitRound } from '../../hooks/useFitRound'
import type { DevStart } from '../../game/dev'
import { BOLT_IDLE, BOLT_SOLVED, BOSS_HIT, MISS, PRAISE, lineFor } from '../../game/reactions'
import StationTools from '../dev/StationTools'
import Briefing from './Briefing'
import { GlitchBar, SurgeClock } from './PlayHud'
import StationResults from './StationResults'
import EchoOrb from '../visuals/EchoOrb'
import Bolt from '../visuals/Bolt'
import RelightCeremony from './RelightCeremony'
import {
  ConveyorBelt,
  CrateChoices,
  ItemCard,
  OptionChoices,
  PromptChoices,
  SetTiles,
  StepOrder,
} from '../tasks/Classic'
import Hotspot from '../tasks/Hotspot'
import QuickSort from '../tasks/QuickSort'
import GemTrainer from '../tasks/GemTrainer'
import PromptLab from '../tasks/PromptLab'
import DebugPrompt from '../tasks/DebugPrompt'
import ChatSim from '../tasks/ChatSim'
import PasswordForge from '../tasks/PasswordForge'
import TuneWeights from '../tasks/TuneWeights'
import BuildFilter from '../tasks/BuildFilter'
import FindSignal from '../tasks/FindSignal'
import Investigate from '../tasks/Investigate'
import PackPrompt from '../tasks/PackPrompt'
import PickData from '../tasks/PickData'
import {
  IconArrow,
  IconCheck,
  IconChevron,
  IconEye,
  IconLock,
  IconReplay,
  IconStar,
  IconStations,
} from '../ui/icons'

type Phase = 'brief' | 'play' | 'relight' | 'fail' | 'done'

interface Props {
  /** The signed-in player's name. */
  player: string
  stationId: number
  progress: Progress
  level: LevelRules
  onBack: () => void
  onSectionComplete: (stationId: number, sectionIndex: number, stars: number) => void
  /** Dev tools: open straight into a part, round or reward screen. */
  start?: DevStart
  /** Dev tools: where the controls for this station go while the panel is open. */
  toolsSlot?: HTMLElement | null
}

/** How many times a player can miss a round before the game offers to show the answer. */
const REVEAL_AFTER = 5
/** How much longer the clock gets each time it runs out on a part, as a share of its normal length. */
const EXTRA_TIME = 0.5

/** Short quotes like “a wasp” stay on one line. */
const keepQuotes = (text: string) =>
  text.replace(/“[^”]{1,14}”/g, (quote) => quote.replace(/ /g, '\u00a0'))

export default function StationPlayer({
  player,
  stationId,
  progress,
  level,
  onBack,
  onSectionComplete,
  start: devStart,
  toolsSlot,
}: Props) {
  const station = STATIONS.find((s) => s.id === stationId) ?? STATIONS[0]
  const sections = sectionsOf(stationId)
  const starsPossible = maxStars(stationId)

  // A run that started from a dev tools jump never touches the save.
  const recordPart = devStart ? undefined : onSectionComplete
  const [phase, setPhase] = useState<Phase>(devStart?.phase ?? 'brief')
  const [sectionIndex, setSectionIndex] = useState(devStart?.section ?? 0)
  const [taskIndex, setTaskIndex] = useState(devStart?.task ?? 0)
  const [partSlips, setPartSlips] = useState(0)
  const [sectionStarsEarned, setSectionStarsEarned] = useState(
    devStart?.phase === 'relight' || devStart?.phase === 'done' ? STARS_PER_PART : 0,
  )
  const [results, setResults] = useState<Record<number, number>>({})
  const [solved, setSolved] = useState(false)
  /** The player asked for this round's answer. */
  const [revealed, setRevealed] = useState(false)
  /** Misses on each round. They count on after a part starts again, so that running out of
      lives can't keep anybody from seeing an answer. */
  const [misses, setMisses] = useState<Record<string, number>>({})
  /** How often the clock ran out on each part. */
  const [timeouts, setTimeouts] = useState<Record<number, number>>({})
  const [wrongIds, setWrongIds] = useState<string[]>([])
  const [selected, setSelected] = useState<number[]>([])
  const [attempt, setAttempt] = useState(0)
  const [hint, setHint] = useState<string | null>(null)
  /** A pointer that isn't about a mistake. */
  const [tip, setTip] = useState<string | null>(null)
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
  const [pausedLeft, setPausedLeft] = useState<number | null>(null)
  const [runKey, setRunKey] = useState(0)
  const [lives, setLives] = useState(level.lives)
  const [hitKey, setHitKey] = useState(0)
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
      // Out of time means trying again, the same as running out of lives.
      setClockEnd(null)
      setTimeouts((all) => ({ ...all, [sectionIndex]: (all[sectionIndex] ?? 0) + 1 }))
      setPhase('fail')
    }, 250)
    return () => window.clearInterval(id)
  }, [phase, clockEnd, pausedLeft, sectionIndex])

  useEffect(() => {
    if (phase !== 'play' || secondsLeft === null) return
    if (secondsLeft <= 0 || secondsLeft > 5) return
    sfx.tick(secondsLeft <= 3)
  }, [secondsLeft, phase])

  // Tall rounds push the feedback off the screen, so bring it into view.
  const feedback = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (solved || hint) feedback.current?.scrollIntoView({ block: 'nearest' })
  }, [solved, hint, attempt])
  // A new round starts at the top again.
  const top = useRef<HTMLDivElement>(null)
  const round = useRef<HTMLDivElement>(null)
  useFitRound(round, `${phase}-${sectionIndex}-${taskIndex}-${runKey}`)
  useEffect(() => {
    if (phase === 'play') top.current?.scrollIntoView({ block: 'start' })
  }, [taskIndex, sectionIndex, phase])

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
      <div className="flex min-h-full flex-col items-center justify-center gap-4 px-6 text-center">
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
  /** Ids are only unique within a part. */
  const roundKey = `${sectionIndex}-${task.id}`

  const clearTaskState = () => {
    setSolved(false)
    setRevealed(false)
    setWrongIds([])
    setSelected([])
    setHint(null)
    setTip(null)
    setBoltMood('blank')
  }

  const clearPartState = () => {
    setPartSlips(0)
    setSectionStarsEarned(0)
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
    const longer = 1 + EXTRA_TIME * (timeouts[index] ?? 0)
    const ms = Math.round(limit * level.clock * longer) * 1000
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
    setMisses({})
    beginPart(allDone ? 0 : Math.min(doneParts, sections.length - 1))
  }

  const registerMistake = (id: string, message: string) => {
    sfx.nudge()
    setPartSlips((s) => s + 1)
    setMisses((all) => ({ ...all, [roundKey]: (all[roundKey] ?? 0) + 1 }))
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
    setTip(null)
  }

  /** A right step on the way, so the last mistake is old news. */
  const progressed = () => {
    setHint(null)
    setBoltMood('blank')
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

  const canReveal = !solved && (misses[roundKey] ?? 0) >= REVEAL_AFTER

  /** Shows the answer and lets the player move on. The part then earns its lowest number of stars. */
  const reveal = () => {
    sfx.click()
    setRevealed(true)
    setSolved(true)
    setWrongIds([])
    if (task.kind === 'cleanSet') setSelected(task.oddOnes)
    setHint(null)
    setTip(null)
    setBoltMood('blank')
    setPartSlips((s) => Math.max(s, level.starSlips[1] + 1))
    if (remaining !== null) setPausedLeft(remaining)
  }

  const resumeClock = () => {
    if (pausedLeft === null) return
    setClockEnd(Date.now() + pausedLeft)
    setNow(Date.now())
    setPausedLeft(null)
  }

  const goToRound = (index: number) => {
    sfx.click()
    resumeClock()
    setTaskIndex(index)
    clearTaskState()
  }

  const finishPart = (index: number, earned: number) => {
    setSectionIndex(index)
    setSectionStarsEarned(earned)
    setResults((r) => ({ ...r, [index]: earned }))
    recordPart?.(stationId, index, earned)
    sfx.success()
    setClockEnd(null)
    setPhase('relight')
  }

  const nextTask = () => {
    if (taskIndex < taskCount - 1) goToRound(taskIndex + 1)
    else finishPart(sectionIndex, starsFor(partSlips, level))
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
    else registerMistake(key, nudge('Which prompt fits what you need?'))
  }

  const pickCrate = (i: number) => {
    if (solved || task.kind !== 'sortCrate') return
    if (i === task.correctCrate) succeed()
    else registerMistake(`crate-${i}`, nudge('Look at the picture, not the label.'))
  }

  const toggleTile = (i: number) => {
    if (solved) return
    sfx.tap(!selected.includes(i))
    setSelected((s) => (s.includes(i) ? s.filter((x) => x !== i) : [...s, i]))
  }

  const checkSet = () => {
    if (solved || task.kind !== 'cleanSet') return
    if (selected.length === 0) {
      setTip('Tap the ones that don’t belong, then press Check.')
      return
    }
    const wrong = selected.filter((i) => !task.oddOnes.includes(i))
    if (wrong.length > 0) {
      registerMistake(
        `set-${wrong.join('-')}`,
        nudge('One of the things you picked does belong. Look again.'),
      )
      return
    }
    if (selected.length < task.oddOnes.length) {
      sfx.click()
      setHint(null)
      setTip(
        level.nudges
          ? 'Correct so far. There’s at least one more.'
          : 'You haven’t found them all yet.',
      )
      setBoltMood('happy')
      return
    }
    succeed()
  }

  const mistake = (message: string) => registerMistake('', message)

  /* Dev tools. On the briefing they work on the part that comes next. */
  const toolsPart = phase === 'brief' ? Math.min(doneParts, sections.length - 1) : sectionIndex

  const finishDistrict = () => {
    sections.forEach((_, i) => recordPart?.(stationId, i, STARS_PER_PART))
    setResults(Object.fromEntries(sections.map((_, i) => [i, STARS_PER_PART])))
    setSectionIndex(sections.length - 1)
    setSectionStarsEarned(STARS_PER_PART)
    setClockEnd(null)
    setPhase('done')
  }

  const where = {
    brief: 'Briefing',
    play: `Round ${taskIndex + 1} of ${taskCount} (${task.kind})`,
    relight: 'Lights coming on',
    fail: section.boss ? 'Out of lives' : 'Out of time',
    done: 'Results',
  }[phase]

  const tools =
    toolsSlot &&
    createPortal(
      <StationTools
        district={station.name}
        part={`Part ${toolsPart + 1}: ${sections[toolsPart].title}`}
        where={where}
        saved={recordPart !== undefined}
        playing={phase === 'play'}
        solved={solved}
        onPrevious={phase === 'play' && taskIndex > 0 ? () => goToRound(taskIndex - 1) : undefined}
        onSolve={succeed}
        onNext={nextTask}
        onRestart={() => beginPart(toolsPart)}
        onFinishPart={(stars) => finishPart(toolsPart, stars)}
        onFinishDistrict={finishDistrict}
        onLoseLife={
          phase === 'play' && section.boss
            ? () => registerMistake('', 'The dev tools took a life.')
            : undefined
        }
        clock={
          phase === 'play' && remaining !== null
            ? {
                paused: pausedLeft !== null && !solved,
                onPause: () => (pausedLeft === null ? setPausedLeft(remaining) : resumeClock()),
                onAdd: () => {
                  setClockEnd((end) => (end === null ? end : end + 30_000))
                  setPausedLeft((left) => (left === null ? left : left + 30_000))
                },
                onEnd: () => {
                  setPausedLeft(null)
                  setClockEnd(Date.now())
                },
              }
            : undefined
        }
      />,
      toolsSlot,
    )

  const boltLine = revealed
    ? 'Take your time with this one.'
    : solved
      ? lineFor(BOLT_SOLVED, task.id)
      : hint
        ? 'Let’s try again.'
        : lineFor(BOLT_IDLE, `${stationId}${task.id}`)

  const partStars = starsFor(partSlips, level)
  const lightsNow = Math.max(districtLights(progress, stationId), sectionIndex + 1)
  const lightsByDistrict = STATIONS.map((st) => {
    if (st.id === stationId) return lightsNow
    // A jump from the dev tools can skip districts that a player has to finish first.
    if (devStart && st.id < stationId) return sectionCount(st.id)
    return districtLights(progress, st.id)
  })
  const mech = {
    task,
    solved,
    revealed,
    level,
    onMistake: mistake,
    onProgress: progressed,
    onSolved: succeed,
  }
  const mechKey = `${task.id}-${runKey}-${sectionIndex}`

  const revealButton = (
    <button
      type="button"
      onClick={reveal}
      className="btn btn-ghost mt-3 shrink-0 gap-2 px-5 py-3 lg:mt-0"
    >
      <IconEye className="h-5 w-5" /> Show me the answer
    </button>
  )

  /* ------------------------------- Renders -------------------------------- */

  if (phase === 'brief') {
    return (
      <div className="flex min-h-full w-full flex-col px-4 py-6 max-lg:pb-20 sm:px-8">
        <div className="m-auto w-full max-w-[80rem]">
          {tools}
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
    const failTitle = section.boss ? 'The glitch won this round' : 'The lights stay off for now'
    return (
      <div className="flex min-h-full w-full flex-col px-4 py-6 sm:px-8">
        {tools}
        <div className="m-auto w-full max-w-2xl animate-fade-in text-center">
          <div className="flex justify-center">
            <EchoOrb mood="glitch" size="7rem" />
          </div>
          <p className="mt-4 text-sm text-danger-400">
            {section.boss ? 'Out of lives' : 'Out of time'}
          </p>
          <h2 className="mt-1 font-display text-3xl font-extrabold text-white sm:text-4xl">
            <span className="glitch-text" data-text={failTitle}>
              {failTitle}
            </span>
          </h2>
          <p className="mx-auto mt-3 max-w-md text-white/80">
            {taskIndex === 0
              ? 'Read each question carefully and try again.'
              : `You finished ${taskIndex} of ${taskCount} rounds. Try again to ${
                  section.boss ? 'beat it' : 'turn them on'
                }.`}
            {!section.boss && ' You’ll get more time.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => beginPart(sectionIndex)}
              className="btn btn-primary gap-2 px-8 py-4 text-xl"
            >
              <IconReplay className="h-6 w-6" />{' '}
              {section.boss ? 'Try the Check-In again' : 'Try again'}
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
      <>
        {tools}
        <RelightCeremony
          district={station.name}
          places={station.places}
          districtIndex={STATIONS.indexOf(station)}
          lights={lightsByDistrict}
          lit={lightsNow}
          lightCount={sections.length}
          part={sectionIndex + 1}
          starsEarned={sectionStarsEarned}
          starsPossible={STARS_PER_PART}
          nextPartTitle={next?.title}
          nextDifficulty={next?.difficulty}
          nextSurge={Boolean(next?.surge)}
          nextBoss={Boolean(next?.boss)}
          nextStationName={STATIONS.find((s) => s.id === stationId + 1)?.name}
          onContinue={afterRelight}
          onBack={onBack}
        />
      </>
    )
  }

  if (phase === 'done') {
    return (
      <>
        {tools}
        <StationResults
          player={player}
          station={station}
          lights={lightsByDistrict}
          stars={totalStars}
          starsPossible={starsPossible}
          onReplay={start}
          onBack={onBack}
        />
      </>
    )
  }

  return (
    <div
      ref={top}
      className="flex min-h-full w-full flex-col px-4 pb-20 pt-6 sm:px-8 lg:pb-5 lg:pt-5"
    >
      {/* The screen is spaced as one piece: the margin over the header matches the one under the
          last line, and the gap over the round matches the one under it. The last line sits in the
          middle of the feedback's room, so half that room (3.5rem) is under it and under the round.
          The two spaces marked "half" make up for it on top. They fill before the others, and
          shrink to nothing when a round needs the room. */}
      <div className="mx-auto flex w-full max-w-[80rem] flex-1 flex-col">
        <div className="max-h-0 grow-[100] basis-0 lg:max-h-14" aria-hidden />
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="btn btn-ghost gap-1.5 px-4 py-2 text-base"
          >
            <IconStations className="h-5 w-5" /> Map
          </button>
          <span className="hidden text-base text-white/70 sm:inline">
            {station.name}: {section.title}
          </span>
          <span className="rounded-full border-2 border-white/15 bg-navy-900/70 px-3 py-1.5 font-display text-sm font-bold text-white">
            <IconStar filled className="mr-1 inline h-4 w-4 text-glow" />
            {totalStars} / {starsPossible}
          </span>
        </div>

        {tools}

        {/* Only fades. If it moved as well, the round would be measured too tall. */}
        <div className="flex grow flex-col" style={{ animation: 'appear 0.6s ease-out' }}>
          <div className="mt-6 flex items-center gap-4 sm:gap-6 lg:mt-5">
            <span className="shrink-0 font-semibold text-white/80">
              Round {taskIndex + 1} of {taskCount}
            </span>
            <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-white/10 bg-navy-900">
              <div
                className={`h-full rounded-full transition-[width] duration-500 ${
                  section.boss ? 'bg-danger-500' : 'bg-glow'
                }`}
                style={{ width: `${((taskIndex + (solved ? 1 : 0)) / taskCount) * 100}%` }}
              />
            </div>
            {remaining !== null && (
              <SurgeClock
                remaining={remaining}
                total={clockTotal}
                bonusKey={bonusKey}
                bonus={level.bonus}
              />
            )}
            <span className="flex shrink-0 items-center gap-1">
              {Array.from({ length: STARS_PER_PART }, (_, i) => (
                <IconStar
                  key={i}
                  filled={i < partStars}
                  className={`h-5 w-5 ${i < partStars ? 'text-glow' : 'text-white/20'}`}
                />
              ))}
            </span>
          </div>

          {/* The glitch tears its way in when the Check-In opens. The entrance
              is out here because GlitchBar remounts on every mistake. */}
          {section.boss && (
            <div
              key={`boss-${runKey}`}
              className="relative"
              style={{ animation: 'glitch-in 0.7s steps(1) backwards' }}
            >
              <GlitchBar
                line={station.glitch}
                cleared={taskIndex + (solved ? 1 : 0)}
                total={taskCount}
                lives={lives}
                maxLives={level.lives}
                hit={hitKey}
                solved={solved}
              />
              <span className="glitch-tear" aria-hidden />
            </div>
          )}

          {/* Half */}
          <div className="max-h-0 grow-[100] basis-0 lg:max-h-14" aria-hidden />
          <div className="min-h-7 grow basis-0" aria-hidden />
          <div
            ref={round}
            className={`shrink-0 ${
              hasTaskArt(task) ? 'lg:grid lg:grid-cols-2 lg:items-center lg:gap-x-12' : ''
            }`}
          >
            {hasTaskArt(task) && (
              <div className="mb-7 flex items-end gap-3 sm:gap-5 lg:mb-0">
                {/* As wide as his longest line. Otherwise the picture would grow when he says
                    something shorter. */}
                <div className="hidden w-32 shrink-0 flex-col items-center sm:flex">
                  <span className="mb-2 max-w-[8rem] rounded-2xl border-2 border-white/15 bg-navy-900/80 px-3 py-2 text-center text-sm font-semibold text-white/85">
                    {boltLine}
                  </span>
                  <Bolt mood={boltMood} size="6.5rem" waving={solved && !revealed} />
                </div>
                <div className="min-w-0 flex-1">
                  <ItemCard key={task.id} task={task} />
                  <ConveyorBelt />
                </div>
              </div>
            )}

            <div>
              <p className="text-balance text-center font-display text-xl font-bold text-white sm:text-2xl lg:mb-8">
                {keepQuotes(promptFor(task))}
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
                      onToggle={toggleTile}
                    />
                  </div>
                  {/* Keeps its place when it goes, so the tiles don't move. */}
                  <div className={`mt-4 flex justify-center ${solved ? 'invisible' : ''}`}>
                    <button
                      type="button"
                      onClick={checkSet}
                      className="btn btn-primary gap-2 px-7 py-3 text-lg"
                    >
                      <IconCheck className="h-5 w-5" /> Check
                    </button>
                  </div>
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
                  onPick={pickPrompt}
                />
              )}

              {task.kind === 'orderSteps' && (
                <StepOrder
                  key={`${mechKey}-${attempt}`}
                  task={task}
                  solved={solved}
                  revealed={revealed}
                  onMistake={() =>
                    registerMistake(
                      task.id,
                      nudge('The order isn’t right yet. What has to happen first?'),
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

              {task.kind === 'tuneWeights' && <TuneWeights key={mechKey} {...mech} task={task} />}
              {task.kind === 'buildFilter' && <BuildFilter key={mechKey} {...mech} task={task} />}
              {task.kind === 'findSignal' && <FindSignal key={mechKey} {...mech} task={task} />}
              {task.kind === 'pickData' && <PickData key={mechKey} {...mech} task={task} />}
              {task.kind === 'investigate' && <Investigate key={mechKey} {...mech} task={task} />}
              {task.kind === 'packPrompt' && <PackPrompt key={mechKey} {...mech} task={task} />}
            </div>
          </div>

          <div className="grow basis-0" aria-hidden />

          {/* feedback */}
          <div
            ref={feedback}
            className="flex min-h-[8.5rem] shrink-0 scroll-mb-4 flex-col justify-center"
            aria-live="polite"
          >
            {solved ? (
              <div className="animate-fade-in rounded-3xl border border-white/40 bg-navy-700 p-4 sm:p-5 lg:flex lg:items-center lg:gap-8">
                <div className="lg:flex-1">
                  <div className="flex items-center gap-2">
                    {!revealed && (
                      <span className="relative grid shrink-0 place-items-center">
                        <span
                          className="absolute inset-0 rounded-full border-2 border-glow opacity-0"
                          style={{ animation: 'ring-out 0.7s ease-out 0.1s' }}
                          aria-hidden
                        />
                        <IconCheck className="h-6 w-6 text-glow" />
                      </span>
                    )}
                    <span className="font-display text-xl font-bold text-white">
                      {revealed
                        ? 'Here’s the answer'
                        : lineFor(section.boss ? BOSS_HIT : PRAISE, `${stationId}-${task.id}`)}
                    </span>
                    {remaining !== null && !revealed && (
                      <span className="ml-auto text-sm font-bold text-glow">+{level.bonus}s</span>
                    )}
                  </div>
                  <p className="mt-1 text-white/85 lg:text-lg lg:leading-snug">{task.why}</p>
                </div>
                <button
                  type="button"
                  onClick={nextTask}
                  className="btn btn-primary mt-3 shrink-0 gap-2 px-6 py-3 text-lg lg:mt-0"
                >
                  {taskIndex < taskCount - 1 ? 'Next round' : 'Finish this part'}
                  <IconChevron className="h-5 w-5" />
                </button>
              </div>
            ) : hint ? (
              <div
                className="rounded-3xl border-2 border-danger-500/70 bg-danger-600/15 p-4 sm:p-5 lg:flex lg:items-center lg:gap-8"
                style={{ animation: 'fade-in 0.25s ease-out both' }}
              >
                <div className="lg:flex-1">
                  <p className="font-display text-lg font-bold text-danger-400">
                    {section.boss
                      ? `Ouch. ${lives} ${lives === 1 ? 'life' : 'lives'} left.`
                      : lineFor(MISS, `${task.id}-${attempt}`)}
                  </p>
                  <p className="mt-1 text-white/85">{hint}</p>
                </div>
                {canReveal && revealButton}
              </div>
            ) : canReveal ? (
              <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3 p-4 text-center text-white/70">
                {tip ?? 'Still stuck on this one?'}
                {revealButton}
              </div>
            ) : (
              <div className="p-4 text-center text-white/50">
                {tip ??
                  (section.boss
                    ? 'Every mistake costs a life'
                    : remaining !== null
                      ? 'Right answers add time to the clock'
                      : 'If you make a mistake, you can try again')}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
