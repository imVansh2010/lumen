import type { Difficulty, Section } from '../../game/tasks'
import { STARS_PER_PART } from '../../game/tasks'
import type { LevelRules } from '../../game/difficulty'
import EchoOrb from '../visuals/EchoOrb'
import NeonText from '../ui/NeonText'
import { IconCheck, IconReplay, IconStar, IconStations } from '../ui/icons'

const DIFFICULTY_STYLE: Record<Difficulty, string> = {
  'Warm-up': 'text-glow',
  Tricky: 'text-white',
  Expert: 'text-white',
  'Check-In': 'text-danger-400',
}

function starRule(level: LevelRules): string {
  const [three, two] = level.starSlips
  const free =
    three === 0 ? 'A part with no slips earns 3 stars.' : 'Your first slip in each part is free.'
  const second = two === 1 ? 'One slip still earns 2.' : `Up to ${two} slips still earns 2.`
  return `Each part is worth 3 stars. ${free} ${second}`
}

/** A district's opening screen: who needs help, its four parts, and the rules. */
export default function Briefing({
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
      <p className="text-lg text-glow">{lesson}</p>
      <h2
        className="mt-1 font-display text-4xl font-extrabold text-white sm:text-5xl"
        aria-label={stationName}
      >
        <NeonText text={stationName} delay={0.2} step={0.06} />
      </h2>

      <div className="mt-6 flex flex-col items-center gap-4 rounded-3xl border-2 border-white/10 bg-navy-900/70 p-5 sm:flex-row sm:p-6">
        <EchoOrb mood="worried" size="5.75rem" />
        <div>
          <p className="text-sm text-glow/70">Echo</p>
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
              style={{ animation: `rise-in 0.45s ease-out ${0.25 + i * 0.1}s backwards` }}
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
                    className={`font-display text-sm font-bold ${DIFFICULTY_STYLE[part.difficulty]}`}
                  >
                    {part.difficulty}
                  </span>
                  <span className="text-sm text-white/40">{part.tasks.length} rounds</span>
                  {part.surge && (
                    <span className="text-sm text-danger-400">
                      {Math.round(part.surge * level.clock)} seconds
                    </span>
                  )}
                  {part.boss && (
                    <span className="text-sm text-danger-400">{level.lives} lives</span>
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
          {allDone && <IconReplay className="h-6 w-6" />}
          {allDone ? 'Play it again' : `Start: ${nextPart.title}`}
        </button>
        <button type="button" onClick={onBack} className="btn btn-ghost gap-2">
          <IconStations className="h-5 w-5" /> Map
        </button>
      </div>
      {bestStars > 0 && (
        <p className="mt-3 text-center text-sm text-white/50">
          Your best: {bestStars} of {starsPossible} stars
        </p>
      )}
    </div>
  )
}
